import { Effect, Stream } from 'effect'

// The optional panel owns the local trace across games. Disabling it detaches
// the listeners and discards the history. Only the preference is saved.
let publish: ((event: string, value?: unknown) => void) | undefined
export const traceVoice = (event: string, value?: unknown): void => {
  if (import.meta.env.MODE === 'voice-model') publish?.(event, value)
}

export const attachVoiceDiagnostics = (root: Element): (() => void) => {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const history = root.querySelector<HTMLElement>('.voice-log-history')
  const latest = root.querySelector<HTMLElement>('.voice-log-latest')
  const problem = root.querySelector<HTMLElement>('.voice-log-problem')
  if (!win || !history || !latest) return () => {}
  const details = history.closest('details')
  const rows: string[] = []
  let lastProblem = ''
  let frame: number | undefined
  const render = (): void => {
    frame = undefined
    latest.textContent = rows.slice(0, 4).reverse().join('\n')
    history.textContent = rows.join('\n')
    if (problem && problem.textContent !== lastProblem) {
      problem.textContent = lastProblem
      problem.parentElement?.toggleAttribute('data-voice-problem', !!lastProblem)
    }
  }
  const record = (event: string, value?: unknown): void => {
    const detail = value === undefined ? '' : ' ' + String(value).replace(/\s+/g, ' ').slice(0, 300)
    rows.unshift(`${(performance.now() / 1000).toFixed(2)}  ${event}${detail}`)
    // Keep the last failure in reach even after a fallback plays or a burst
    // of taps has pushed the startup messages out of the rolling history.
    if (/\.error\b|\.timeout$|^worker\.stop$|^unsupported\.lang$|^skip\.play$/.test(event)) lastProblem = rows[0]!
    if (rows.length > 160) rows.pop()
    if (frame === undefined) frame = win.requestAnimationFrame(render)
  }
  const visibility = () => record('visibility', doc.visibilityState)
  const network = () => record('online', win.navigator.onLine)
  const showLatest = () => {
    if (details?.open) history.scrollTop = 0
  }
  publish = record
  details?.addEventListener('toggle', showLatest)
  doc.addEventListener('visibilitychange', visibility)
  win.addEventListener('online', network)
  win.addEventListener('offline', network)
  record('browser', win.navigator.userAgent)
  record('voice-model', `secure=${win.isSecureContext} worker=${typeof Worker !== 'undefined'} wasm=${typeof WebAssembly !== 'undefined'}`)
  try { record('offline.cache', win.navigator.serviceWorker?.controller ? 'active' : 'inactive') }
  catch (error) { record('offline.cache.error', error) }
  network()
  visibility()
  return () => {
    details?.removeEventListener('toggle', showLatest)
    doc.removeEventListener('visibilitychange', visibility)
    win.removeEventListener('online', network)
    win.removeEventListener('offline', network)
    if (frame !== undefined) win.cancelAnimationFrame(frame)
    if (publish === record) publish = undefined
  }
}

export const mountVoiceDiagnostics = (root: Element): Stream.Stream<never> => Stream.callback(() =>
  Effect.acquireRelease(Effect.sync(() => attachVoiceDiagnostics(root)), cleanup => Effect.sync(cleanup))
    .pipe(Effect.andThen(Effect.never)))
