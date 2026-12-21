import { Effect } from 'effect'
import { requestGameSpeech, requestModelSpeech } from './audio'
import { modelSpeechLanguage } from './modelSpeechPlayer'
import { traceVoice } from './voiceDiagnostics'

export const DEFAULT_SPEECH_RATE = 0.85
export const DEFAULT_SPEECH_PITCH = 1.1

export interface SpeechOptions {
  readonly rate?: number
  readonly pitch?: number
  readonly lang?: string
}

export const withSpeechIntroduction = (title: string | undefined, prompt: string, language: string): string => {
  if (!title) return prompt
  if (/[.!?。！？؟]$/u.test(title)) return `${title} ${prompt}`
  const punctuation = language.startsWith('zh') || language === 'ja' ? '。' : '. '
  return `${title}${punctuation}${prompt}`
}

const getSpeechSynthesis = (): SpeechSynthesis | undefined => {
  try { return globalThis.speechSynthesis } catch { return undefined }
}

export const findVoice = (lang: string): SpeechSynthesisVoice | undefined => {
  const synth = getSpeechSynthesis()
  if (!synth) return undefined
  const voices = synth.getVoices()
  if (voices.length === 0) return undefined
  if (lang.toLowerCase() === 'zh-hk') {
    return voices.find(v => v.lang.toLowerCase() === 'zh-hk') ?? voices.find(v => /^yue(?:-|$)/i.test(v.lang))
  }
  return voices.find(v => v.lang.startsWith(lang)) ?? voices.find(v => v.lang.startsWith(lang.slice(0, 2)))
}

const speakSystem = (synth: SpeechSynthesis, text: string, lang: string, rate: number, pitch: number): void => {
  const timeout = Math.max(5000, Math.min(120000, 5000 + text.length * 200 / Math.max(0.1, rate)))
  requestGameSpeech(synth, () => {
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = rate
    utterance.pitch = pitch
    utterance.lang = lang
    const voice = findVoice(lang)
    if (voice) utterance.voice = voice
    return utterance
  }, timeout)
}

export const speakNow = (text: string, options?: SpeechOptions): void => {
  const rate = options?.rate ?? DEFAULT_SPEECH_RATE
  const pitch = options?.pitch ?? DEFAULT_SPEECH_PITCH
  const lang = options?.lang ?? 'en'
  const synth = getSpeechSynthesis()
  const system = synth && typeof globalThis.SpeechSynthesisUtterance === 'function' && typeof synth.speak === 'function'
    ? () => speakSystem(synth, text, lang, rate, pitch)
    : undefined
  if (import.meta.env.MODE === 'voice-model') {
    const language = modelSpeechLanguage(lang)
    if (language) {
      requestModelSpeech(text, language, rate, pitch, system)
      return
    }
    traceVoice(system ? 'system.language' : 'unsupported.lang', lang)
  }
  system?.()
}

// NOTE (iOS Safari): the event that triggers the message dispatch MUST be a
// qualifying user gesture for audio. `touchstart` and `pointerdown` with touch
// do NOT qualify — `touchend`, `pointerup`, and `click` DO. Using `touchstart`
// means Web Audio and speech synthesis commands (which run async via forkDetach)
// will be silently blocked. Always use `OnTouchEnd` or `OnPointerUp` for game
// interactions that trigger audio or speech.
export const speak = <Msg>(
  text: string,
  msg: Msg,
  options?: SpeechOptions,
) => ({
  name: 'Speak',
  effect: Effect.sync(() => {
    speakNow(text, options)
    return msg
  }).pipe(Effect.catchCause(() => Effect.succeed(msg))),
})
