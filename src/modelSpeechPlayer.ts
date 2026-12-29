import { traceVoice } from './voiceDiagnostics'
import { readVoicePcm, stretchVoice } from './voiceSamples'

export type ModelSpeechLanguage = 'en' | 'zh'

// FoldKid's zh-HK setting teaches Cantonese. The local Chinese voice
// speaks Mandarin, including the explicit zh-CN handwriting prompts.
export const modelSpeechLanguage = (lang?: string | null): ModelSpeechLanguage | undefined => {
  const tags = lang?.toLowerCase().split('-')
  if (tags?.[0] === 'en') return 'en'
  if (tags?.[0] === 'zh' && !tags.includes('hk') && !tags.includes('yue')) return 'zh'
  return undefined
}

export interface VoiceClip {
  readonly bytes: ArrayBuffer
  readonly reading?: string
  readonly speed?: number
}

interface Playback {
  readonly buffer: AudioBuffer
  readonly offset: number
  readonly duration: number
  readonly reading?: string
}

export interface ModelSpeechRequest {
  readonly text: string
  readonly language: ModelSpeechLanguage
  readonly rate: number
  readonly pitch: number
  readonly isCurrent: () => boolean
  readonly fallback?: () => void
}

interface Dependencies {
  readonly getClip?: (text: string, language: ModelSpeechLanguage, rate: number) => Promise<VoiceClip | undefined>
  readonly synthesize: (text: string, language: ModelSpeechLanguage, rate: number) => Promise<ArrayBuffer>
  readonly context: () => AudioContext | undefined
  readonly onError?: (error: unknown) => void
}

const bounded = (value: number, fallback: number, min: number, max: number): number =>
  Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback

