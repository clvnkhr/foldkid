import { Effect, Fiber, Stream } from 'effect'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cancelGameSpeech, click, getContext, mountAudioFeedbackScope, playAudioFile, resetContext, warmAudio } from './audio'
import { speak, speakNow } from './speech'

class TestUtterance {
  readonly text: string
  volume = 1
  rate = 1
  pitch = 1
  lang = 'en'
  voice: SpeechSynthesisVoice | null = null
  onstart: SpeechSynthesisUtterance['onstart'] = null
  onend: SpeechSynthesisUtterance['onend'] = null
  onerror: SpeechSynthesisUtterance['onerror'] = null

  constructor(text: string) { this.text = text }
}

const audioParam = (value = 0): AudioParam => ({
  value,
  setValueAtTime: vi.fn(),
  linearRampToValueAtTime: vi.fn(),
  exponentialRampToValueAtTime: vi.fn(),
} as unknown as AudioParam)

const installFeedbackHarness = () => {
  const spoken: SpeechSynthesisUtterance[] = []
  const events: string[] = []
  const sounding = new Set<object>()
  let currentVoice: SpeechSynthesisUtterance | undefined
  const browser = {
    getVoices: vi.fn((): SpeechSynthesisVoice[] => []),
    get speaking() { return currentVoice !== undefined },
    pending: false,
    paused: false,
    resume: vi.fn(),
    cancel: vi.fn(() => {
      if (currentVoice) events.push(`cancel:${currentVoice.text}`)
      currentVoice = undefined
    }),
    speak: vi.fn((utterance: SpeechSynthesisUtterance) => {
      if (utterance.volume === 0) return
      // Record any overlap in the event ordering so tests can assert it explicitly.
      if (sounding.size > 0) events.push('overlap')
      currentVoice = utterance
      spoken.push(utterance)
      events.push(`speech:${utterance.text}`)
    }),
  }

  const oscillators: OscillatorNode[] = []
  const contexts: TestContext[] = []
  class TestContext {
    state: AudioContextState = 'running'
    get currentTime() { return performance.now() / 1000 }
    destination = {} as unknown as AudioDestinationNode
    resume = vi.fn(async () => { this.state = 'running' })
    close = vi.fn(async () => { this.state = 'closed' })

    constructor() { contexts.push(this) }

    createOscillator(): OscillatorNode {
      const oscillator = {
        type: 'sine', frequency: audioParam(440), detune: audioParam(), onended: null,
        connect: vi.fn(),
        disconnect: vi.fn(() => { sounding.delete(oscillator) }),
        start: vi.fn(() => {
          if (currentVoice) events.push('overlap')
          sounding.add(oscillator)
          events.push('sound:start')
        }),
        stop: vi.fn(),
      } as unknown as OscillatorNode
      oscillators.push(oscillator)
      return oscillator
    }

    createGain(): GainNode {
      return { gain: audioParam(1), connect: vi.fn(), disconnect: vi.fn() } as unknown as GainNode
    }
  }

  vi.stubGlobal('AudioContext', TestContext)
  vi.stubGlobal('SpeechSynthesisUtterance', TestUtterance)
  vi.stubGlobal('speechSynthesis', browser)

  const endSound = (index: number): void => {
    const oscillator = oscillators[index]!
    sounding.delete(oscillator)
    events.push('sound:end')
    oscillator.onended?.call(oscillator, new Event('ended'))
  }

  const words = () => spoken.map(utterance => utterance.text)
  return { browser, contexts, oscillators, spoken, words, events, endSound }
}

