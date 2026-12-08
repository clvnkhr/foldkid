import type { SpeechOptions } from './speech'

type SpeechClip = readonly [pack: number, startMs: number, durationMs: number]
type SpeechIndex = Readonly<Record<string, {
  readonly files: readonly string[]
  readonly clips: Readonly<Record<string, readonly number[]>>
}>>

let clipIndex: Promise<SpeechIndex> | undefined
const loadIndex = (): Promise<SpeechIndex> => {
  clipIndex ??= import('./generatedSpeechClips.json').then(module => module.default as SpeechIndex, error => {
    clipIndex = undefined
    throw error
  })
  return clipIndex
}

const speechLocale = (lang: string): string => {
  const tag = lang.toLowerCase()
  if (tag === 'zh-hk' || tag === 'yue') return 'zh-HK'
  return tag.split('-')[0] ?? 'en'
}

export const supportsBundledSpeech = (context: AudioContext | undefined): context is AudioContext =>
  !!context && typeof context.createBufferSource === 'function' && typeof context.decodeAudioData === 'function'

const maxDecodedPacks = 3
const packs = new WeakMap<AudioContext, Map<string, Promise<AudioBuffer>>>()

const loadPack = (context: AudioContext, file: string): Promise<AudioBuffer> => {
  const cached = packs.get(context) ?? new Map<string, Promise<AudioBuffer>>()
  packs.set(context, cached)
  const existing = cached.get(file)
  if (existing) {
    cached.delete(file)
    cached.set(file, existing)
    return existing
  }
  const download = async (): Promise<AudioBuffer> => {
    const request = new AbortController()
    const timeout = setTimeout(() => request.abort(), 5000)
    try {
      const response = await fetch(`${import.meta.env.BASE_URL}audio/speech/${file}`, { signal: request.signal })
      if (!response.ok) throw new Error('Speech audio unavailable')
      return await context.decodeAudioData(await response.arrayBuffer())
    } finally { clearTimeout(timeout) }
  }
  const pending = download().catch(error => {
    if (cached.get(file) === pending) cached.delete(file)
    throw error
  })
  cached.set(file, pending)
  if (cached.size > maxDecodedPacks) {
    const oldest = cached.keys().next().value
    if (oldest !== undefined) cached.delete(oldest)
  }
  return pending
}

const preloaded = new WeakSet<AudioContext>()
export const preloadBundledSpeech = (context: AudioContext): void => {
  if (preloaded.has(context)) return
  preloaded.add(context)
  void loadIndex().then(index => {
    const pack = index.en?.files[0]
    if (pack) return loadPack(context, pack)
  }).catch(() => preloaded.delete(context))
}

interface Playback {
  readonly valid: () => boolean
  readonly app?: Element | null
  readonly beforeStart?: () => void
  readonly ended?: () => void
}

export const playBundledSpeech = async (
  context: AudioContext,
  text: string,
  options: Required<SpeechOptions>,
  { valid, app, beforeStart, ended }: Playback,
): Promise<(() => void) | undefined> => {
  const locale = speechLocale(options.lang)
  const phrase = text.trim().normalize()
  try {
    const catalogue = (await loadIndex())[locale]
    if (!valid() || !catalogue || !Object.hasOwn(catalogue.clips, phrase)) return undefined
    const [pack, startMs, durationMs] = catalogue.clips[phrase] as SpeechClip
    const file = catalogue.files[pack]
    if (!file) return undefined
    const buffer = await loadPack(context, file)
    if (!valid() || context.state === 'closed' || context.state === 'interrupted') return undefined

    const source = context.createBufferSource()
    source.buffer = buffer
    source.playbackRate.value = options.rate / 0.85
    if (source.detune) source.detune.value = 1200 * Math.log2(options.pitch / 1.1)
    let observer: MutationObserver | undefined
    const disconnect = () => {
      observer?.disconnect()
      source.onended = null
      try { source.disconnect() } catch { /* The audio context may already be closed. */ }
    }
    const stop = () => {
      try { source.stop() } catch { /* The source can already have ended. */ }
      disconnect()
    }
    try {
      beforeStart?.()
      source.connect(context.destination)
      source.onended = () => {
        disconnect()
        ended?.()
      }
      source.start(0, startMs / 1000, durationMs / 1000)
      if (app && typeof MutationObserver === 'function') {
        observer = new MutationObserver(() => { if (!valid()) stop() })
        observer.observe(app, { attributes: true, attributeFilter: ['data-speech-context'] })
      }
    } catch {
      stop()
      return undefined
    }
    return stop
  } catch {
    return undefined
  }
}
