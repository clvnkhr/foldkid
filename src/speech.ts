import { Effect } from 'effect'
import { playTone } from './audio'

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
  try {
    const voices = synth.getVoices()
    return voices.find(v => v.lang.startsWith(lang)) ?? voices.find(v => v.lang.startsWith(lang.slice(0, 2)))
  } catch { return undefined }
}

let speechOwner: symbol | undefined

export const stopSpeech = (owner: symbol): void => {
  if (speechOwner !== owner) return
  speechOwner = undefined
  try { getSpeechSynthesis()?.cancel() } catch { /* Speech is optional. */ }
}

export const speakNow = (text: string, options?: SpeechOptions, owner?: symbol): void => {
  const synth = getSpeechSynthesis()
  if (!synth || typeof globalThis.SpeechSynthesisUtterance === 'undefined') return
  try {
    if (synth.speaking || synth.pending || synth.paused) synth.cancel()
    if (synth.paused) synth.resume()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = options?.rate ?? DEFAULT_SPEECH_RATE
    utterance.pitch = options?.pitch ?? DEFAULT_SPEECH_PITCH
    utterance.lang = options?.lang ?? 'en'
    const voice = findVoice(utterance.lang)
    if (voice) utterance.voice = voice
    synth.speak(utterance)
    speechOwner = owner
  } catch {
    // Speech is optional; some browsers expose the API but reject playback.
  }
}

// Gesture handlers call warmAudio() synchronously before this Command runs.
export const speak = <Msg>(
  text: string,
  msg: Msg,
  options?: SpeechOptions,
) => ({
  name: 'Speak',
  effect: Effect.sync(() => speakNow(text, options)).pipe(
    Effect.andThen(playTone(800, 0.06, 'square')),
    Effect.as(msg),
    Effect.catchCause(() => Effect.succeed(msg)),
  ),
})
