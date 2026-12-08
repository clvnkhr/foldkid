import { getContext } from '../audio'

/** One mounted garden playback session, sharing the gesture-unlocked audio context. */
export const createPhonemePlayer = (
  context: () => AudioContext | undefined = getContext,
  request: typeof fetch = (...args) => fetch(...args),
) => {
  const lifetime = new AbortController()
  const files = new Map<string, Promise<ArrayBuffer | undefined>>()
  const decoded = new WeakMap<AudioContext, Map<string, Promise<AudioBuffer | undefined>>>()
  let playback = 0
  let release: (() => void) | undefined

  const load = (src: string): Promise<ArrayBuffer | undefined> => {
    const available = files.get(src)
    if (available) return available
    const result = Promise.resolve().then(async () => {
      const response = await request(src, { signal: lifetime.signal })
      if (!response.ok) throw new Error('Phoneme clip unavailable')
      return response.arrayBuffer()
    }).catch(() => {
      files.delete(src)
      return undefined
    })
    files.set(src, result)
    return result
  }

  const decode = (ctx: AudioContext, src: string): Promise<AudioBuffer | undefined> => {
    const cache = decoded.get(ctx) ?? new Map<string, Promise<AudioBuffer | undefined>>()
    decoded.set(ctx, cache)
    const available = cache.get(src)
    if (available) return available
    const result = load(src).then(bytes => {
      if (!bytes || lifetime.signal.aborted) throw new Error('Phoneme clip unavailable')
      return ctx.decodeAudioData(bytes.slice(0))
    }).catch(() => {
      cache.delete(src)
      return undefined
    })
    cache.set(src, result)
    return result
  }

  const stop = (): void => {
    playback += 1
    const previous = release
    release = undefined
    previous?.()
  }

  const playNative = (src: string): void => {
    try {
      const audio = new Audio(src)
      const cleanup = (): void => {
        audio.removeEventListener('ended', cleanup)
        audio.removeEventListener('error', cleanup)
        audio.pause()
        audio.removeAttribute('src')
        if (release === cleanup) release = undefined
      }
      release = cleanup
      audio.addEventListener('ended', cleanup)
      audio.addEventListener('error', cleanup)
      audio.play().catch(cleanup)
    } catch { release?.() }
  }

  const play = (src: string, signal?: AbortSignal): Promise<void> => {
    if (signal?.aborted || lifetime.signal.aborted) return Promise.resolve()
    stop()
    const id = playback
    let ctx: AudioContext | undefined
    try { ctx = context() } catch { /* Native playback is the fallback. */ }
    if (!ctx) {
      playNative(src)
      return Promise.resolve()
    }
    const active = ctx
    return decode(active, src).then(buffer => {
      if (signal?.aborted || lifetime.signal.aborted || playback !== id) return
      if (buffer) {
        try {
          const source = active.createBufferSource()
          const cleanup = (): void => {
            source.onended = null
            try { source.stop() } catch { /* Source has already ended. */ }
            if (release === cleanup) release = undefined
            try { source.disconnect() } catch { /* Source is no longer connected. */ }
          }
          release = cleanup
          source.buffer = buffer
          source.onended = cleanup
          source.connect(active.destination)
          source.start()
          return
        } catch {
          release?.()
        }
      }
      playNative(src)
    })
  }

  return {
    play, stop,
    preload: (urls: readonly string[]) => { for (const src of urls) void load(src) },
    dispose: () => {
      lifetime.abort()
      stop()
      files.clear()
    },
  }
}
