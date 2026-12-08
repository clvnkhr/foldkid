import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetContext, warmAudio } from './audio'
import { speakNow, stopSpeech } from './speech'

const native = vi.hoisted(() => ({
  speak: vi.fn(async (_options: { text: string; lang?: string }) => ({ status: 'started' })),
  cancel: vi.fn(async () => {}),
}))

vi.mock('@capacitor/core', () => ({
  Capacitor: { getPlatform: () => 'ios', isPluginAvailable: () => true },
  registerPlugin: () => ({ speak: native.speak, cancel: native.cancel }),
}))

const installBrowser = () => {
  let speaking = false
  const words: string[] = []
  const getVoices = vi.fn(() => [])
  vi.stubGlobal('speechSynthesis', {
    get speaking() { return speaking },
    cancel: () => { speaking = false },
    resume: () => {},
    speak: (utterance: SpeechSynthesisUtterance) => {
      speaking = true
      words.push(utterance.text)
    },
    getVoices,
  })
  vi.stubGlobal('SpeechSynthesisUtterance', class {
    constructor(readonly text: string) {}
  })
  return { words, getVoices }
}

beforeEach(() => {
  vi.useFakeTimers()
  native.speak.mockClear()
  native.cancel.mockClear()
})

afterEach(() => {
  resetContext()
  vi.useRealTimers()
  vi.unstubAllGlobals()
})

describe('native iOS speech', () => {
  it('uses the native bridge without waiting on the browser voice list', async () => {
    const browser = installBrowser()
    warmAudio()
    const owner = Symbol()
    speakNow('水', { lang: 'zh-CN', rate: .9, pitch: 1.25 }, owner)
    await vi.runAllTimersAsync()
    expect(native.speak).toHaveBeenCalledExactlyOnceWith({ text: '水', lang: 'zh-CN', rate: .9, pitch: 1.25 })
    expect(browser.words).toEqual([])
    expect(browser.getVoices).not.toHaveBeenCalled()
    stopSpeech(owner)
    expect(native.cancel).toHaveBeenCalledOnce()
  })

  it('falls back to the browser on a release if the native bridge cannot speak', async () => {
    native.speak.mockResolvedValueOnce({ status: 'unavailable' })
    const browser = installBrowser()
    speakNow('Bonjour', { lang: 'fr' })
    await vi.runAllTimersAsync()
    expect(browser.words).toEqual([])
    warmAudio()
    expect(browser.words).toEqual([' ', 'Bonjour'])
  })

  it('does not replay an old browser fallback when a newer native request replaces it', async () => {
    native.speak.mockResolvedValueOnce({ status: 'unavailable' })
    const browser = installBrowser()
    speakNow('one')
    await vi.runAllTimersAsync()
    speakNow('two')
    warmAudio()
    await vi.runAllTimersAsync()
    expect(browser.words).not.toContain('one')
    expect(native.speak).toHaveBeenLastCalledWith(expect.objectContaining({ text: 'two' }))
  })
})
