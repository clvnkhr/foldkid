import { Capacitor, registerPlugin } from '@capacitor/core'
import type { SpeechOptions } from './speech'

interface NativeSpeechPlugin {
  speak(options: SpeechOptions & { text: string }): Promise<{ status: 'started' | 'unavailable' | 'cancelled' }>
  cancel(): Promise<void>
}

const nativeSpeech = registerPlugin<NativeSpeechPlugin>('FoldKidSpeech')
export const hasNativeSpeech = (): boolean =>
  Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('FoldKidSpeech')

export const isAppleMobile = (): boolean => {
  const nav = globalThis.navigator
  return !!nav && (/iPhone|iPad|iPod/.test(nav.userAgent) || (nav.platform === 'MacIntel' && nav.maxTouchPoints > 1))
}

const iosLocales: Readonly<Record<string, string>> = {
  en: 'en-US', zh: 'zh-CN', ja: 'ja-JP', fr: 'fr-FR', de: 'de-DE', fa: 'fa-IR', ms: 'ms-MY',
}
export const speechLocale = (lang = 'en'): string => iosLocales[lang.toLowerCase()] ?? lang

export interface GestureSpeechCue {
  readonly text: string
  readonly lang?: string
}

interface SpeechJob {
  readonly text: string
  readonly options: SpeechOptions
  readonly owner?: symbol
  readonly valid: () => boolean
}

interface Attempt {
  readonly job: SpeechJob
  readonly synth: SpeechSynthesis
  readonly utterance: SpeechSynthesisUtterance
  timer: ReturnType<typeof setTimeout>
}

let pending: SpeechJob | undefined
let active: Attempt | undefined
let scheduled: ReturnType<typeof setTimeout> | undefined
const voiceAttempts = new WeakMap<SpeechSynthesis, Map<string, SpeechSynthesisVoice | undefined>>()
let readySynth: SpeechSynthesis | undefined
let blocked = false
let gestureWord: { readonly job: SpeechJob; readonly at: number } | undefined
let nativeJob: SpeechJob | undefined
let nativeInFlight = false
let nativeTimer: ReturnType<typeof setTimeout> | undefined
let lastNativeSubmit = 0

const playable = (synth: SpeechSynthesis | undefined): synth is SpeechSynthesis =>
  !!synth && typeof globalThis.SpeechSynthesisUtterance === 'function'

const fallbackVoice = (synth: SpeechSynthesis, locale: string): SpeechSynthesisVoice | undefined => {
  try {
    const language = locale.toLowerCase()
    const voices = synth.getVoices().filter(voice => voice.localService)
    return voices.find(voice => voice.lang.toLowerCase() === language) ??
      voices.find(voice => voice.lang.toLowerCase().split('-')[0] === language.split('-')[0])
  } catch { return undefined }
}

const release = (attempt: Attempt): void => {
  clearTimeout(attempt.timer)
  attempt.utterance.onstart = null
  attempt.utterance.onend = null
  attempt.utterance.onerror = null
  active = undefined
}

const scheduleBrowser = (): void => {
  if (scheduled !== undefined || active || !pending || blocked) return
  scheduled = setTimeout(() => {
    scheduled = undefined
    const job = pending
    pending = undefined
    const synth = globalThis.speechSynthesis
    if (job?.valid() && playable(synth)) submit(synth, job)
  }, 0)
}

const submit = (synth: SpeechSynthesis, job: SpeechJob): void => {
  if (!job.valid()) return
  const retry = (attempt: Attempt, allowFallback = true): void => {
    if (active !== attempt) return
    release(attempt)
    try { if (synth.speaking || synth.pending) synth.cancel() } catch { /* Allow the next release to retry. */ }
    const next = pending ?? job
    pending = undefined
    blocked = true
    // Safari's first getVoices call can block in IPC. Reserve it for recovery,
    // after the tap and the normal default-voice attempt have both returned.
    const locale = speechLocale(next.options.lang)
    const attempts = voiceAttempts.get(synth) ?? new Map<string, SpeechSynthesisVoice | undefined>()
    if (allowFallback && !attempt.utterance.voice && !attempts.has(locale) && next.valid()) {
      voiceAttempts.set(synth, attempts)
      setTimeout(() => {
        if (active) return
        const latest = pending ?? next
        if (!latest.valid()) return
        if (speechLocale(latest.options.lang) !== locale) {
          pending = latest
          blocked = false
          scheduleBrowser()
          return
        }
        const voice = fallbackVoice(synth, locale)
        attempts.set(locale, voice)
        if (voice) {
          pending = undefined
          submit(synth, latest)
        } else pending = latest
      }, 0)
    } else {
      if (attempt.utterance.voice) attempts.set(speechLocale(job.options.lang), undefined)
      if (next.valid()) pending = next
    }
  }
  try {
    const utterance = new SpeechSynthesisUtterance(job.text)
    utterance.lang = speechLocale(job.options.lang)
    utterance.rate = job.options.rate ?? .85
    utterance.pitch = job.options.pitch ?? 1.1
    const preferred = voiceAttempts.get(synth)?.get(utterance.lang)
    if (preferred) utterance.voice = preferred
    let errored = false
    const attempt: Attempt = { job, synth, utterance, timer: setTimeout(() => retry(attempt), 1250) }
    active = attempt
    utterance.onstart = () => {
      if (active !== attempt) return
      readySynth = synth
      blocked = false
      clearTimeout(attempt.timer)
      // End callbacks can be lost when the app is suspended.
      attempt.timer = setTimeout(() => {
        if (active !== attempt) return
        release(attempt)
        try { synth.cancel() } catch { /* Continue with the latest request. */ }
        scheduleBrowser()
      }, Math.max(2500, Math.min(90_000, job.text.length * 200)))
    }
    utterance.onend = () => {
      if (active !== attempt) return
      readySynth = synth
      blocked = false
      release(attempt)
      scheduleBrowser()
    }
    utterance.onerror = ({ error }) => {
      errored = true
      // Let WebKit finish clearing its old utterance before trying to recover.
      setTimeout(() => retry(attempt, error !== 'not-allowed'), 0)
    }
    synth.speak(utterance)
    if (active === attempt && !errored && readySynth !== synth && !synth.speaking && !synth.pending) {
      release(attempt)
      pending = job
      blocked = true
    }
  } catch {
    if (active?.job === job) release(active)
    blocked = true
  }
}

