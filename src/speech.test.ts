import { Effect } from 'effect'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as Audio from './audio'
import { findVoice, speak, speakNow, stopSpeech } from './speech'

let lastSpokenText = ''
let speakCount = 0

const installSpeechMock = (): void => {
  // Mock speechSynthesis for test environment
  const mockVoices: SpeechSynthesisVoice[] = []
  const mockSpeechSynthesis = {
    getVoices: () => mockVoices,
    cancel: () => { lastSpokenText = '' },
    speak: (utterance: SpeechSynthesisUtterance) => {
      speakCount += 1
      lastSpokenText = utterance.text
      setTimeout(() => utterance.onend?.(new Event('end') as SpeechSynthesisEvent), 0)
    },
    pending: false,
    speaking: false,
    paused: false,
    onvoiceschanged: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    pause: () => {},
    resume: () => {},
  }
  vi.stubGlobal('speechSynthesis', mockSpeechSynthesis)
  vi.stubGlobal('SpeechSynthesisUtterance', class MockUtterance {
    text: string
    rate = 1
    pitch = 1
    volume = 1
    lang = 'en'
    voice: SpeechSynthesisVoice | null = null
    onstart: (() => void) | null = null
    onend: (() => void) | null = null
    onerror: ((e: SpeechSynthesisErrorEvent) => void) | null = null
    onpause: (() => void) | null = null
    onresume: (() => void) | null = null
    onmark: ((e: SpeechSynthesisEvent) => void) | null = null
    onboundary: ((e: SpeechSynthesisEvent) => void) | null = null
    constructor(text: string) { this.text = text }
  })
}

