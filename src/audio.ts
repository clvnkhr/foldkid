import { Effect, MutableRef, Stream } from 'effect'
import { createModelSpeechPlayer, modelSpeechLanguage, type ModelSpeechLanguage } from './modelSpeechPlayer'
import { traceVoice } from './voiceDiagnostics'
import { prepareSpeechModel, releaseSpeechModel, synthesizeSpeech, voiceClips } from './voiceModel'

const sharedCtx = MutableRef.make<AudioContext | undefined>(undefined)
const SPEECH_RELEASE_MS = 30
const SOUND_TAIL_MS = 25
const SAME_INPUT_MS = 40
const INTERRUPTED_RETRY_MS = 1000
let speechWarm = false
let primer: { synth: SpeechSynthesis; utterance: SpeechSynthesisUtterance } | undefined
let interruptedSince: number | undefined
let lastResume: { context: AudioContext } | undefined
let mountedScope: Element | undefined

const now = (): number => performance.now()

type FeedbackScope = { element: Element; revision: string | null }
const captureScope = (): FeedbackScope | undefined => {
  const element = mountedScope ?? globalThis.document?.querySelector('[data-audio-feedback-scope]')
  return element ? { element, revision: element.getAttribute('data-audio-feedback-scope') } : undefined
}
const scopeIsCurrent = (scope: FeedbackScope | undefined): boolean => !scope || (
  scope.element.isConnected && scope.element.getAttribute('data-audio-feedback-scope') === scope.revision &&
  scope.element.getAttribute('data-audio-feedback-muted') !== 'true' && !scope.element.ownerDocument.hidden
)

/** Capture the current scope before a delayed feedback command. */
export const captureAudioFeedbackValidity = (): (() => boolean) => {
  const scope = captureScope()
  return () => scopeIsCurrent(scope)
}

// The experimental build keeps speech and effects on the same unlocked audio graph.
const modelSpeech = import.meta.env.MODE === 'voice-model' ? createModelSpeechPlayer({
  getClip: voiceClips.get,
  synthesize: synthesizeSpeech,
  context: () => audioContext(false),
  onError: error => {
    traceVoice('voice.error', error)
    console.warn('Local voice synthesis failed', error)
  },
}) : undefined

export const requestModelSpeech = (
  text: string, language: ModelSpeechLanguage, rate: number, pitch: number, fallback?: () => void,
): void => {
  if (!modelSpeech) return
  const isCurrent = captureAudioFeedbackValidity()
  if (!isCurrent()) return
  pendingSpeech = undefined
  clearSpeechTimer()
  if (activeSpeech) stopActiveSpeech()
  traceVoice('speak', `${language} “${text.slice(0, 48)}” rate=${rate} pitch=${pitch}`)
  modelSpeech.speak({ text, language, rate, pitch, isCurrent, fallback })
}

type SpeechRequest = {
  synth: SpeechSynthesis
  create: () => SpeechSynthesisUtterance
  timeoutMs: number
  scope: FeedbackScope | undefined
  requested: number
}
type ActiveSpeech = { request: SpeechRequest; utterance: SpeechSynthesisUtterance; timer?: ReturnType<typeof setTimeout> }
let pendingSpeech: SpeechRequest | undefined
let activeSpeech: ActiveSpeech | undefined
let speechTimer: ReturnType<typeof setTimeout> | undefined
let speechQuietAt = 0
let soundQuietAt = 0

const clearSpeechTimer = (): void => {
  if (speechTimer !== undefined) clearTimeout(speechTimer)
  speechTimer = undefined
}
const clearPrimer = (): SpeechSynthesis | undefined => {
  if (!primer) return undefined
  const { synth, utterance } = primer
  primer = undefined
  utterance.onend = utterance.onerror = null
  return synth
}
const detachSpeech = (speech: ActiveSpeech): void => {
  if (speech.timer !== undefined) clearTimeout(speech.timer)
  speech.utterance.onstart = speech.utterance.onend = speech.utterance.onerror = null
  if (activeSpeech === speech) activeSpeech = undefined
}
const stopActiveSpeech = (): SpeechRequest | undefined => {
  const speech = activeSpeech
  if (speech) detachSpeech(speech)
  const primerSynth = clearPrimer()
  const synth = speech?.request.synth ?? primerSynth
  if (synth) {
    speechQuietAt = now() + SPEECH_RELEASE_MS
    try { synth.cancel() } catch { /* Speech may be unavailable. */ }
  }
  return speech?.request
}