/** One in-flight inference and one latest request keep rapid taps responsive. */
export const createModelSpeechPlayer = ({ getClip, synthesize, context, onError }: Dependencies) => {
  let current: ModelSpeechRequest | undefined
  let pending: ModelSpeechRequest | undefined
  let generating = false
  let stopPlayback: (() => void) | undefined
  let cancelDecode: (() => void) | undefined
  const cache = new Map<string, Playback>()

  const playbackRate = (request: ModelSpeechRequest): number => bounded(request.pitch, 1, 0.5, 2)
  // Compensate for the tempo change from Web Audio's pitch adjustment.
  const synthesisRate = (request: ModelSpeechRequest): number =>
    bounded(request.rate / playbackRate(request), 1, 0.5, 2)
  const key = (request: ModelSpeechRequest): string =>
    JSON.stringify([request.language, request.text, synthesisRate(request)])
  const valid = (request: ModelSpeechRequest): boolean => current === request && request.isCurrent()

  const cancel = (): void => {
    current = pending = undefined
    cancelDecode?.()
    stopPlayback?.()
  }
  const fail = (request: ModelSpeechRequest, error: unknown): void => {
    if (!valid(request)) return
    // Invalidate before switching engines. A late worker reply must never
    // replay the phrase or interrupt a newer tap.
    cancel()
    onError?.(error)
    if (request.fallback) {
      traceVoice('fallback.system', request.text)
      try { request.fallback() } catch (failure) { traceVoice('system.error', failure) }
    }
  }

  const remember = (cacheKey: string, audio: Playback): void => {
    if (audio.buffer.duration > 4) return
    cache.delete(cacheKey)
    cache.set(cacheKey, audio)
    while (cache.size > 24) cache.delete(cache.keys().next().value!)
  }

  const decodeCompressed = (ctx: AudioContext, bytes: ArrayBuffer): Promise<AudioBuffer> => {
    const decoder = ctx.decodeAudioData(bytes)
    return new Promise((resolve, reject) => {
      const finish = (): void => {
        clearTimeout(timer)
        if (cancelDecode === cancel) cancelDecode = undefined
      }
      const cancel = (): void => { finish(); reject(new Error('Speech decode cancelled')) }
      const timer = setTimeout(() => { finish(); reject(new Error('Speech decode timed out')) }, 4000)
      cancelDecode = cancel
      decoder.then(buffer => { finish(); resolve(buffer) }, error => { finish(); reject(error) })
    })
  }

  const decode = async ({ bytes, reading, speed = 1 }: VoiceClip): Promise<Playback> => {
    const ctx = context()
    if (!ctx || ctx.state === 'closed') throw new Error('No active AudioContext')
    const pcm = readVoicePcm(ctx, bytes)
    traceVoice('decode', `${pcm ? 'PCM' : 'browser'} ${bytes.byteLength} B`)
    const raw = pcm ?? await decodeCompressed(ctx, bytes)
    const buffer = stretchVoice(ctx, raw, speed)
    if (raw !== buffer) traceVoice('clip.speed', speed.toFixed(2))
    const samples = buffer.getChannelData?.(0)
    if (!samples) return { buffer, reading, offset: 0, duration: buffer.duration }
    let peak = 0
    for (const sample of samples) peak = Math.max(peak, Math.abs(sample))
    traceVoice('decoded', `${buffer.sampleRate} Hz peak=${peak.toFixed(3)}`)
    if (!(peak > 0.006)) throw new Error('Empty speech buffer')
    // Ignore studio background noise and isolated transients. Cap the initial
    // cut to protect quiet consonants like the s in sān.
    const threshold = reading ? peak * 0.05 : 0.006
    const first = samples.findIndex(sample => Math.abs(sample) >= threshold)
    let last = samples.length - 1
    while (last > first && Math.abs(samples[last]!) < threshold) last--
    const offset = Math.min(0.2 / speed, Math.max(0, first / buffer.sampleRate - 0.04))
    const duration = Math.min(buffer.duration, last / buffer.sampleRate + 0.08) - offset
    traceVoice('trim', `${Math.round(1000 * offset)} ms → ${Math.round(1000 * (duration + offset))} ms`)
    // Some short model outputs peak barely above the button click. Leave
    // headroom for game effects and cap the boost for very quiet samples.
    if (!reading && peak < 0.62) {
      const gain = Math.min(3, 0.62 / peak)
      for (let i = 0; i < samples.length; i++) samples[i] = samples[i]! * gain
      traceVoice('gain', `${gain.toFixed(2)}× peak=${(peak * gain).toFixed(3)}`)
    }
    return { buffer, offset, duration, reading }
  }

  const play = (request: ModelSpeechRequest, { buffer, offset, duration, reading }: Playback): void => {
    if (!valid(request)) { traceVoice('skip.stale'); return }
    const ctx = context()
    if (!ctx || ctx.state === 'closed' || !buffer.duration) {
      fail(request, new Error('Local speech playback unavailable'))
      return
    }
    stopPlayback?.()
    let node: AudioBufferSourceNode
    try { node = ctx.createBufferSource() } catch (error) { fail(request, error); return }
    const rate = playbackRate(request)
    const started = ctx.currentTime
    const seconds = duration / rate
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = (reason = 'cancel'): void => {
      if (stopPlayback !== finish) return
      traceVoice(`play.${reason}`, `${ctx.state} clock=+${Math.round((ctx.currentTime - started) * 1000)} ms`)
      stopPlayback = undefined
      if (current === request) current = undefined
      if (timer !== undefined) clearTimeout(timer)
      node.onended = null
      try { node.stop() } catch { /* Already finished. */ }
      try { node.disconnect() } catch { /* Audio may have been closed. */ }
    }
    const complete = (reason: 'ended' | 'timeout'): void => {
      if (stopPlayback !== finish) return
      // An interrupted graph can render just a few milliseconds before it
      // stalls or reports 'ended'. Never repeat a word that had time to play.
      const elapsed = ctx.currentTime - started
      if (elapsed < Math.min(0.03, seconds / 2) && valid(request)) {
        fail(request, new Error(`Audio clock stalled (${reason}, ${ctx.state}, ${Math.round(elapsed * 1000)} ms)`))
      } else finish(reason)
    }
    stopPlayback = finish
    try {
      node.buffer = buffer
      node.playbackRate.value = rate
      node.connect(ctx.destination)
      node.onended = () => complete('ended')
      node.start(0, offset, duration)
      const label = reading ?? `${request.language} “${request.text.slice(0, 24)}”`
      traceVoice('play.start', `${label} ${ctx.state} ${Math.round(seconds * 1000)} ms`)
      timer = setTimeout(() => complete('timeout'), seconds * 1000 + 500)
    } catch (error) {
      fail(request, error)
    }
  }

  const drain = async (): Promise<void> => {
    if (generating || !pending) return
    const request = pending
    pending = undefined
    if (!valid(request)) return
    generating = true
    try {
      const cacheKey = key(request)
      // A newer tap on the same word can reuse work that's already underway.
      const useful = () => valid(request) || !!(pending && valid(pending) && key(pending) === cacheKey)
      let buffer = cache.get(cacheKey)
      if (!buffer) {
        const wav = await synthesize(request.text, request.language, synthesisRate(request))
        if (!useful()) { traceVoice('skip.replaced'); return }
        buffer = await decode({ bytes: wav })
        if (!useful()) return
      }
      remember(cacheKey, buffer)
      play(request, buffer)
    } catch (error) {
      fail(request, error)
    } finally {
      generating = false
      void drain()
    }
  }

  // A slow model download or a previous inference must never block a short
  // local clip. A failed download or decode can still use the live model.
  const start = async (request: ModelSpeechRequest): Promise<void> => {
    if (getClip) {
      try {
        const clip = await getClip(request.text, request.language, synthesisRate(request))
        if (!valid(request)) return
        if (clip) {
          const audio = await decode(clip)
          if (!valid(request)) return
          remember(key(request), audio)
          play(request, audio)
          return
        }
      } catch (error) {
        if (!valid(request)) return
        traceVoice('clip.error', error)
      }
    }
    if (!valid(request)) return
    traceVoice('synthesize', request.language)
    pending = request
    if (generating) traceVoice('queue.latest')
    void drain()
  }

  return {
    speak: (request: ModelSpeechRequest): void => {
      cancel()
      if (!request.text.trim() || !request.isCurrent()) { traceVoice('skip.empty-or-stale'); return }
      current = request
      const cached = cache.get(key(request))
      if (cached) {
        traceVoice('cache.hit', cached.reading ?? request.language)
        remember(key(request), cached)
        try { play(request, cached) } catch (error) { fail(request, error) }
        return
      }
      // Downloads, decoding and the worker have their own deadlines. A
      // cold model or queued utterance may still be making progress.
      void start(request)
    },
    cancel,
    release: (): void => { cancel(); cache.clear() },
    invalidate: (): void => {
      if (current && !current.isCurrent()) { traceVoice('cancel.scope'); cancel() }
    },
  }
}
