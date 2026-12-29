import { beginGameSound, cancelGameSpeech, captureAudioFeedbackValidity, getContext } from '../audio'
import { speakNow, type SpeechOptions } from '../speech'

interface Pronunciation {
  readonly text: string
  readonly sounds: readonly string[]
}

export type Listen = 'word' | 'blend' | number
const clips = new Map<string, AudioBuffer>()
const sessions = new WeakMap<Element, AbortController>()

export const stopPhonicsAudio = (root: Element) => {
  const session = sessions.get(root)
  if (!session) return
  session.abort()
  for (const cell of root.querySelectorAll('[data-swap-cell][data-sounding]')) cell.removeAttribute('data-sounding')
  sessions.delete(root)
}

const decode = async (phone: string, context: AudioContext, signal: AbortSignal) => {
  const cached = clips.get(phone)
  if (cached) return cached
  const directory = phone === 'aw' || phone === 'voiced-th' ? 'phoneme-garden' : 'sound-swap'
  const response = await fetch(`${import.meta.env.BASE_URL}audio/${directory}/${phone}.mp3`, { signal })
  if (!response.ok) throw new Error('Missing sound')
  const buffer = await context.decodeAudioData(await response.arrayBuffer())
  if (!signal.aborted) clips.set(phone, buffer)
  return buffer
}

// Schedule the pieces on the shared audio clock so network and repaint
// timings cannot change their order or the gaps between them.
export const soundOut = async (
  root: HTMLElement, token: number, word: Pronunciation, listen: Listen, muted: boolean, speech: SpeechOptions,
): Promise<void> => {
  const current = captureAudioFeedbackValidity()
  const mounted = () => root.isConnected && root.dataset.phonicsAudio === String(token)
  if (!mounted() || (!muted && !current())) return
  stopPhonicsAudio(root)
  const controller = new AbortController()
  sessions.set(root, controller)
  const { signal } = controller
  const valid = () => !signal.aborted && mounted() && (muted || current())
  const timers = new Set<ReturnType<typeof setTimeout>>()
  const later = (ms: number, f: () => void) => {
    const timer = setTimeout(() => { timers.delete(timer); f() }, ms)
    timers.add(timer)
  }
  const cells = Array.from(root.querySelectorAll<HTMLElement>('[data-swap-cell]'))
  const highlight = (index: number) => {
    for (const [i, cell] of cells.entries()) cell.toggleAttribute('data-sounding', index === i || index === -1)
  }
  const say = () => {
    if (word.text && !muted && valid()) speakNow(word.text, { ...speech, lang: 'en-US' })
  }
  try {
    if (!muted) cancelGameSpeech()
    if (listen === 'word') { say(); return }
    const indices = typeof listen === 'number' ? [listen] : word.sounds.map((_, i) => i)
    const context = muted ? undefined : getContext()
    let buffers: AudioBuffer[] | undefined
    if (context) {
      const load = new AbortController()
      const stop = () => load.abort()
      signal.addEventListener('abort', stop, { once: true })
      try {
        buffers = await Promise.race([
          Promise.all(indices.map(i => decode(word.sounds[i]!, context, load.signal))),
          new Promise<undefined>(resolve => {
            load.signal.addEventListener('abort', () => resolve(undefined), { once: true })
            later(1800, stop)
          }),
        ])
      } catch { /* Still show the sounds and read the whole word. */ }
      finally { signal.removeEventListener('abort', stop); stop() }
    }
    if (!valid()) return
    const rate = Math.max(.8, Math.min(1.2, (speech.rate ?? .85) / .85))
    const offsets: number[] = []
    let length = 0
    for (let i = 0; i < indices.length; i++) {
      offsets.push(length)
      length += (Math.max(.26, buffers?.[i]?.duration ?? .34) + .075) / rate
    }

    await new Promise<void>(resolve => {
      let sound: ReturnType<typeof beginGameSound>
      const sources: AudioBufferSourceNode[] = []
      const finish = () => { sound?.finish(); resolve() }
      signal.addEventListener('abort', finish, { once: true })
      try {
        if (buffers) sound = beginGameSound(length)
        const delay = sound ? Math.max(0, sound.at - sound.context.currentTime) : 0
        sound?.onCleanup(() => {
          for (const source of sources) {
            try { source.stop() } catch { /* Already ended. */ }
            source.disconnect()
          }
          resolve()
        })
        for (const [n, index] of indices.entries()) {
          const offset = offsets[n]!
          later((delay + offset) * 1000, () => { if (valid()) highlight(index) })
          if (!sound || !buffers) continue
          const source = sound.context.createBufferSource()
          sources.push(source)
          source.buffer = buffers[n]!
          source.playbackRate.value = rate
          source.connect(sound.context.destination)
          source.start(sound.at + offset)
        }
        later((delay + length) * 1000, finish)
      } catch { finish() }
    })
    if (!valid()) return
    if (listen === 'blend') {
      highlight(-1)
      say()
      await new Promise<void>(resolve => {
        signal.addEventListener('abort', () => resolve(), { once: true })
        later(480, resolve)
      })
    } else if (!buffers && !muted) say()
  } finally {
    for (const timer of timers) clearTimeout(timer)
    if (sessions.get(root) === controller) {
      highlight(-2)
      sessions.delete(root)
    }
  }
}