/** Stop narration on a game/speech-context change or when an instrument takes over. */
export const cancelGameSpeech = (): void => {
  modelSpeech?.cancel()
  pendingSpeech = undefined
  clearSpeechTimer()
  stopActiveSpeech()
}

type Sound = { scope: FeedbackScope | undefined; finish: () => void; onCleanup: (cleanup: () => void) => void }
const sounds = new Set<Sound>()
let playingFile: Sound | undefined

const flushSpeech = (): void => {
  clearSpeechTimer()
  const request = pendingSpeech
  if (!request) return
  if (!scopeIsCurrent(request.scope)) { pendingSpeech = undefined; return }
  if (sounds.size > 0) return
  const wait = soundQuietAt - now()
  if (wait > 0) {
    speechTimer = setTimeout(flushSpeech, Math.ceil(wait))
    return
  }
  pendingSpeech = undefined
  try {
    if (primer) stopActiveSpeech()
    const utterance = request.create()
    const speech: ActiveSpeech = { request, utterance }
    activeSpeech = speech
    const finished = (): void => {
      if (activeSpeech !== speech) return
      detachSpeech(speech)
      speechQuietAt = now() + SPEECH_RELEASE_MS
    }
    if (modelSpeech) utterance.onstart = () => traceVoice('system.start', utterance.text)
    utterance.onend = () => { traceVoice('system.ended', utterance.lang); finished() }
    utterance.onerror = event => { traceVoice('system.error', event?.error); finished() }
    // A broken speech implementation must not retain the active request indefinitely.
    speech.timer = setTimeout(() => {
      if (activeSpeech !== speech) return
      traceVoice('system.timeout', utterance.lang)
      stopActiveSpeech()
    }, request.timeoutMs)
    traceVoice('system.request', utterance.lang)
    request.synth.speak(utterance)
  } catch (error) {
    traceVoice('system.error', error)
    if (activeSpeech?.request === request) detachSpeech(activeSpeech)
  }
}

/** Keep one narration request. Start immediately when there is no competing sound. */
export const requestGameSpeech = (synth: SpeechSynthesis, create: () => SpeechSynthesisUtterance, timeoutMs: number): void => {
  const scope = captureScope()
  if (!scopeIsCurrent(scope)) return
  modelSpeech?.cancel()
  const previousSynth = activeSpeech?.request.synth ?? primer?.synth
  stopActiveSpeech()
  if (previousSynth !== synth && pendingSpeech?.synth !== synth) {
    try { synth.cancel() } catch { /* Speech is optional. */ }
  }
  pendingSpeech = { synth, create, timeoutMs, scope, requested: now() }
  flushSpeech()
}

const prepareForSound = (): number => {
  const stopped = stopActiveSpeech()
  // Commands from one input may begin in either order. Replay this very recent request
  // after its effect, but never resurrect an older announcement after another input.
  if (stopped && !pendingSpeech && scopeIsCurrent(stopped.scope) && now() - stopped.requested <= SAME_INPUT_MS) pendingSpeech = stopped
  clearSpeechTimer()
  return Math.max(0, speechQuietAt - now()) / 1000
}

const registerSound = (scope: FeedbackScope | undefined, lifetimeMs: number): Sound => {
  let cleanup: (() => void) | undefined
  let timer: ReturnType<typeof setTimeout> | undefined
  const sound: Sound = {
    scope,
    finish: () => {
      if (!sounds.delete(sound)) return
      if (timer !== undefined) clearTimeout(timer)
      soundQuietAt = now() + SOUND_TAIL_MS
      try { cleanup?.() } catch { /* Release the reservation even if a browser node fails. */ }
      flushSpeech()
    },
    onCleanup: callback => {
      if (sounds.has(sound)) cleanup = callback
      else callback()
    },
  }
  sounds.add(sound)
  // An interrupted context may never reach the scheduled stop time. The wall-clock deadline
  // releases the sound and prevents replaying an old effect when the context resumes.
  timer = setTimeout(sound.finish, lifetimeMs)
  return sound
}

const closeContext = (): void => {
  const ctx = MutableRef.get(sharedCtx)
  if (ctx && modelSpeech) ctx.onstatechange = null
  MutableRef.set(sharedCtx, undefined)
  lastResume = undefined
  interruptedSince = undefined
  if (ctx && ctx.state !== 'closed') {
    try { void ctx.close().catch(() => {}) } catch { /* Optional audio engine. */ }
  }
}

export const resetContext = (): void => {
  cancelGameSpeech()
  for (const sound of [...sounds]) sound.finish()
  closeContext()
  speechWarm = false
  speechQuietAt = soundQuietAt = 0
}

