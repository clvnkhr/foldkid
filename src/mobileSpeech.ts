import { Capacitor, registerPlugin } from '@capacitor/core'
import type { SpeechOptions } from './speech'

interface NativeSpeechPlugin {
  speak(options: SpeechOptions & { text: string }): Promise<{ status: 'started' | 'unavailable' | 'cancelled' }>
  cancel(): Promise<void>
}

const nativeSpeech = registerPlugin<NativeSpeechPlugin>('FoldKidSpeech')
export const hasNativeSpeech = (): boolean =>
  Capacitor.getPlatform() === 'ios' && Capacitor.isPluginAvailable('FoldKidSpeech')

export const prefersBundledSpeech = (): boolean => {
  if (Capacitor.getPlatform() === 'ios') return true
  const device = globalThis.navigator
  return !!device && (/iPhone|iPad|iPod/.test(device.userAgent) ||
    (device.platform === 'MacIntel' && device.maxTouchPoints > 1))
}

interface SpeechJob {
  readonly text: string
  readonly options: SpeechOptions
  readonly owner?: symbol
  readonly valid: () => boolean
  readonly unavailable: (stillCurrent: () => boolean) => void
}

let latest: SpeechJob | undefined
let inFlight = false
let timer: ReturnType<typeof setTimeout> | undefined
let lastSubmit = 0

const flush = (): void => {
  if (inFlight || timer !== undefined || !latest) return
  timer = setTimeout(() => {
    timer = undefined
    const job = latest
    if (!job?.valid()) return
    inFlight = true
    lastSubmit = Date.now()
    const finish = (fallback: boolean) => {
      inFlight = false
      if (latest !== job) flush()
      else if (fallback && job.valid()) job.unavailable(() => latest === job && job.valid())
    }
    void nativeSpeech.speak({ ...job.options, text: job.text }).then(
      result => finish(result.status === 'unavailable'), () => finish(true),
    )
  }, Math.max(0, 120 - (Date.now() - lastSubmit)))
}

export const queueNativeSpeech = (job: SpeechJob): void => {
  latest = job
  flush()
}

export const stopNativeSpeech = (owner?: symbol): void => {
  if (!latest || (owner !== undefined && latest.owner !== owner)) return
  latest = undefined
  void nativeSpeech.cancel().catch(() => {})
}