beforeEach(() => { vi.useFakeTimers() })
afterEach(() => {
  resetContext()
  vi.clearAllTimers()
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

describe('shared game feedback', () => {
  it('speaks immediately without synthesizing an extra game sound when no effect is playing', async () => {
    const audio = installFeedbackHarness()
    expect(await Effect.runPromise(speak('deux', 'done', { rate: 1.2, pitch: 0.9, lang: 'fr' }).effect)).toBe('done')
    expect(audio.oscillators).toHaveLength(0)
    expect(audio.spoken).toHaveLength(1)
    expect(audio.spoken[0]).toMatchObject({ text: 'deux', rate: 1.2, pitch: 0.9, lang: 'fr' })
  })

  it('acknowledges independent sound and speech commands immediately, then speaks after the real effect ends', async () => {
    const audio = installFeedbackHarness()
    const sound = click('sound played')
    const speech = speak('one', 'spoken')
    const results = await Promise.all([Effect.runPromise(sound.effect), Effect.runPromise(speech.effect)])
    expect(results).toEqual(['sound played', 'spoken'])
    expect(audio.oscillators).toHaveLength(1)
    expect(audio.words()).toEqual([])

    await vi.advanceTimersByTimeAsync(50)
    expect(audio.words()).toEqual([])
    await vi.advanceTimersByTimeAsync(10)
    audio.endSound(0)
    // The audio session gets a short release margin after the actual end event.
    expect(audio.words()).toEqual([])
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual(['one'])
    expect(audio.events).toEqual(['sound:start', 'sound:end', 'speech:one'])
  })

  it('keeps only the latest word across overlapping sounds from rapid taps', async () => {
    const audio = installFeedbackHarness()
    expect(await Effect.runPromise(click('first').effect)).toBe('first')
    expect(await Effect.runPromise(speak('one', 'first voice').effect)).toBe('first voice')
    await vi.advanceTimersByTimeAsync(40)
    expect(await Effect.runPromise(click('second').effect)).toBe('second')
    expect(await Effect.runPromise(speak('two', 'second voice').effect)).toBe('second voice')
    await vi.advanceTimersByTimeAsync(20)
    audio.endSound(0)
    await vi.advanceTimersByTimeAsync(30)
    expect(audio.words()).toEqual([])
    await vi.advanceTimersByTimeAsync(10)
    audio.endSound(1)
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual(['two'])
    expect(audio.events).not.toContain('overlap')
  })

  it('preserves the same-turn word when independent commands arrive in speech-first order', async () => {
    const audio = installFeedbackHarness()
    expect(await Effect.runPromise(speak('one', 'spoken').effect)).toBe('spoken')
    expect(await Effect.runPromise(click('played').effect)).toBe('played')
    expect(audio.events).toEqual(['speech:one', 'cancel:one', 'sound:start'])
    await vi.advanceTimersByTimeAsync(90)
    audio.endSound(0)
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual(['one', 'one'])
    expect(audio.events).not.toContain('overlap')
  })

  it('interrupts older narration before a game effect starts and ignores the older utterance callback', async () => {
    const audio = installFeedbackHarness()
    speakNow('old')
    const first = audio.spoken[0]!
    const lateEnd = first.onend
    expect(lateEnd).toBeTypeOf('function')
    await vi.advanceTimersByTimeAsync(100)
    expect(await Effect.runPromise(click('pressed').effect)).toBe('pressed')
    speakNow('new')
    expect(audio.events.slice(0, 3)).toEqual(['speech:old', 'cancel:old', 'sound:start'])
    await vi.advanceTimersByTimeAsync(100)
    audio.endSound(0)
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual(['old', 'new'])

    lateEnd?.call(first, new Event('end') as SpeechSynthesisEvent)
    expect(await Effect.runPromise(click('again').effect)).toBe('again')
    expect(audio.events.slice(-2)).toEqual(['cancel:new', 'sound:start'])
    expect(audio.events).not.toContain('overlap')
  })

  it('recovers the current word when the engine omits an oscillator end event', async () => {
    const audio = installFeedbackHarness()
    await Effect.runPromise(click('done').effect)
    speakNow('one')
    expect(audio.words()).toEqual([])
    await vi.advanceTimersByTimeAsync(300)
    expect(audio.words()).toEqual(['one'])
    expect(audio.events).not.toContain('overlap')
    expect(audio.oscillators[0]!.disconnect).toHaveBeenCalledOnce()
    expect(audio.oscillators[0]!.onended).toBeNull()
  })

  it('can explicitly cancel queued speech without losing the game audio context', async () => {
    const audio = installFeedbackHarness()
    await Effect.runPromise(click('done').effect)
    speakNow('queued')
    cancelGameSpeech()
    const context = getContext()
    await vi.advanceTimersByTimeAsync(60)
    audio.endSound(0)
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual([])
    expect(getContext()).toBe(context)
    speakNow('new')
    expect(audio.words()).toEqual(['new'])
  })

  it('resumes an interrupted context without repeating the speech primer or creating a second engine', () => {
    const audio = installFeedbackHarness()
    warmAudio()
    const first = audio.contexts[0]!
    expect(audio.browser.speak).toHaveBeenCalledOnce()
    expect(audio.browser.speak.mock.calls[0]![0].volume).toBe(0)
    first.state = 'interrupted'
    warmAudio()
    expect(first.resume).toHaveBeenCalledOnce()
    expect(getContext()).toBe(first)
    expect(audio.contexts).toHaveLength(1)
    expect(audio.browser.speak).toHaveBeenCalledOnce()
    expect(first.close).not.toHaveBeenCalled()
    first.state = 'closed'
    warmAudio()
    expect(audio.contexts).toHaveLength(2)
    expect(audio.browser.speak).toHaveBeenCalledOnce()
  })

  it('does not block speech when creation of a sound or the audio engine fails', async () => {
    const audio = installFeedbackHarness()
    const context = getContext()!
    vi.spyOn(context, 'createOscillator').mockImplementation(() => { throw Error('oscillator unavailable') })
    expect(await Effect.runPromise(click('done').effect)).toBe('done')
    expect(await Effect.runPromise(speak('one', 'spoken').effect)).toBe('spoken')
    await vi.advanceTimersByTimeAsync(300)
    expect(audio.words()).toEqual(['one'])

    resetContext()
    vi.stubGlobal('AudioContext', undefined)
    expect(await Effect.runPromise(click('done').effect)).toBe('done')
    expect(await Effect.runPromise(speak('two', 'spoken').effect)).toBe('spoken')
    expect(audio.words()).toEqual(['one', 'two'])
  })

  it('can recover after the speech engine rejects an utterance', async () => {
    const audio = installFeedbackHarness()
    audio.browser.speak.mockImplementationOnce(() => { throw Error('speech unavailable') })
    expect(await Effect.runPromise(speak('one', 'spoken').effect)).toBe('spoken')
    expect(await Effect.runPromise(speak('two', 'spoken').effect)).toBe('spoken')
    expect(audio.words()).toEqual(['two'])
  })
})

const withFeedbackScope = async (test: (element: HTMLDivElement) => Promise<void>): Promise<void> => {
  const element = document.createElement('div')
  element.dataset.audioFeedbackScope = 'counter'
  element.dataset.audioFeedbackMuted = 'false'
  document.body.append(element)
  const fiber = Effect.runFork(Stream.runDrain(mountAudioFeedbackScope(element)))
  try {
    await vi.advanceTimersByTimeAsync(0)
    await test(element)
  } finally {
    await Effect.runPromise(Fiber.interrupt(fiber))
    element.remove()
  }
}

describe('game feedback scope', () => {
  it('drops delayed speech when the user opens a different game', async () => {
    const audio = installFeedbackHarness()
    await withFeedbackScope(async element => {
      await Effect.runPromise(click('done').effect)
      speakNow('one')
      expect(audio.words()).toEqual([])
      element.dataset.audioFeedbackScope = 'character-lab'
      await vi.advanceTimersByTimeAsync(300)
      expect(audio.words()).toEqual([])
      expect(audio.oscillators[0]!.disconnect).toHaveBeenCalledOnce()
      speakNow('next game')
      expect(audio.words()).toEqual(['next game'])
    })
  })

  it('cancels active or queued speech and avoids new incidental audio while muted', async () => {
    const audio = installFeedbackHarness()
    await withFeedbackScope(async element => {
      speakNow('one')
      expect(audio.words()).toEqual(['one'])
      element.dataset.audioFeedbackMuted = 'true'
      await vi.advanceTimersByTimeAsync(0)
      expect(audio.browser.cancel).toHaveBeenCalled()
      expect(await Effect.runPromise(click('done').effect)).toBe('done')
      expect(await Effect.runPromise(speak('muted', 'spoken').effect)).toBe('spoken')
      expect(audio.oscillators).toHaveLength(0)
      expect(audio.words()).toEqual(['one'])

      element.dataset.audioFeedbackMuted = 'false'
      await vi.advanceTimersByTimeAsync(0)
      await Effect.runPromise(click('done').effect)
      speakNow('pending')
      element.dataset.audioFeedbackMuted = 'true'
      await vi.advanceTimersByTimeAsync(300)
      expect(audio.words()).toEqual(['one'])
    })
  })

  it('cancels delayed speech when the audio feedback scope unmounts', async () => {
    const audio = installFeedbackHarness()
    await withFeedbackScope(async () => {
      await Effect.runPromise(click('done').effect)
      speakNow('pending')
    })
    await vi.advanceTimersByTimeAsync(300)
    expect(audio.words()).toEqual([])
  })
})

describe('file audio and speech', () => {
  it('waits until a playing audio file ends before speaking', async () => {
    const audio = installFeedbackHarness()
    const files: TestFile[] = []
    class TestFile extends EventTarget {
      duration = 1
      currentTime = 0
      paused = true
      play = vi.fn(async () => { this.paused = false })
      pause = vi.fn(() => { this.paused = true })
      constructor() { super(); files.push(this) }
    }
    vi.stubGlobal('Audio', TestFile)
    const playing = Effect.runPromise(playAudioFile('/example.wav', 'done').effect)
    await vi.advanceTimersByTimeAsync(0)
    expect(files).toHaveLength(1)
    speakNow('next')
    expect(audio.words()).toEqual([])
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual([])
    files[0]!.dispatchEvent(new Event('ended'))
    expect(await playing).toBe('done')
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual(['next'])
    expect(files[0]!.pause).toHaveBeenCalledOnce()
  })

  it.each(['reject', 'missing-ended'] as const)('recovers when an audio file fails: %s', async failure => {
    const audio = installFeedbackHarness()
    const pause = vi.fn()
    class UnavailableFile extends EventTarget {
      play = vi.fn(async () => { if (failure === 'reject') throw Error('file unavailable') })
      pause = pause
    }
    vi.stubGlobal('Audio', UnavailableFile)
    const playing = Effect.runPromise(playAudioFile('/missing.wav', 'done').effect)
    await vi.advanceTimersByTimeAsync(0)
    speakNow('next')
    await vi.advanceTimersByTimeAsync(4000)
    expect(await playing).toBe('done')
    expect(audio.words()).toEqual(['next'])
    expect(pause).toHaveBeenCalledOnce()
  })

  it('replaces an old audio file when the child rapidly chooses another phoneme', async () => {
    const audio = installFeedbackHarness()
    const files: TestFile[] = []
    class TestFile extends EventTarget {
      play = vi.fn(async () => {})
      pause = vi.fn()
      constructor() { super(); files.push(this) }
    }
    vi.stubGlobal('Audio', TestFile)
    const first = Effect.runPromise(playAudioFile('/first.wav', 'first').effect)
    await vi.advanceTimersByTimeAsync(0)
    speakNow('old')
    const second = Effect.runPromise(playAudioFile('/second.wav', 'second').effect)
    await vi.advanceTimersByTimeAsync(0)
    expect(await first).toBe('first')
    expect(files[0]!.pause).toHaveBeenCalledOnce()
    expect(files[1]!.pause).not.toHaveBeenCalled()
    speakNow('new')
    files[0]!.dispatchEvent(new Event('ended'))
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual([])
    files[1]!.dispatchEvent(new Event('ended'))
    expect(await second).toBe('second')
    await vi.advanceTimersByTimeAsync(100)
    expect(audio.words()).toEqual(['new'])
  })
})