const resumeContext = (ctx: AudioContext, force: boolean): void => {
  // A resume requested outside a gesture can stay pending until the next gesture.
  if (!force && lastResume?.context === ctx) return
  const attempt = { context: ctx }
  lastResume = attempt
  if (modelSpeech) traceVoice('ctx.resuming', `${ctx.state} gesture=${force}`)
  try {
    void ctx.resume().then(() => traceVoice('ctx.resume', ctx.state), error => traceVoice('ctx.resume.error', error)).finally(() => {
      if (lastResume === attempt) lastResume = undefined
      if (MutableRef.get(sharedCtx) === ctx && ctx.state !== 'interrupted') interruptedSince = undefined
    })
  } catch (error) {
    traceVoice('ctx.resume.error', error)
    if (lastResume === attempt) lastResume = undefined
  }
}

// NOTE (iOS Safari): Resume while in a trusted touchend, pointerup, or click.
// An interrupted context can resume, so only replace it after a sustained failure on a later gesture.
const audioContext = (trusted: boolean, resume = true): AudioContext | undefined => {
  let ctx = MutableRef.get(sharedCtx)
  if (ctx?.state === 'closed') { closeContext(); ctx = undefined }
  if (!ctx) {
    try { ctx = new AudioContext() } catch (error) { traceVoice('ctx.create.error', error); return undefined }
    if (modelSpeech) {
      traceVoice('ctx.create', `${ctx.state} ${ctx.sampleRate} Hz`)
      ctx.onstatechange = () => traceVoice('ctx.state', ctx?.state)
    }
    MutableRef.set(sharedCtx, ctx)
  }
  if (ctx.state === 'interrupted') interruptedSince ??= now()
  else interruptedSince = undefined
  if (resume && (ctx.state === 'suspended' || ctx.state === 'interrupted')) resumeContext(ctx, trusted)
  return ctx
}

export const getContext = (): AudioContext | undefined => audioContext(false)

/** Unlock browser audio and speech while still inside a qualifying gesture. */
export const warmAudio = (): void => {
  const ctx = MutableRef.get(sharedCtx)
  if (ctx?.state === 'interrupted' && interruptedSince !== undefined && now() - interruptedSince >= INTERRUPTED_RETRY_MS) {
    for (const sound of [...sounds]) sound.finish()
    closeContext()
  }
  const unlocked = audioContext(true)
  if (modelSpeech) {
    traceVoice('warmAudio', `${unlocked?.state} active=${globalThis.navigator?.userActivation?.isActive}`)
    // An async model timeout is outside the gesture. Prime the backup once
    // on iOS, including iPads that identify themselves as a desktop Mac.
    const nav = globalThis.navigator
    const ios = /iPhone|iPad|iPod/.test(nav?.userAgent ?? '') || (nav?.platform === 'MacIntel' && nav.maxTouchPoints > 1)
    if (!ios || speechWarm || !scopeIsCurrent(captureScope())) return
  }
  if (speechWarm || typeof globalThis.speechSynthesis === 'undefined' || typeof globalThis.SpeechSynthesisUtterance === 'undefined') return
  const synth = globalThis.speechSynthesis
  try {
    synth.getVoices()
    synth.resume()
    const unlock = new SpeechSynthesisUtterance(' ')
    unlock.volume = 0
    unlock.rate = 10
    unlock.pitch = 1
    const priming = { synth, utterance: unlock }
    const done = (): void => {
      if (primer !== priming) return
      clearPrimer()
      speechQuietAt = now() + SPEECH_RELEASE_MS
    }
    unlock.onend = done
    unlock.onerror = done
    primer = priming
    synth.speak(unlock)
    speechWarm = true
    traceVoice('system.primed')
  } catch (error) {
    traceVoice('system.primer.error', error)
    clearPrimer()
    // A browser may expose speech APIs but still reject the unlock utterance.
  }
}