beforeEach(() => {
  lastSpokenText = ''
  speakCount = 0
  installSpeechMock()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

const simulateGestureGate = () => {
  vi.useFakeTimers()
  let active = false
  let activated = false
  let pending: SpeechSynthesisUtterance | undefined
  const spoken: SpeechSynthesisUtterance[] = []
  const end = (): void => {
    const done = pending
    pending = undefined
    done?.onend?.(new Event('end') as SpeechSynthesisEvent)
  }
  const cancel = vi.fn(() => { pending = undefined })
  const attempt = vi.fn((utterance: SpeechSynthesisUtterance) => {
    if (active) activated = true
    if (!activated) return
    pending = utterance
    if (utterance.volume !== 0) spoken.push(utterance)
  })
  vi.stubGlobal('speechSynthesis', {
    speak: attempt, cancel, paused: false, pending: false, get speaking() { return Boolean(pending) }, getVoices: () => [],
  })
  const gesture = () => {
    active = true
    Audio.warmAudio()
    active = false
  }
  return { gesture, end, cancel, spoken, attempt }
}

describe('speech', () => {
  it('findVoice returns undefined when no voices available', () => {
    // In test environment, mock speechSynthesis.getVoices() returns []
    expect(findVoice('en')).toBeUndefined()
  })

  it('speak returns a command with name Speak', () => {
    const cmd = speak('hello', 'test_msg')
    expect(cmd.name).toBe('Speak')
  })

  it('speak returns a command with an Effect', () => {
    const cmd = speak('world', 42)
    expect(cmd.effect).toBeDefined()
    expect(typeof cmd.effect.pipe).toBe('function')
  })

  it('speak accepts rate/pitch/lang options', () => {
    const cmd = speak('hello', 'msg', { rate: 0.5, pitch: 2, lang: 'fr' })
    expect(cmd.name).toBe('Speak')
  })

  it('speakNow speaks immediately with the shared speech options', () => {
    speakNow('2+3=5', { rate: 1.2, pitch: 0.8, lang: 'en-GB' })

    expect(speakCount).toBe(1)
    expect(lastSpokenText).toBe('2+3=5')
  })

  it('speak produces the correct result message', async () => {
    const cmd = speak('test', 'result_msg')
    const result = await Effect.runPromise(cmd.effect)
    expect(result).toBe('result_msg')
    expect(lastSpokenText).toBe('test')
  })

  it('speak completes without browser speech APIs', async () => {
    const originalSpeechSynthesis = globalThis.speechSynthesis
    const originalUtterance = globalThis.SpeechSynthesisUtterance
    globalThis.speechSynthesis = undefined as unknown as SpeechSynthesis
    globalThis.SpeechSynthesisUtterance = undefined as unknown as typeof SpeechSynthesisUtterance

    try {
      const result = await Effect.runPromise(speak('silent', 'result_msg').effect)
      expect(result).toBe('result_msg')
      expect(lastSpokenText).toBe('')
    } finally {
      globalThis.speechSynthesis = originalSpeechSynthesis
      globalThis.SpeechSynthesisUtterance = originalUtterance
    }
  })

  it('speak starts speech immediately', async () => {
    const result = await Effect.runPromise(speak('immediate', 'result_msg').effect)
    expect(result).toBe('result_msg')
    expect(speakCount).toBe(1)
    expect(lastSpokenText).toBe('immediate')
  })

  it('speaks and acknowledges the action even when the optional tone fails', async () => {
    vi.spyOn(Audio, 'playTone').mockReturnValue(Effect.die(new Error('Audio output interrupted')))
    expect(await Effect.runPromise(speak('one', 'result_msg').effect)).toBe('result_msg')
    expect(lastSpokenText).toBe('one')
  })

  it('lets the browser choose a voice when the voice list is unavailable', () => {
    vi.spyOn(globalThis.speechSynthesis, 'getVoices').mockImplementation(() => { throw new Error('Voice list unavailable') })
    speakNow('bonjour', { lang: 'fr' })
    expect(lastSpokenText).toBe('bonjour')
  })

  it('keeps the accepted silent warmup queued until it ends, then says only the latest word', () => {
    const browser = simulateGestureGate()
    browser.gesture()
    speakNow('one')
    speakNow('two')
    expect(browser.cancel).not.toHaveBeenCalled()
    expect(browser.spoken).toEqual([])
    browser.end()
    expect(browser.spoken.map(utterance => utterance.text)).toEqual(['two'])
    browser.end()
    browser.gesture()
    expect(browser.attempt).toHaveBeenCalledTimes(2)
  })

  it('retains the first word when the pointer release is ignored and a later native release unlocks speech', async () => {
    const browser = simulateGestureGate()
    Audio.warmAudio()
    expect(await Effect.runPromise(speak('one', 'done').effect)).toBe('done')
    expect(browser.spoken).toEqual([])
    browser.gesture()
    browser.end()
    expect(browser.spoken.map(utterance => utterance.text)).toEqual(['one'])
  })

  it('recovers from a warmup that never reports completion without delaying the game command', async () => {
    const browser = simulateGestureGate()
    browser.gesture()
    expect(await Effect.runPromise(speak('one', 'done').effect)).toBe('done')
    expect(browser.spoken).toEqual([])
    vi.runAllTimers()
    expect(browser.cancel).toHaveBeenCalledOnce()
    expect(browser.spoken.map(utterance => utterance.text)).toEqual(['one'])
  })

  it('can stop narration while it is waiting for the warmup without cancelling the warmup itself', () => {
    const browser = simulateGestureGate()
    const owner = Symbol()
    browser.gesture()
    speakNow('Once upon a time', {}, owner)
    stopSpeech(owner)
    browser.end()
    expect(browser.cancel).not.toHaveBeenCalled()
    expect(browser.spoken).toEqual([])
  })

  it('drops delayed feedback when the app switches its speech context', () => {
    const browser = simulateGestureGate()
    const app = document.createElement('div')
    app.setAttribute('data-speech-context', 'counter')
    document.body.append(app)
    try {
      browser.gesture()
      speakNow('one')
      app.setAttribute('data-speech-context', 'muted')
      browser.end()
      expect(browser.spoken).toEqual([])
    } finally {
      app.remove()
    }
  })

  it('prefers a matching local voice and falls back once if that voice is unavailable', () => {
    const voice = { lang: 'fr-FR', localService: true }
    const speak = vi.spyOn(globalThis.speechSynthesis, 'speak')
    vi.spyOn(globalThis.speechSynthesis, 'getVoices').mockReturnValue(
      [{ lang: 'fr-FR', localService: false }, voice] as SpeechSynthesisVoice[],
    )
    speakNow('deux', { lang: 'fr-FR', rate: 0.75, pitch: 1.2 })
    const first = speak.mock.calls[0]![0]
    expect(first.voice).toBe(voice)
    const event = new Event('error') as SpeechSynthesisErrorEvent
    Object.defineProperty(event, 'error', { value: 'voice-unavailable' })
    first.onerror?.(event)
    first.onerror?.(event)
    expect(speak).toHaveBeenCalledTimes(2)
    expect(speak.mock.calls[1]![0]).toMatchObject({ text: 'deux', lang: 'fr-FR', rate: 0.75, pitch: 1.2, voice: null })
  })

  it('routes spoken media through playback on an iPad with a desktop user agent', () => {
    const audioSession = { type: 'auto' }
    vi.stubGlobal('navigator', { userAgent: 'Safari', platform: 'MacIntel', maxTouchPoints: 5, audioSession })
    speakNow('one')
    expect(audioSession.type).toBe('playback')
    expect(lastSpokenText).toBe('one')
  })
})
