import { Effect } from 'effect'
import { afterSpeechWarmup, playTone } from './audio'
import { hasNativeSpeech, isAppleMobile, queueMobileSpeech, stopMobileSpeech } from './mobileSpeech'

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
    const locale = lang.toLowerCase()
    const base = locale.split('-')[0]
    const matching = voices.filter(voice => voice.lang.toLowerCase().split('-')[0] === base)
    const exact = matching.filter(voice => voice.lang.toLowerCase() === locale)
    const local = matching.find(voice => voice.localService)
    return exact.find(voice => voice.localService) ?? (locale === base ? local : exact[0]) ?? local ?? matching[0]
  } catch { return undefined }
}

let currentSpeech: { synth: SpeechSynthesis; owner?: symbol; submitted: boolean } | undefined

export const stopSpeech = (owner: symbol): void => {
  if (isAppleMobile() || hasNativeSpeech()) {
    stopMobileSpeech(owner)
    return
  }
  const request = currentSpeech
  if (request?.owner !== owner) return
  currentSpeech = undefined
  try { if (request.submitted) request.synth.cancel() } catch { /* Speech is optional. */ }
}

export const speakNow = (text: string, options?: SpeechOptions, owner?: symbol): void => {
  const app = globalThis.document?.querySelector('[data-speech-context]')
  const context = app?.getAttribute('data-speech-context')
  const valid = () => !app || (app.isConnected && app.getAttribute('data-speech-context') === context)
  if (isAppleMobile() || hasNativeSpeech()) {
    queueMobileSpeech({ text, options: withSpeechDefaults(options), owner, valid })
    return
  }
  const synth = getSpeechSynthesis()
  if (!synth || typeof globalThis.SpeechSynthesisUtterance === 'undefined') return
  const request = { synth, owner, submitted: false }
  const isCurrent = () => currentSpeech === request && valid()
  currentSpeech = request
  afterSpeechWarmup(synth, () => {
    if (!isCurrent()) return
    try {
      if (synth.speaking || synth.pending || synth.paused) synth.cancel()
      if (synth.paused) synth.resume()
      const lang = options?.lang ?? 'en'
      const submit = (voice?: SpeechSynthesisVoice): void => {
        const utterance = new SpeechSynthesisUtterance(text)
        utterance.rate = options?.rate ?? DEFAULT_SPEECH_RATE
        utterance.pitch = options?.pitch ?? DEFAULT_SPEECH_PITCH
        utterance.lang = lang
        if (voice) {
          utterance.voice = voice
          utterance.onerror = ({ error }) => {
            if (!isCurrent() || !['voice-unavailable', 'synthesis-failed'].includes(error)) return
            utterance.onerror = null
            try { submit() } catch { /* The browser default can also be unavailable. */ }
          }
        }
        request.submitted = true
        synth.speak(utterance)
      }
      submit(findVoice(lang))
    } catch { /* Some browsers expose speech but reject playback. */ }
  })
}

const withSpeechDefaults = (options?: SpeechOptions): SpeechOptions => ({
  rate: options?.rate ?? DEFAULT_SPEECH_RATE,
  pitch: options?.pitch ?? DEFAULT_SPEECH_PITCH,
  lang: options?.lang ?? 'en',
})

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
