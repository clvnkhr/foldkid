import { Effect, Fiber, Stream } from 'effect'
import { describe, expect, it, vi } from 'vitest'
import { Scene } from 'foldkit/test'
import * as Audio from '../audio'
import * as BundledSpeech from '../bundledSpeech'
import * as Main from '../main'
import { ClickedLanding } from '../message'
import { AUDIO_DIAGNOSTIC_VERSION, mountVoiceDiagnostic, view } from './audiotest'

const diagnosticMountNames = [
  'diag',
  'audio-voice-diagnostic',
  'tap-j',
  'tap-k',
  'tap-l',
  'tap-w',
  'tap-n',
  'tap-o',
  'tap-q',
  'tap-m',
  'tap-r',
  'tap-s',
  'tap-t',
  'tap-u',
  'tap-v',
  'tap-x',
  'tap-y',
  'tap-z',
  'tap-p',
  'tap-j2',
  'tap-j3',
  'tap-k2',
  'tap-k3',
] as const

const resolveDiagnosticMounts = diagnosticMountNames.map(name =>
  [{ name }, ClickedLanding()] as const
)

describe('Audio Test page', () => {
  it('renders the diagnostic version and Safari strategy labels', () => {
    expect(AUDIO_DIAGNOSTIC_VERSION).toBe('v4 - speech check')

    Scene.scene(
      { update: Main.update, view: () => view('en') },
      Scene.with(Main.init()[0]),
      Scene.expect(Scene.text(AUDIO_DIAGNOSTIC_VERSION)).toExist(),
      Scene.expect(Scene.text('AudioContext Diagnostic')).toExist(),
      Scene.expect(Scene.role('button', { name: 'System voice' })).toExist(),
      Scene.expect(Scene.role('button', { name: 'Bundled voice' })).toExist(),
      Scene.expect(Scene.role('status')).toHaveAttr('aria-live', 'polite'),
      Scene.expect(Scene.text('FULL: audioSession+WAV+click')).toExist(),
      Scene.expect(Scene.text('Silent WAV first, then Web Audio')).toExist(),
      Scene.expect(Scene.text('HTMLAudioElement (WAV gen)')).toExist(),
      Scene.Mount.resolveAll(...resolveDiagnosticMounts),
      Scene.Command.expectNone(),
    )
  })
})

const voiceDiagnostic = async (kind: 'system' | 'bundled', language = 'en') => {
  const root = document.createElement('div')
  root.setAttribute('data-voice-language', language)
  root.innerHTML = `<button data-voice-test="${kind}"></button><p data-voice-result></p>`
  const button = root.querySelector('button')!
  const status = root.querySelector('p')!
  const listen = vi.spyOn(root, 'addEventListener')
  const fiber = Effect.runFork(Stream.runDrain(mountVoiceDiagnostic(root)))
  await vi.waitFor(() => expect(listen).toHaveBeenCalledWith('click', expect.any(Function)))
  return {
    status,
    click: () => {
      const event = new MouseEvent('click', { bubbles: true })
      Object.defineProperty(event, 'isTrusted', { value: true })
      button.dispatchEvent(event)
    },
    dispose: () => Effect.runPromise(Fiber.interrupt(fiber)),
  }
}

describe('voice diagnostics', () => {
  it('reports direct speech lifecycle and cancels a pending sample on unmount', async () => {
    const speak = vi.fn<(utterance: SpeechSynthesisUtterance) => void>()
    const cancel = vi.fn()
    vi.stubGlobal('speechSynthesis', { speak, cancel })
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
    const diagnostic = await voiceDiagnostic('system')
    try {
      diagnostic.click()
      expect(diagnostic.status.textContent).toBe('Waiting for playback…')
      const first = speak.mock.calls[0]![0]
      expect(first).toMatchObject({ text: 'One', lang: 'en' })
      first.onstart?.(new Event('start') as SpeechSynthesisEvent)
      expect(diagnostic.status.textContent).toBe('Playback started')
      first.onend?.(new Event('end') as SpeechSynthesisEvent)
      expect(diagnostic.status.textContent).toBe('Playback finished')
      diagnostic.click()
    } finally {
      await diagnostic.dispose()
      vi.unstubAllGlobals()
    }
    expect(cancel).toHaveBeenCalledOnce()
    expect(speak.mock.calls[1]?.[0].onend).toBeNull()
  })

  it('plays the localized Counter sample and stops playback when leaving', async () => {
    const context = Object.create(null) as AudioContext
    const getContext = vi.spyOn(Audio, 'getContext').mockReturnValue(context)
    const stop = vi.fn()
    const play = vi.spyOn(BundledSpeech, 'playBundledSpeech').mockResolvedValue(stop)
    const diagnostic = await voiceDiagnostic('bundled', 'fr')
    try {
      diagnostic.click()
      expect(getContext).toHaveBeenCalledOnce()
      expect(play).toHaveBeenCalledWith(
        context, 'un', { lang: 'fr', rate: .85, pitch: 1.1 }, expect.objectContaining({ valid: expect.any(Function) }),
      )
      await vi.waitFor(() => expect(diagnostic.status.textContent).toBe('Lecture démarrée'))
    } finally {
      await diagnostic.dispose()
      vi.restoreAllMocks()
    }
    expect(stop).toHaveBeenCalledOnce()
    expect(play.mock.calls[0]![3].valid()).toBe(false)
  })

  it('reports a missing bundled clip as failed', async () => {
    vi.spyOn(Audio, 'getContext').mockReturnValue(Object.create(null) as AudioContext)
    vi.spyOn(BundledSpeech, 'playBundledSpeech').mockResolvedValue(undefined)
    const diagnostic = await voiceDiagnostic('bundled')
    try {
      diagnostic.click()
      await vi.waitFor(() => expect(diagnostic.status.textContent).toBe('Playback failed'))
    } finally {
      await diagnostic.dispose()
      vi.restoreAllMocks()
    }
  })
})
