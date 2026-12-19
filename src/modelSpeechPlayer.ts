export type ModelSpeechLanguage = 'en' | 'zh'

export interface ModelSpeechRequest {
  readonly text: string
  readonly language: ModelSpeechLanguage
  readonly rate: number
  readonly pitch: number
  readonly isCurrent: () => boolean
}

interface Dependencies {
  readonly synthesize: (text: string, language: ModelSpeechLanguage, rate: number) => Promise<ArrayBuffer>
  readonly context: () => AudioContext | undefined
  readonly onError?: (error: unknown) => void
}

const bounded = (value: number, fallback: number, min: number, max: number): number =>
  Number.isFinite(value) ? Math.max(min, Math.min(max, value)) : fallback

/** One in-flight inference and one latest request keep rapid taps responsive. */
export const createModelSpeechPlayer = ({ synthesize, context, onError }: Dependencies) => {
  let current: ModelSpeechRequest | undefined
  let pending: ModelSpeechRequest | undefined
  let generating = false
  let stopPlayback: (() => void) | undefined
  const cache = new Map<string, AudioBuffer>()

  const playbackRate = (request: ModelSpeechRequest): number => bounded(request.pitch, 1, 0.5, 2)
  // Compensate for the tempo change from Web Audio's pitch adjustment.
  const synthesisRate = (request: ModelSpeechRequest): number =>
    bounded(request.rate / playbackRate(request), 1, 0.5, 2)
  const key = (request: ModelSpeechRequest): string =>
    JSON.stringify([request.language, request.text, synthesisRate(request)])
  const valid = (request: ModelSpeechRequest): boolean => current === request && request.isCurrent()

  const remember = (cacheKey: string, buffer: AudioBuffer): void => {
    if (buffer.duration > 4) return
    cache.delete(cacheKey)
    cache.set(cacheKey, buffer)
    while (cache.size > 24) cache.delete(cache.keys().next().value!)
  }

  const play = (request: ModelSpeechRequest, buffer: AudioBuffer): void => {
    if (!valid(request)) return
    const ctx = context()
    if (!ctx || ctx.state === 'closed' || !buffer.duration) return
    stopPlayback?.()
    const node = ctx.createBufferSource()
    const rate = playbackRate(request)
    let timer: ReturnType<typeof setTimeout> | undefined
    const finish = (): void => {
      if (stopPlayback !== finish) return
      stopPlayback = undefined
      if (timer !== undefined) clearTimeout(timer)
      node.onended = null
      try { node.stop() } catch { /* Already finished. */ }
      try { node.disconnect() } catch { /* Audio may have been closed. */ }
    }
    stopPlayback = finish
    try {
      node.buffer = buffer
      node.playbackRate.value = rate
      node.connect(ctx.destination)
      node.onended = finish
      node.start()
      timer = setTimeout(finish, buffer.duration / rate * 1000 + 500)
    } catch {
      finish()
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
      let buffer = cache.get(cacheKey)
      if (!buffer) {
        const wav = await synthesize(request.text, request.language, synthesisRate(request))
        // If a newer input asked for the same phrase, decoding it is still useful.
        if (!valid(request) && !(pending && valid(pending) && key(pending) === cacheKey)) return
        const ctx = context()
        if (!ctx || ctx.state === 'closed') return
        buffer = await ctx.decodeAudioData(wav)
      }
      remember(cacheKey, buffer)
      play(request, buffer)
    } catch (error) {
      if (valid(request)) onError?.(error)
    } finally {
      generating = false
      void drain()
    }
  }

  const cancel = (): void => {
    current = pending = undefined
    stopPlayback?.()
  }

  return {
    speak: (request: ModelSpeechRequest): void => {
      cancel()
      if (!request.text.trim() || !request.isCurrent()) return
      current = request
      const cached = cache.get(key(request))
      if (cached) {
        remember(key(request), cached)
        try { play(request, cached) } catch (error) { onError?.(error) }
        return
      }
      pending = request
      void drain()
    },
    cancel,
    invalidate: (): void => {
      if (current && !current.isCurrent()) cancel()
    },
  }
}
