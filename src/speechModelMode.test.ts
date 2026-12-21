import { Effect, Fiber, Stream } from 'effect'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  synthesize: vi.fn(async () => new ArrayBuffer(32)),
  start: vi.fn(),
  stop: vi.fn(),
  disconnect: vi.fn(),
}))

vi.mock('./voiceModel', () => ({
  voiceClips: { get: vi.fn(async () => undefined), prepare: vi.fn(async () => {}) },
  releaseSpeechModel: vi.fn(),
  synthesizeSpeech: mocks.synthesize,
  prepareSpeechModel: vi.fn(async () => {}),
}))

describe('voice-model build', () => {
  const voiceFor = (lang: string): SpeechSynthesisVoice => ({
    lang, name: lang, voiceURI: lang, localService: true, default: false,
  })
  const systemSpeech = { getVoices: vi.fn((): SpeechSynthesisVoice[] => []), speak: vi.fn(), resume: vi.fn(), cancel: vi.fn() }
  const decoded = { duration: 0.5 }

  beforeEach(() => {
    vi.resetModules()
    vi.clearAllMocks()
    vi.stubEnv('MODE', 'voice-model')
    vi.stubGlobal('speechSynthesis', systemSpeech)
    vi.stubGlobal('SpeechSynthesisUtterance', class {
      constructor(readonly text: string) {}
    })
    vi.stubGlobal('AudioContext', class {
      state = 'running'
      currentTime = 0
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
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('uses local model audio for both languages without calling system speech', async () => {
    const { warmAudio } = await import('./audio')
    const { speakNow } = await import('./speech')
    warmAudio()
    speakNow('three', { lang: 'en-GB', rate: 1, pitch: 1 })
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(1))
    speakNow('木', { lang: 'zh-CN', rate: 1, pitch: 1 })
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledTimes(2))
    expect(mocks.synthesize.mock.calls).toEqual([['three', 'en', 1], ['木', 'zh', 1]])
    expect(mocks.stop).toHaveBeenCalledOnce()
    for (const method of Object.values(systemSpeech)) expect(method).not.toHaveBeenCalled()
  })

  it('uses the original voice, locale and settings for a failed request and stops it for the next local cue', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const { speakNow } = await import('./speech')
    const voice = voiceFor('en-GB')
    systemSpeech.getVoices.mockReturnValueOnce([voice])
    mocks.synthesize.mockRejectedValueOnce(new Error('Worker unavailable'))
    speakNow('green cuboid', { lang: 'en-GB', rate: 1.3, pitch: 0.7 })
    await vi.waitFor(() => expect(systemSpeech.speak).toHaveBeenCalledOnce())
    expect(systemSpeech.speak.mock.calls[0]![0]).toMatchObject({ text: 'green cuboid', lang: 'en-GB', rate: 1.3, pitch: 0.7, voice })
    systemSpeech.cancel.mockClear()
    speakNow('two')
    expect(systemSpeech.cancel).toHaveBeenCalledOnce()
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledOnce())
    expect(systemSpeech.speak).toHaveBeenCalledOnce()
  })

  it.each(['fr', 'de', 'fa', 'ms', 'ja', 'zh-HK'])('uses system speech directly for %s and stops old local playback', async lang => {
    const { speakNow } = await import('./speech')
    const { t } = await import('./i18n')
    const text = t('bubblesTitle', lang)
    speakNow('one')
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledOnce())
    const cantonese = voiceFor('yue-HK')
    systemSpeech.getVoices.mockReturnValueOnce([voiceFor('zh-CN'), cantonese])
    speakNow(text, { lang })
    expect(mocks.stop).toHaveBeenCalledOnce()
    expect(systemSpeech.speak.mock.calls[0]![0]).toMatchObject({ text, lang })
    if (lang === 'zh-HK') expect(systemSpeech.speak.mock.calls[0]![0].voice).toBe(cantonese)
    expect(mocks.synthesize).toHaveBeenCalledOnce()
  })

  it('unlocks the iOS fallback once on a gesture and keeps working local speech on Web Audio', async () => {
    vi.stubGlobal('navigator', { platform: 'MacIntel', maxTouchPoints: 5 })
    const { warmAudio } = await import('./audio')
    const { speakNow } = await import('./speech')
    warmAudio()
    warmAudio()
    expect(systemSpeech.speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: ' ', volume: 0 }))
    speakNow('yellow sphere')
    await vi.waitFor(() => expect(mocks.start).toHaveBeenCalledOnce())
    expect(systemSpeech.speak).toHaveBeenCalledOnce()
  })

  it.each([true, false])('lets slow speech finish and caches it with system voice available %s', async available => {
    if (!available) vi.stubGlobal('speechSynthesis', undefined)
    const { speakNow } = await import('./speech')
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
    let finish!: (buffer: ArrayBuffer) => void
    mocks.synthesize.mockReturnValueOnce(new Promise(resolve => { finish = resolve }))
    speakNow('green cuboid')
    await vi.advanceTimersByTimeAsync(5000)
    finish(new ArrayBuffer(16))
    await vi.advanceTimersByTimeAsync(0)
    expect(mocks.start).toHaveBeenCalledOnce()
    speakNow('green cuboid')
    expect(mocks.start).toHaveBeenCalledTimes(2)
    expect(mocks.synthesize).toHaveBeenCalledOnce()
    expect(systemSpeech.speak).not.toHaveBeenCalled()
  })

  it('prepares on unmute and language changes, and releases the worker even if initially muted', async () => {
    const { mountAudioFeedbackScope } = await import('./audio')
    const { prepareSpeechModel, releaseSpeechModel, voiceClips } = await import('./voiceModel')
    const root = document.createElement('div')
    root.dataset.audioFeedbackMuted = 'true'
    root.dataset.modelSpeechLanguage = 'en'
    document.body.append(root)
    const fiber = Effect.runFork(Stream.runDrain(mountAudioFeedbackScope(root)))
    try {
      await new Promise(resolve => setTimeout(resolve, 10))
      expect(prepareSpeechModel).not.toHaveBeenCalled()
      expect(voiceClips.prepare).not.toHaveBeenCalled()
      root.dataset.audioFeedbackMuted = 'false'
      await vi.waitFor(() => expect(prepareSpeechModel).toHaveBeenCalledExactlyOnceWith('en'))
      root.dataset.audioFeedbackScope = 'Character Lab'
      root.dataset.modelSpeechLanguage = 'zh-HK'
      await new Promise(resolve => setTimeout(resolve, 10))
      expect(prepareSpeechModel).toHaveBeenCalledOnce()
      root.dataset.modelSpeechLanguage = 'zh-CN'
      await vi.waitFor(() => expect(prepareSpeechModel).toHaveBeenLastCalledWith('zh'))
      expect(prepareSpeechModel).toHaveBeenCalledTimes(2)
    } finally {
      await Effect.runPromise(Fiber.interrupt(fiber))
      root.remove()
    }
    expect(releaseSpeechModel).toHaveBeenCalledOnce()
  })
})
