import { traceVoice } from './voiceDiagnostics'
import { createVoiceClips } from './voiceClips'

type Language = 'en' | 'zh'
const assetPath = `${import.meta.env.BASE_URL}voice-model/int8-v3/`
export const voiceClips = /* @__PURE__ */ createVoiceClips(assetPath, import.meta.env.VOICE_CLIP_INDEX)

type Reply =
  | { readonly type: 'trace'; readonly event: string; readonly detail: string }
  | { readonly id: number; readonly type: 'prepared' }
  | { readonly id: number; readonly type: 'audio'; readonly wav: ArrayBuffer }
  | { readonly id: number; readonly type: 'error'; readonly error: string }

type Request =
  | { readonly type: 'prepare'; readonly language: Language }
  | { readonly type: 'synthesize'; readonly language: Language; readonly text: string; readonly rate: number }

type Pending = {
  readonly resolve: (reply: Reply) => void
  readonly reject: (error: Error) => void
  readonly timeout: ReturnType<typeof setTimeout>
  readonly slow: ReturnType<typeof setTimeout>
}

let worker: Worker | undefined
let lastId = 0
const pending = new Map<number, Pending>()

const stopWorker = (error: Error): void => {
  traceVoice('worker.stop', error)
  worker?.terminate()
  worker = undefined
  for (const request of pending.values()) {
    clearTimeout(request.timeout)
    clearTimeout(request.slow)
    request.reject(error)
  }
  pending.clear()
}

const getWorker = (): Worker => {
  if (worker) return worker
  traceVoice('worker.start')
  const instance = new Worker(assetPath + 'worker.js')
  worker = instance
  instance.onmessage = (event: MessageEvent<Reply>) => {
    if (worker !== instance) return
    const reply = event.data
    if (reply.type === 'trace') {
      traceVoice(reply.event, reply.detail)
      return
    }
    const request = pending.get(reply.id)
    if (!request) return
    pending.delete(reply.id)
    clearTimeout(request.timeout)
    clearTimeout(request.slow)
    traceVoice(`worker.${reply.type} #${reply.id}`, reply.type === 'error' ? reply.error :
      reply.type === 'audio' ? `${reply.wav.byteLength} B` : undefined)
    if (reply.type === 'error') request.reject(new Error(reply.error))
    else request.resolve(reply)
  }
  instance.onerror = event => {
    if (worker === instance) stopWorker(new Error(event?.message || 'Speech model worker failed'))
  }
  instance.onmessageerror = () => { if (worker === instance) stopWorker(new Error('Speech model worker reply failed')) }
  return instance
}

const requestSpeech = (request: Request): Promise<Reply> => new Promise((resolve, reject) => {
  if (import.meta.env.MODE !== 'voice-model') {
    reject(new Error('Experimental speech model is disabled'))
    return
  }
  try {
    const instance = getWorker()
    const id = ++lastId
    const slow = setTimeout(() => traceVoice(`worker.wait #${id}`, `${request.language} 5 s`), 5000)
    const timeout = setTimeout(() => stopWorker(new Error('Speech model timed out')), 30_000)
    pending.set(id, { resolve, reject, timeout, slow })
    traceVoice(`worker.${request.type} #${id}`, request.language)
    instance.postMessage({ ...request, id })
  } catch (error) {
    const failure = error instanceof Error ? error : new Error(String(error))
    stopWorker(failure)
    reject(failure)
  }
})

export const releaseSpeechModel = (): void => {
  if (worker) stopWorker(new Error('Voice runtime unmounted'))
  voiceClips.release()
}

export const prepareSpeechModel = async (language: Language): Promise<void> => {
  await requestSpeech({ type: 'prepare', language })
}

export const synthesizeSpeech = async (text: string, language: Language, rate: number): Promise<ArrayBuffer> => {
  const reply = await requestSpeech({ type: 'synthesize', text, language, rate })
  if (reply.type !== 'audio') throw new Error('Speech model returned no audio')
  return reply.wav
}
