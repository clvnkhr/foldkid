import { afterEach, describe, expect, it, vi } from 'vitest'
import { attachVoiceDiagnostics, traceVoice } from './voiceDiagnostics'

afterEach(() => {
  vi.unstubAllEnvs()
  vi.useRealTimers()
  document.body.replaceChildren()
})

describe('voice diagnostics', () => {
  it('displays local errors and status, bounds history and disposes pending writes and listeners', () => {
    vi.stubEnv('MODE', 'voice-model')
    vi.useFakeTimers()
    const root = document.createElement('div')
    root.innerHTML = '<pre class="voice-log-latest"></pre><pre class="voice-log-history"></pre>'
    document.body.appendChild(root)
    const detach = attachVoiceDiagnostics(root)
    try {
      for (let i = 0; i < 180; i++) traceVoice('check', i)
      window.dispatchEvent(new Event('offline'))
      traceVoice('worker.error', new Error('missing <data>'))
      vi.advanceTimersToNextFrame()
      const latest = root.firstElementChild!
      const history = root.lastElementChild!
      expect(history.textContent!.split('\n')).toHaveLength(160)
      expect(latest.textContent!.split('\n')).toHaveLength(4)
      expect(latest.textContent).toContain('online')
      expect(latest.textContent).toContain('worker.error Error: missing <data>')
      expect(latest.childElementCount).toBe(0)
      const before = history.textContent
      traceVoice('pending')
      detach()
      window.dispatchEvent(new Event('online'))
      traceVoice('new')
      vi.advanceTimersToNextFrame()
      expect(history.textContent).toBe(before)
    } finally { detach() }
  })

  it('pins the last failure across fast taps and distinguishes timeouts from normal cancellations', () => {
    vi.stubEnv('MODE', 'voice-model')
    vi.useFakeTimers()
    const root = document.createElement('div')
    root.innerHTML = '<details><div class="voice-log-problem"></div><pre class="voice-log-history"></pre></details><pre class="voice-log-latest"></pre>'
    const detach = attachVoiceDiagnostics(root)
    try {
      traceVoice('worker.error #1', 'load failed')
      for (let i = 0; i < 180; i++) traceVoice('play.cancel', i)
      vi.advanceTimersToNextFrame()
      expect(root.querySelector('details')!.hasAttribute('data-voice-problem')).toBe(true)
      expect(root.querySelector('.voice-log-problem')!.textContent).toContain('worker.error #1 load failed')
      const history = root.querySelector<HTMLElement>('.voice-log-history')!
      expect(history.textContent).not.toContain('load failed')
      history.scrollTop = 90
      const details = root.querySelector('details')!
      details.open = true
      details.dispatchEvent(new Event('toggle'))
      expect(history.scrollTop).toBe(0)
      traceVoice('play.timeout', 'suspended')
      vi.advanceTimersToNextFrame()
      expect(root.querySelector('.voice-log-problem')!.textContent).toContain('play.timeout suspended')
    } finally { detach() }
  })
})
