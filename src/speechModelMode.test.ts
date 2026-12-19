import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  synthesize: vi.fn(async () => new ArrayBuffer(32)),
  start: vi.fn(),
  stop: vi.fn(),
  disconnect: vi.fn(),
}))

vi.mock('./voiceModel', () => ({
  synthesizeSpeech: mocks.synthesize,
  prepareSpeechModel: vi.fn(async () => {}),
}))

describe('voice-model build', () => {
  const systemSpeech = { getVoices: vi.fn(), speak: vi.fn(), resume: vi.fn(), cancel: vi.fn() }
  const decoded = { duration: 0.5 }

  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    vi.stubEnv('MODE', 'voice-model')
    vi.stubGlobal('speechSynthesis', systemSpeech)
    vi.stubGlobal('SpeechSynthesisUtterance', vi.fn())
    vi.stubGlobal('AudioContext', class {
      state = 'running'
      destination = {}
      decodeAudioData = async () => decoded
      createBufferSource = () => ({
        buffer: undefined, playbackRate: { value: 1 }, connect: vi.fn(),
        start: mocks.start, stop: mocks.stop, disconnect: mocks.disconnect, onended: null,
      })
      close = async () => {}
    })
  })

  afterEach(async () => {
    const { resetContext } = await import('./audio')
    resetContext()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('uses local model audio for both languages without calling system speech', async () => {
    const { warmAudio } = await import('./audio')
    const { speakNow, findVoice } = await import('./speech')
    warmAudio()
    expect(findVoice('en')).toBeUndefined()
    speakNow('three', { lang: 'en-GB', rate: 1, pitch: 1 })
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(1))
    speakNow('木', { lang: 'zh-CN', rate: 1, pitch: 1 })
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(2))
    expect(mocks.synthesize.mock.calls).toEqual([['three', 'en', 1], ['木', 'zh', 1]])
    expect(mocks.stop).toHaveBeenCalledOnce()
    speakNow('bonjour', { lang: 'fr' })
    expect(mocks.synthesize).toHaveBeenCalledTimes(2)
    for (const method of Object.values(systemSpeech)) expect(method).not.toHaveBeenCalled()
  })
})
