import { beginGameSound, cancelGameSpeech, captureAudioFeedbackValidity, getContext } from '../audio'
import { DEFAULT_SPEECH_PITCH, DEFAULT_SPEECH_RATE, speakNow, type SpeechOptions } from '../speech'
import { stretchVoice } from '../voiceSamples'

interface Pronunciation {
  readonly text: string
  readonly sounds: readonly string[]
  /** Optional whole-word clip under audio/, without the .mp3 extension. */
  readonly recording?: string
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

const phoneme = (phone: string) =>
  (phone === 'aw' || phone === 'voiced-th' ? 'phoneme-garden/' : 'sound-swap/') + phone

const decode = async (path: string, context: AudioContext, signal: AbortSignal) => {
  const cached = clips.get(path)
  if (cached) return cached
  const response = await fetch(`${import.meta.env.BASE_URL}audio/${path}.mp3`, { signal })
  if (!response.ok) throw new Error('Missing sound')
  const buffer = await context.decodeAudioData(await response.arrayBuffer())
  if (!signal.aborted) clips.set(path, buffer)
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
  // Changing trays or modes can invalidate a queued recording without
  // starting another sound. Cancel the scheduled word in that case too.
  const observer = word.recording && typeof MutationObserver !== 'undefined'
    ? new MutationObserver(() => { if (!mounted()) controller.abort() }) : undefined
  observer?.observe(root, { attributes: true, attributeFilter: ['data-phonics-audio'] })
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
    if (listen === 'word' && !word.recording) { say(); return }
    const indices = typeof listen === 'number' ? [listen] : listen === 'word' ? [] : word.sounds.map((_, i) => i)
    const context = muted ? undefined : getContext()
    let buffers: AudioBuffer[] | undefined
    let recording: AudioBuffer | undefined
    const pitch = (speech.pitch ?? DEFAULT_SPEECH_PITCH) / DEFAULT_SPEECH_PITCH
    const speed = (speech.rate ?? DEFAULT_SPEECH_RATE) / DEFAULT_SPEECH_RATE
    if (context) {
      const load = new AbortController()
      const stop = () => load.abort()
      signal.addEventListener('abort', stop, { once: true })
      try {
        const phones = Promise.all(indices.map(i => decode(phoneme(word.sounds[i]!), context, load.signal)))
        // Fail independently. A missing word should still play its phonemes,
        // and a missing phoneme should still leave a clear picture name.
        const whole = typeof listen !== 'number' && word.recording
          ? decode(word.recording, context, load.signal).then(clip => stretchVoice(context, clip, speed / pitch))
          : undefined
        await Promise.race([
          Promise.all([
            phones.then(value => { if (!load.signal.aborted) buffers = value }, () => {}),
            whole?.then(value => { if (!load.signal.aborted) recording = value }, () => {}),
          ]),
          new Promise<undefined>(resolve => {
            load.signal.addEventListener('abort', () => resolve(undefined), { once: true })
            later(1800, stop)
          }),
        ])
      } catch { /* Still show the sounds and read the whole word. */ }
      finally { signal.removeEventListener('abort', stop); stop() }
    }
    if (!valid()) return
    const rate = Math.max(.8, Math.min(1.2, speed))
    const offsets: number[] = []
    let length = 0
    for (let i = 0; i < indices.length; i++) {
      offsets.push(length)
      length += (Math.max(.26, buffers?.[i]?.duration ?? .34) + .075) / rate
    }

    let spoken = false
    await new Promise<void>(resolve => {
      let sound: ReturnType<typeof beginGameSound>
      const sources: AudioBufferSourceNode[] = []
      const finish = () => { sound?.finish(); resolve() }
      signal.addEventListener('abort', finish, { once: true })
      try {
        const duration = length + (recording ? recording.duration / pitch : 0)
        if (buffers || recording) sound = beginGameSound(duration)
        const delay = sound ? Math.max(0, sound.at - sound.context.currentTime) : 0
        sound?.onCleanup(() => {
          for (const source of sources) {
            try { source.stop() } catch { /* Already ended. */ }
            source.disconnect()
          }
          resolve()
        })
        const play = (clip: AudioBuffer, offset: number, playbackRate: number) => {
          if (!sound) return
          const source = sound.context.createBufferSource()
          sources.push(source)
          source.buffer = clip
          source.playbackRate.value = playbackRate
          source.connect(sound.context.destination)
          source.start(sound.at + offset)
        }
        for (const [n, index] of indices.entries()) {
          const offset = offsets[n]!
          later((delay + offset) * 1000, () => { if (valid()) highlight(index) })
          if (buffers) play(buffers[n]!, offset, rate)
        }
        if (sound && recording) {
          play(recording, length, pitch)
          spoken = true
          later((delay + length) * 1000, () => { if (valid()) highlight(-1) })
        }
        later((delay + (spoken ? duration : length)) * 1000, finish)
      } catch { finish() }
    })
    if (!valid() || spoken) return
    if (listen === 'blend' || listen === 'word') {
      highlight(-1)
      say()
      await new Promise<void>(resolve => {
        signal.addEventListener('abort', () => resolve(), { once: true })
        later(480, resolve)
      })
    } else if (!buffers && !muted) say()
  } finally {
    observer?.disconnect()
    for (const timer of timers) clearTimeout(timer)
    if (sessions.get(root) === controller) {
      highlight(-2)
      sessions.delete(root)
    }
  }
}
