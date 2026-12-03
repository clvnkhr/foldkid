import { Effect } from 'effect'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as Audio from './audio'
import { findVoice, speak, speakNow } from './speech'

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
  globalThis.speechSynthesis = mockSpeechSynthesis as unknown as SpeechSynthesis
  globalThis.SpeechSynthesisUtterance = class MockUtterance {
    text: string
    rate = 1
    pitch = 1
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
  } as unknown as typeof SpeechSynthesisUtterance
}

beforeEach(() => {
  lastSpokenText = ''
  speakCount = 0
  installSpeechMock()
})

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
})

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
})