export const mountAudioFeedbackScope = (element: Element): Stream.Stream<never> => Stream.callback(() => Effect.gen(function* () {
  yield* Effect.acquireRelease(Effect.sync(() => {
    mountedScope = element
    const doc = element.ownerDocument
    let prepared: ModelSpeechLanguage | undefined
    const prepare = (): void => {
      if (doc.hidden || element.getAttribute('data-audio-feedback-muted') === 'true') return
      const language = modelSpeechLanguage(element.getAttribute('data-model-speech-language'))
      if (!language || language === prepared) return
      prepared = language
      void voiceClips.prepare().catch(() => {})
      void prepareSpeechModel(language).catch(error => traceVoice('prepare.error', error))
    }
    const changed = (): void => {
      if (modelSpeech) {
        traceVoice('scope', `${element.getAttribute('data-audio-feedback-scope')} muted=${element.getAttribute('data-audio-feedback-muted')}`)
        prepare()
      }
      modelSpeech?.invalidate()
      if (pendingSpeech && !scopeIsCurrent(pendingSpeech.scope)) { pendingSpeech = undefined; clearSpeechTimer() }
      if (activeSpeech && !scopeIsCurrent(activeSpeech.request.scope)) stopActiveSpeech()
      if (doc.hidden) cancelGameSpeech()
      for (const sound of [...sounds]) if (doc.hidden || !scopeIsCurrent(sound.scope)) sound.finish()
    }
    const observer = typeof MutationObserver === 'undefined' ? undefined : new MutationObserver(changed)
    observer?.observe(element, { attributes: true, attributeFilter: ['data-audio-feedback-scope', 'data-audio-feedback-muted', 'data-model-speech-language'] })
    doc.addEventListener('visibilitychange', changed)
    changed()
    return () => {
      observer?.disconnect()
      doc.removeEventListener('visibilitychange', changed)
      if (mountedScope !== element) return
      mountedScope = undefined
      cancelGameSpeech()
      for (const sound of [...sounds]) sound.finish()
      if (modelSpeech) {
        modelSpeech.release()
        releaseSpeechModel()
        closeContext()
      }
    }
  }), cleanup => Effect.sync(cleanup))
  return yield* Effect.never
}))

/** Schedule a discrete effect on the shared graph, freeing speech after the sound finishes. */
export const beginGameSound = (durationSeconds: number): { context: AudioContext; at: number; finish: () => void; onCleanup: (cleanup: () => void) => void } | undefined => {
  const scope = captureScope()
  if (!scopeIsCurrent(scope) || !Number.isFinite(durationSeconds) || durationSeconds <= 0) return undefined
  const context = audioContext(false, false)
  if (!context) return undefined
  if (modelSpeech) traceVoice('effect', `${context.state} ${Math.round(1000 * durationSeconds)} ms`)
  const delay = prepareForSound()
  if (context.state === 'suspended' || context.state === 'interrupted') resumeContext(context, delay > 0)
  // A context just released by the speech session may take a little longer to become audible.
  const fallbackSlack = context.state === 'running' ? 50 : 300
  const sound = registerSound(scope, Math.ceil((delay + durationSeconds) * 1000) + fallbackSlack)
  return { context, at: context.currentTime + delay, finish: sound.finish, onCleanup: sound.onCleanup }
}

interface ToneNote {
  readonly frequency: number
  readonly duration: number
  readonly offset: number
  readonly type: OscillatorType
  readonly attack?: number
  readonly volume?: number
}

export const playToneSequence = (notes: ReadonlyArray<ToneNote>): Effect.Effect<void> => Effect.sync(() => {
  if (notes.length === 0) return
  const sound = beginGameSound(Math.max(...notes.map(note => note.offset + note.duration)))
  if (!sound) return
  const { context: ctx, at, finish } = sound
  const sources: OscillatorNode[] = []
  const nodes: AudioNode[] = []
  let remaining = notes.length
  sound.onCleanup(() => {
    for (const source of sources) {
      source.onended = null
      try { source.stop() } catch { /* Already ended or not started. */ }
    }
    for (const node of nodes) { try { node.disconnect() } catch { /* Release partial graphs. */ } }
  })
  try {
    for (const note of notes) {
      const start = at + note.offset
      const oscillator = ctx.createOscillator()
      sources.push(oscillator)
      nodes.push(oscillator)
      const gain = ctx.createGain()
      nodes.push(gain)
      oscillator.type = note.type
      oscillator.frequency.value = note.frequency
      const peak = note.volume ?? 0.15
      if (note.attack && note.attack > 0) {
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(peak, start + note.attack)
      } else gain.gain.setValueAtTime(peak, start)
      gain.gain.exponentialRampToValueAtTime(0.0001, start + note.duration)
      oscillator.connect(gain)
      gain.connect(ctx.destination)
      oscillator.onended = () => { if (--remaining === 0) finish() }
      oscillator.start(start)
      oscillator.stop(start + note.duration)
    }
  } catch { finish() }
})

export const playTone = (frequency: number, duration: number, type: OscillatorType): Effect.Effect<void> =>
  playToneSequence([{ frequency, duration, type, offset: 0 }])

export const click = <Msg>(msg: Msg) => ({
  name: 'PlayClick' as const,
  effect: playTone(800, 0.06, 'square').pipe(Effect.as(msg)),
})

