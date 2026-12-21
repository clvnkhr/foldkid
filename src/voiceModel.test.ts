import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

class WorkerStub {
  static instances: WorkerStub[] = []
  onmessage: ((event: { data: unknown }) => void) | undefined
  onerror: (() => void) | undefined
  onmessageerror: (() => void) | undefined
  posted: Array<{ id: number; type: string; language: string; text?: string; rate?: number }> = []
  terminate = vi.fn()
  constructor(readonly url: string) { WorkerStub.instances.push(this) }
  postMessage(message: WorkerStub['posted'][number]): void { this.posted.push(message) }
  reply(data: unknown): void { this.onmessage?.({ data }) }
}

describe('local speech model client', () => {
  beforeEach(() => {
    vi.resetModules()
    vi.stubEnv('MODE', 'voice-model')
    vi.stubGlobal('Worker', WorkerStub)
    WorkerStub.instances = []
  })
  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.useRealTimers()
  })

  it('shares the worker between preparation and synthesis, correlating replies and returning WAV bytes', async () => {
    const { prepareSpeechModel, synthesizeSpeech } = await import('./voiceModel')
    const preparing = prepareSpeechModel('en')
    const first = synthesizeSpeech('two', 'en', 0.9)
    const second = synthesizeSpeech('木', 'zh', 1)
    expect(WorkerStub.instances).toHaveLength(1)
    const worker = WorkerStub.instances[0]!
    expect(worker.url.endsWith('/voice-model/int8-v3/worker.js')).toBe(true)
    expect(worker.posted).toEqual([
      { id: 1, type: 'prepare', language: 'en' },
      { id: 2, type: 'synthesize', text: 'two', language: 'en', rate: 0.9 },
      { id: 3, type: 'synthesize', text: '木', language: 'zh', rate: 1 },
    ])
    const wav = new ArrayBuffer(64)
    const failed = expect(first).rejects.toThrow('No model')
    worker.reply({ id: 1, type: 'prepared' })
    worker.reply({ id: 3, type: 'audio', wav })
    worker.reply({ id: 2, type: 'error', error: 'No model' })
    await expect(preparing).resolves.toBeUndefined()
    await expect(second).resolves.toBe(wav)
    await failed
  })

  it('terminates stalled inference, ignores stale replies and permits a new worker', async () => {
    vi.useFakeTimers()
    const { synthesizeSpeech } = await import('./voiceModel')
    const first = synthesizeSpeech('one', 'en', 1)
    const failed = expect(first).rejects.toThrow('timed out')
    await vi.advanceTimersByTimeAsync(30_000)
    await failed
    const oldWorker = WorkerStub.instances[0]!
    expect(oldWorker.terminate).toHaveBeenCalledOnce()
    const retry = synthesizeSpeech('two', 'en', 1)
    const newWorker = WorkerStub.instances[1]!
    const wav = new ArrayBuffer(32)
    oldWorker.reply({ id: 2, type: 'audio', wav: new ArrayBuffer(64) })
    newWorker.reply({ id: 2, type: 'audio', wav })
    await expect(retry).resolves.toBe(wav)
  })

  it('keeps progress separate from results and releases both pending requests and timers on unmount', async () => {
    vi.useFakeTimers()
    const { prepareSpeechModel, releaseSpeechModel, synthesizeSpeech } = await import('./voiceModel')
    const preparing = expect(prepareSpeechModel('en')).rejects.toThrow('unmounted')
    const speaking = expect(synthesizeSpeech('one', 'en', 1)).rejects.toThrow('unmounted')
    const worker = WorkerStub.instances[0]!
    worker.reply({ type: 'trace', event: 'loaded', detail: 'en.onnx' })
    await vi.advanceTimersByTimeAsync(5000)
    releaseSpeechModel()
    await Promise.all([preparing, speaking])
    expect(worker.terminate).toHaveBeenCalledOnce()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('never creates a worker in stable mode', async () => {
    vi.stubEnv('MODE', 'production')
    const { prepareSpeechModel } = await import('./voiceModel')
    await expect(prepareSpeechModel('en')).rejects.toThrow('disabled')
    expect(WorkerStub.instances).toHaveLength(0)
  })
})