const gestureSettings = (): { app: Element; context: string; options: SpeechOptions } | undefined => {
  const app = globalThis.document?.querySelector('[data-speech-context]')
  const context = app?.getAttribute('data-speech-context')
  if (!app || !context) return undefined
  try {
    const [, muted, lang, rate, pitch] = JSON.parse(context) as [unknown, boolean, string, number, number]
    return muted ? undefined : { app, context, options: { lang, rate, pitch } }
  } catch { return undefined }
}

/** Called synchronously on a qualifying native release. */
export const activateMobileSpeech = (cue?: () => GestureSpeechCue | undefined): void => {
  const synth = globalThis.speechSynthesis
  const native = hasNativeSpeech()
  if (!playable(synth) || (native && !pending)) return
  if (active?.synth === synth) {
    if (active.job.valid()) return
    release(active)
    try { synth.cancel() } catch { /* A fresh gesture can still try the new word. */ }
  }
  const settings = cue && !native && readySynth !== synth ? gestureSettings() : undefined
  const sample = settings && cue?.()
  if (sample && settings) {
    const { app, context, options } = settings
    const job: SpeechJob = {
      text: sample.text, options: { ...options, lang: sample.lang ?? options.lang },
      valid: () => app.isConnected && app.getAttribute('data-speech-context') === context,
    }
    gestureWord = { job, at: Date.now() }
    pending = undefined
    blocked = false
    submit(synth, job)
  } else if (pending && (blocked || readySynth !== synth)) {
    const job = pending
    pending = undefined
    blocked = false
    submit(synth, job)
  }
}

const queueBrowser = (job: SpeechJob): void => {
  const gesture = gestureWord
  gestureWord = undefined
  if (gesture?.job.valid() && Date.now() - gesture.at < 500 && gesture.job.text === job.text &&
    speechLocale(gesture.job.options.lang) === speechLocale(job.options.lang)) return
  if (job.owner !== undefined && active?.job.owner === job.owner) {
    const { synth } = active
    release(active)
    try { synth.cancel() } catch { /* Replace the page's narration. */ }
  }
  pending = job
  scheduleBrowser()
}

const flushNative = (): void => {
  if (nativeInFlight || nativeTimer !== undefined || !nativeJob) return
  nativeTimer = setTimeout(() => {
    nativeTimer = undefined
    const job = nativeJob
    if (!job?.valid()) return
    nativeInFlight = true
    lastNativeSubmit = Date.now()
    const finish = (fallback: boolean) => {
      nativeInFlight = false
      if (nativeJob !== job) flushNative()
      else if (fallback && job.valid()) queueBrowser(job)
    }
    void nativeSpeech.speak({ ...job.options, text: job.text, lang: speechLocale(job.options.lang) }).then(
      result => finish(result.status === 'unavailable'), () => finish(true),
    )
  }, Math.max(0, 120 - (Date.now() - lastNativeSubmit)))
}

export const queueMobileSpeech = (job: SpeechJob): void => {
  if (hasNativeSpeech()) {
    nativeJob = job
    flushNative()
  } else queueBrowser(job)
}

export const stopMobileSpeech = (owner: symbol): void => {
  if (pending?.owner === owner) pending = undefined
  if (active?.job.owner === owner) {
    const { synth } = active
    release(active)
    try { synth.cancel() } catch { /* The output may already be stopped. */ }
    scheduleBrowser()
  }
  if (nativeJob?.owner === owner) {
    nativeJob = undefined
    void nativeSpeech.cancel().catch(() => {})
  }
}