export const pop = <Msg>(msg: Msg) => ({
  name: 'PlayPop' as const,
  effect: playTone(500, 0.08, 'sine').pipe(Effect.as(msg)),
})

export const chime = <Msg>(msg: Msg) => ({
  name: 'PlayChime' as const,
  effect: playTone(880, 0.2, 'sine').pipe(Effect.as(msg)),
})

export const boing = <Msg>(msg: Msg) => ({
  name: 'PlayBoing' as const,
  effect: playTone(660, 0.15, 'triangle').pipe(Effect.as(msg)),
})

export const swoosh = <Msg>(msg: Msg) => ({
  name: 'PlaySwoosh' as const,
  effect: playTone(300, 0.12, 'triangle').pipe(Effect.as(msg)),
})

/** A short paper flutter and soft landing, using the shared, gesture-unlocked context. */
export const cardDrop = <Msg>(msg: Msg) => ({
  name: 'TarotCardDrop' as const,
  effect: Effect.sync(() => {
    const sound = beginGameSound(0.18)
    if (!sound) return
    const { context: ctx, at, finish } = sound
    const nodes: AudioNode[] = []
    const sources: AudioScheduledSourceNode[] = []
    sound.onCleanup(() => {
      for (const source of sources) {
        source.onended = null
        try { source.stop() } catch { /* A source may already have ended. */ }
      }
      for (const node of nodes) { try { node.disconnect() } catch { /* Release every owned node. */ } }
    })
    const own = <N extends AudioNode>(node: N): N => { nodes.push(node); return node }
    try {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.16), ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
      const paper = own(ctx.createBufferSource())
      sources.push(paper)
      paper.buffer = buffer
      const filter = own(ctx.createBiquadFilter())
      filter.type = 'bandpass'
      filter.Q.value = 0.7
      filter.frequency.setValueAtTime(1900, at)
      filter.frequency.exponentialRampToValueAtTime(650, at + 0.15)
      const flutter = own(ctx.createGain())
      flutter.gain.setValueAtTime(0.0001, at)
      flutter.gain.linearRampToValueAtTime(0.10, at + 0.018)
      flutter.gain.linearRampToValueAtTime(0.025, at + 0.05)
      flutter.gain.linearRampToValueAtTime(0.075, at + 0.085)
      flutter.gain.exponentialRampToValueAtTime(0.0001, at + 0.16)
      paper.connect(filter); filter.connect(flutter); flutter.connect(ctx.destination)
      const tap = own(ctx.createOscillator())
      sources.push(tap)
      tap.type = 'sine'
      tap.frequency.setValueAtTime(150, at + 0.09)
      tap.frequency.exponentialRampToValueAtTime(65, at + 0.18)
      const landing = own(ctx.createGain())
      landing.gain.setValueAtTime(0.0001, at)
      landing.gain.setValueAtTime(0.08, at + 0.09)
      landing.gain.exponentialRampToValueAtTime(0.0001, at + 0.18)
      tap.connect(landing); landing.connect(ctx.destination)
      tap.onended = finish
      paper.start(at); paper.stop(at + 0.16)
      tap.start(at + 0.09); tap.stop(at + 0.18)
    } catch { finish() }
  }).pipe(Effect.as(msg), Effect.catchCause(() => Effect.succeed(msg))),
})

export const playAudioFile = <Msg>(src: string, msg: Msg) => ({
  name: 'PlayAudioFile' as const,
  args: { src },
  effect: Effect.callback<Msg>((resume) => {
    const scope = captureScope()
    if (typeof globalThis.Audio === 'undefined' || !scopeIsCurrent(scope)) {
      resume(Effect.succeed(msg))
      return Effect.void
    }
    let audio: HTMLAudioElement
    try { audio = new Audio(src) } catch {
      resume(Effect.succeed(msg))
      return Effect.void
    }
    playingFile?.finish()
    prepareForSound()
    const sound = registerSound(scope, 3000)
    playingFile = sound
    const done = sound.finish
    sound.onCleanup(() => {
      if (playingFile === sound) playingFile = undefined
      audio.removeEventListener('ended', done)
      audio.removeEventListener('error', done)
      try { audio.pause() } catch { /* Optional audio. */ }
      resume(Effect.succeed(msg))
    })
    audio.addEventListener('ended', done)
    audio.addEventListener('error', done)
    // Keep the first HTML media play request in the already-activated interaction.
    try { void audio.play().catch(done) } catch { done() }
    return Effect.sync(done)
  }),
})
