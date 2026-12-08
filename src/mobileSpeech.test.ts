import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const native = vi.hoisted(() => ({
  platform: 'web',
  speak: vi.fn(async (_options: { text: string; lang?: string }) => ({ status: 'started' })),
  cancel: vi.fn(async () => {}),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => native.platform, isPluginAvailable: () => true },
  registerPlugin: () => ({ speak: native.speak, cancel: native.cancel }),
}))

const installSpeech = () => {
  let gesture = false
  let unlocked = false
  let playing: SpeechSynthesisUtterance | undefined
  const words: SpeechSynthesisUtterance[] = []
  const getVoices = vi.fn((): SpeechSynthesisVoice[] => [])
  const cancel = vi.fn(() => { playing = undefined })
  const speech = {
    get speaking() { return !!playing },
    pending: false,
    speak(utterance: SpeechSynthesisUtterance) {
      if (!unlocked && !gesture) return
      unlocked = true
      words.push(utterance)
      playing = utterance
    },
    cancel,
    getVoices,
  }
  vi.stubGlobal('speechSynthesis', speech)
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    constructor(readonly text: string) {}
  })
  return {
    words, cancel, getVoices,
    release: (callback: () => void) => {
      gesture = true
      try { callback() } finally { gesture = false }
    },
    start: () => playing?.onstart?.(new Event('start') as SpeechSynthesisEvent),
    end: () => {
      const utterance = playing
      playing = undefined
      utterance?.onend?.(new Event('end') as SpeechSynthesisEvent)
    },
  }
}

let speech: typeof import('./speech')
let audio: typeof import('./audio')
let app: HTMLDivElement
const context = (muted = false) => JSON.stringify([{}, muted, 'en', .8, 1.2])

beforeEach(async () => {
  vi.resetModules()
  vi.useFakeTimers()
  native.platform = 'web'
  native.speak.mockClear()
  native.cancel.mockClear()
  vi.stubGlobal('navigator', { userAgent: 'Safari', platform: 'MacIntel', maxTouchPoints: 5 })
  app = document.createElement('div')
  app.setAttribute('data-speech-context', context())
  document.body.append(app)
  speech = await import('./speech')
  audio = await import('./audio')
})

afterEach(() => {
  app.remove()
  audio.resetContext()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('Apple mobile speech', () => {
  it('starts the first real word within the user gesture and does not echo the game command', async () => {
    const browser = installSpeech()
    browser.release(() => audio.warmAudio(() => ({ text: 'one', lang: 'en' })))
    expect(browser.words).toMatchObject([{ text: 'one', lang: 'en-US', rate: .8, pitch: 1.2 }])
    speech.speakNow('one', { lang: 'en' })
    browser.start()
    browser.end()
    await vi.runAllTimersAsync()
    expect(browser.words).toHaveLength(1)
    expect(browser.getVoices).not.toHaveBeenCalled()
  })

  it('plays the real pending word on a trusted release after Safari rejects an asynchronous attempt', async () => {
    const browser = installSpeech()
    speech.speakNow('水', { lang: 'zh-CN' })
    await vi.runAllTimersAsync()
    expect(browser.words).toHaveLength(0)
    browser.release(() => audio.warmAudio())
    expect(browser.words).toMatchObject([{ text: '水', lang: 'zh-CN' }])
    browser.end()
  })

  it('coalesces quick moves into the latest word without cancelling speech before it plays', async () => {
    const browser = installSpeech()
    browser.release(() => audio.warmAudio(() => ({ text: 'one' })))
    speech.speakNow('one')
    browser.start()
    for (const text of ['two', 'three', 'four']) {
      browser.release(() => audio.warmAudio(() => ({ text })))
      speech.speakNow(text)
    }
    expect(browser.words.map(word => word.text)).toEqual(['one'])
    browser.end()
    await vi.advanceTimersByTimeAsync(0)
    expect(browser.words.map(word => word.text)).toEqual(['one', 'four'])
    expect(browser.cancel).not.toHaveBeenCalled()
    expect(browser.getVoices).not.toHaveBeenCalled()
    browser.end()
  })

  it('keeps a muted tap silent and discards feedback queued before a context change', async () => {
    const browser = installSpeech()
    app.setAttribute('data-speech-context', context(true))
    browser.release(() => audio.warmAudio(() => ({ text: 'one' })))
    expect(browser.words).toHaveLength(0)
    speech.speakNow('queued')
    app.setAttribute('data-speech-context', context())
    await vi.runAllTimersAsync()
    expect(browser.words).toHaveLength(0)
  })

  it('looks up a local voice once when default playback stalls, then reuses it', async () => {
    const browser = installSpeech()
    const voice: SpeechSynthesisVoice = {
      default: true, lang: 'en-US', localService: true, name: 'English test voice', voiceURI: 'test-voice',
    }
    browser.getVoices.mockReturnValue([voice])
    browser.release(() => audio.warmAudio(() => ({ text: 'one' })))
    speech.speakNow('one')
    expect(browser.getVoices).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1260)
    expect(browser.words).toHaveLength(2)
    expect(browser.words[1]?.voice).toBe(voice)
    browser.end()
    speech.speakNow('two')
    await vi.advanceTimersByTimeAsync(0)
    expect(browser.words[2]).toMatchObject({ text: 'two', voice })
    expect(browser.getVoices).toHaveBeenCalledOnce()
    browser.end()
  })

  it('replaces a long narration when the same owner reads the next page', async () => {
    const browser = installSpeech()
    const owner = Symbol()
    speech.speakNow('First page', {}, owner)
    browser.release(() => audio.warmAudio())
    browser.start()
    speech.speakNow('Second page', {}, owner)
    await vi.advanceTimersByTimeAsync(0)
    expect(browser.words.map(word => word.text)).toEqual(['First page', 'Second page'])
    expect(browser.cancel).toHaveBeenCalledOnce()
    browser.end()
  })

  it('uses the native iOS bridge without waiting on the browser voice list', async () => {
    native.platform = 'ios'
    const browser = installSpeech()
    browser.release(() => audio.warmAudio(() => ({ text: 'ignored gesture cue' })))
    const owner = Symbol()
    speech.speakNow('水', { lang: 'zh-CN', rate: .9, pitch: 1.25 }, owner)
    await vi.runAllTimersAsync()
    expect(native.speak).toHaveBeenCalledExactlyOnceWith({ text: '水', lang: 'zh-CN', rate: .9, pitch: 1.25 })
    expect(browser.words).toHaveLength(0)
    expect(browser.getVoices).not.toHaveBeenCalled()
    speech.stopSpeech(owner)
    expect(native.cancel).toHaveBeenCalledOnce()
  })

  it('lets a trusted release start browser speech if the native bridge cannot speak', async () => {
    native.platform = 'ios'
    native.speak.mockResolvedValueOnce({ status: 'unavailable' })
    const browser = installSpeech()
    speech.speakNow('Bonjour', { lang: 'fr' })
    await vi.runAllTimersAsync()
    expect(browser.words).toHaveLength(0)
    browser.release(() => audio.warmAudio())
    expect(browser.words).toMatchObject([{ text: 'Bonjour', lang: 'fr-FR' }])
    browser.end()
  })
})
