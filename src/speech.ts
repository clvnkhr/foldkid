import { Effect } from 'effect'
import { browserVoices, getContext, playTone, retrySpeechOnRelease } from './audio'
import { playBundledSpeech, supportsBundledSpeech } from './bundledSpeech'
import { hasNativeSpeech, prefersBundledSpeech, queueNativeSpeech, stopNativeSpeech } from './mobileSpeech'

export const DEFAULT_SPEECH_RATE = 0.85
export const DEFAULT_SPEECH_PITCH = 1.1

export interface SpeechOptions {
  readonly rate?: number
  readonly pitch?: number
  readonly lang?: string
}

const getSpeechSynthesis = (): SpeechSynthesis | undefined =>
  typeof globalThis.speechSynthesis === 'undefined' ? undefined : globalThis.speechSynthesis

export const findVoice = (lang: string): SpeechSynthesisVoice | undefined => {
  const synth = getSpeechSynthesis()
  if (!synth) return undefined
  const locale = lang.toLowerCase()
  const base = locale.split('-')[0]
  const matching = browserVoices(synth).filter(voice => voice.lang.toLowerCase().split('-')[0] === base)
  const exact = matching.filter(voice => voice.lang.toLowerCase() === locale)
  const local = matching.find(voice => voice.localService)
  return exact.find(voice => voice.localService) ?? (locale === base ? local : exact[0]) ?? local ?? matching[0]
}

let currentSpeech: { synth: SpeechSynthesis; owner?: symbol; submitted: boolean } | undefined
type Recording = { owner?: symbol; stop?: () => void }
let currentRecording: Recording | undefined

const stopSystemSpeech = (owner?: symbol): void => {
  stopNativeSpeech(owner)
  const request = currentSpeech
  if (!request || (owner !== undefined && request.owner !== owner)) return
  currentSpeech = undefined
  try { if (request.submitted) request.synth.cancel() } catch { /* Speech is optional. */ }
}

export const stopSpeech = (owner: symbol): void => {
  if (currentRecording?.owner === owner) {
    currentRecording.stop?.()
    currentRecording = undefined
  }
  stopSystemSpeech(owner)
}

export const speakNow = (text: string, options?: SpeechOptions, owner?: symbol): void => {
  const app = globalThis.document?.querySelector('[data-speech-context]')
  const context = app?.getAttribute('data-speech-context')
  const valid = () => !app || (app.isConnected && app.getAttribute('data-speech-context') === context)
  const settings = {
    rate: options?.rate ?? DEFAULT_SPEECH_RATE,
    pitch: options?.pitch ?? DEFAULT_SPEECH_PITCH,
    lang: options?.lang ?? 'en',
  }
  currentRecording?.stop?.()
  currentRecording = undefined
  const contextForAudio = prefersBundledSpeech() || !getSpeechSynthesis() ? getContext() : undefined
  if (supportsBundledSpeech(contextForAudio)) {
    const recording: Recording = { owner }
    currentRecording = recording
    const isCurrent = () => currentRecording === recording && valid()
    // Safari can report a successful system utterance with no audible output.
    // Use the same unlocked context as the game's click for local speech.
    void playBundledSpeech(contextForAudio, text, settings, { valid: isCurrent, app, beforeStart: stopSystemSpeech }).then(stop => {
      if (!isCurrent()) {
        stop?.()
        return
      }
      if (stop) recording.stop = stop
      else {
        currentRecording = undefined
        speakWithSystem(text, settings, owner, valid)
      }
    })
    return
  }
  speakWithSystem(text, settings, owner, valid)
}

const speakWithSystem = (text: string, settings: Required<SpeechOptions>, owner: symbol | undefined, valid: () => boolean): void => {
  if (hasNativeSpeech()) {
    queueNativeSpeech({
      text, options: settings, owner, valid,
      unavailable: stillCurrent => retrySpeechOnRelease(() => speakInBrowser(text, settings, owner, stillCurrent)),
    })
    return
  }
  speakInBrowser(text, settings, owner, valid)
}

const speakInBrowser = (
  text: string,
  settings: Required<SpeechOptions>,
  owner: symbol | undefined,
  valid: () => boolean,
): void => {
  const synth = getSpeechSynthesis()
  if (!valid() || !synth || typeof globalThis.SpeechSynthesisUtterance === 'undefined') return
  const request = { synth, owner, submitted: false }
  const isCurrent = () => currentSpeech === request && valid()
  currentSpeech = request
  const submit = (voice: SpeechSynthesisVoice | undefined, canRetry: boolean): void => {
    if (!isCurrent()) return
    try {
      // Replace any queued speech without waiting on a silent primer callback.
      synth.cancel()
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.lang = settings.lang
      utterance.rate = settings.rate
      utterance.pitch = settings.pitch
      if (voice) utterance.voice = voice
      const retry = () => retrySpeechOnRelease(() => submit(voice, false))
      utterance.onerror = ({ error }) => {
        if (!isCurrent()) return
        utterance.onerror = null
        if (error === 'not-allowed' && canRetry) retry()
        else if (voice && (error === 'voice-unavailable' || error === 'synthesis-failed')) {
          submit(undefined, canRetry)
        }
      }
      synth.speak(utterance)
      request.submitted = synth.speaking || synth.pending
      // iOS can reject a cold asynchronous call without emitting any event.
      if (!request.submitted && canRetry) retry()
    } catch { /* Some browsers expose speech but reject playback. */ }
  }
  submit(findVoice(settings.lang), true)
}

// Gesture handlers call warmAudio() synchronously before this Command runs.
export const speak = <Msg>(
  text: string,
  msg: Msg,
  options?: SpeechOptions,
) => ({
  name: 'Speak',
  effect: playTone(800, 0.06, 'square').pipe(
    Effect.catchCause(() => Effect.void),
    Effect.andThen(Effect.sync(() => speakNow(text, options))),
    Effect.as(msg),
    Effect.catchCause(() => Effect.succeed(msg)),
  ),
})
