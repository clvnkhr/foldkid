import { Effect, Queue, Stream } from 'effect'
import { warmAudio } from '../audio'
import { stopPhonicsAudio } from './phonicsAudio'
import { wheelAt } from './soundSwapDomain'

type Point = { clientX: number; clientY: number }
type Pull = {
  id: string; lane: HTMLElement; button: HTMLButtonElement; start: Point; time: number
  wheel: string[]; step: number; revision: number; dragged: boolean; capture?: number
}

// One face is 36% of the drum height. Keep the tap threshold in sync with
// multitouchClickStream, which owns native taps on the three fixed hit areas.
const faceHeight = .36
const tapSlop = 12
const displacement = (p: Pull, point: Point) => {
  const turns = (p.start.clientY - point.clientY) / p.step
  // With just one alternative a long swipe should still find it, even
  // when the finger travels twice the height of a face on a small phone.
  return p.wheel.length === 2 ? Math.max(-1, Math.min(1, turns)) : turns
}
const paint = (lane: HTMLElement, turns: number, count: number) =>
  lane.style.setProperty('--roll', String((turns % count + count) % count))
const reset = (lane: HTMLElement) => {
  lane.removeAttribute('data-pulled')
  lane.style.removeProperty('--roll')
}

export const mountReels = <Msg>(swap: (revision: number, slot: number, text: string) => Msg) =>
  (element: Element): Stream.Stream<Msg> => Stream.callback(queue => Effect.gen(function* () {
    yield* Effect.acquireRelease(Effect.sync(() => {
      const root = element as HTMLElement
      const doc = root.ownerDocument
      const win = doc.defaultView
      const listeners = new AbortController()
      const options = { capture: true, signal: listeners.signal }
      const suppressed = new WeakMap<Element, number>()
      let pull: Pull | undefined
      let pending: { lane: HTMLElement; text: string; offset: number } | undefined
      let stopSnap: (() => void) | undefined
      const revision = () => Number(root.dataset.swapRevision)
      const wheelOf = (lane: HTMLElement) => lane.dataset.wheel?.split(' ') ?? []
      const find = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLButtonElement>('button[data-step]') : null

      // This small rebound is entirely cosmetic. The model commits the word
      // on release even when frames are suspended or motion is disabled.
      const snap = (lane: HTMLElement, offset: number) => {
        stopSnap?.()
        reset(lane)
        if (!win?.requestAnimationFrame || !offset || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
        const count = wheelOf(lane).length
        const start = win.performance.now()
        let frame: number
        const stop = () => {
          win.cancelAnimationFrame(frame)
          reset(lane)
          stopSnap = undefined
        }
        const draw = (now: number) => {
          const t = Math.max(0, (now - start) / 220)
          if (t >= 1 || !lane.isConnected) { stop(); return }
          paint(lane, offset * (1 - t) ** 2 * (1 - 2.6 * t), count)
          frame = win.requestAnimationFrame(draw)
        }
        stopSnap = stop
        draw(start)
      }
      const start = (id: string, target: EventTarget | null, point: Point, time: number) => {
        const button = find(target)
        const lane = button?.closest<HTMLElement>('[data-swap-cell]')
        if (!button || button.disabled || !lane || !root.contains(lane) || root.getAttribute('aria-busy') === 'true') return
        if (pull) {
          // WebKit may send both streams. Prefer native touches, but support
          // pointer-only browsers and keep unrelated fingers off the wheel.
          if (id.startsWith('t') && pull.id.startsWith('p') && pull.button === button &&
              Math.abs(time - pull.time) <= 40 && Math.hypot(point.clientX - pull.start.clientX, point.clientY - pull.start.clientY) <= 1) {
            pull.id = id
          }
          return
        }
        suppressed.delete(button)
        const wheel = wheelOf(lane)
        const step = lane.getBoundingClientRect().height * faceHeight
        if (wheel.length < 2 || !(step > 0)) return
        stopSnap?.()
        pull = { id, lane, button, start: point, time, step, wheel, revision: revision(), dragged: false }
      }
      const valid = (p: Pull) => root.isConnected && root.contains(p.lane) && p.revision === revision() &&
        root.getAttribute('aria-busy') !== 'true' && !p.button.disabled && !doc.hidden
      const move = (id: string, point: Point) => {
        const p = pull
        if (!p || p.id !== id || !valid(p)) return false
        if (!p.dragged) {
          if (Math.hypot(p.start.clientX - point.clientX, p.start.clientY - point.clientY) <= tapSlop) return false
          p.dragged = true
          p.lane.setAttribute('data-pulled', '')
          if (id.startsWith('p')) {
            try {
              p.button.setPointerCapture(Number(id.slice(1)))
              p.capture = Number(id.slice(1))
            } catch { /* Document listeners also handle uncaptured releases. */ }
          }
        }
        paint(p.lane, displacement(p, point), p.wheel.length)
        return true
      }
      const finish = (id: string, point?: Point) => {
        const p = pull
        if (!p || p.id !== id) return false
        if (point) move(id, point)
        pull = undefined
        if (p.capture !== undefined) {
          try { p.button.releasePointerCapture(p.capture) } catch { /* Already released. */ }
        }
        reset(p.lane)
        if (point && !p.dragged && valid(p)) return false
        suppressed.set(p.button, Date.now() + 900)
        if (!point || !valid(p)) return true
        const turns = displacement(p, point)
        const nearest = Math.sign(turns) * Math.round(Math.abs(turns))
        const text = wheelAt(p.wheel, nearest)
        if (text === p.wheel[0]) {
          snap(p.lane, turns - nearest)
          return true
        }
        pending = { lane: p.lane, text, offset: turns - nearest }
        warmAudio()
        Queue.offerUnsafe(queue, swap(p.revision, Number(p.lane.dataset.swapCell), text))
        return true
      }
      const clear = () => {
        if (pull) finish(pull.id)
        stopSnap?.()
        pending = undefined
      }
      // The canonical ring is re-centered on the new word by the view. Pick
      // up the last fraction of a step after that patch, on this lane alone.
      const observer = new MutationObserver(records => {
        const landing = pending
        clear()
        const from = records.find(r => r.attributeName === 'data-current')?.oldValue
        if (!from || from === root.dataset.current) return
        const lane = root.querySelector<HTMLElement>(`[data-swap-cell="${root.dataset.moved}"]`)
        if (!lane) return
        const wheel = wheelOf(lane)
        // Undo has no preceding gesture, so roll back toward the prior word.
        const offset = landing?.lane === lane && landing.text === root.dataset.current
          ? landing.offset : wheel[1] === from ? 1 : -1
        // A hint can bring a distant letter next to the center temporarily.
        // Don't roll through a different letter when restoring the normal order.
        const adjacent = wheelAt(wheel, Math.sign(offset)) === from
        snap(lane, Math.abs(offset) === 1 && !adjacent ? offset * .4 : offset)
      })
      observer.observe(root, { attributeOldValue: true, attributeFilter: ['data-swap-revision', 'data-current'] })
      root.addEventListener('pointerdown', e => {
        if (e.button === 0) start('p' + e.pointerId, e.target, e, e.timeStamp)
      }, options)
      doc.addEventListener('pointermove', e => {
        if (move('p' + e.pointerId, e) && e.cancelable) e.preventDefault()
      }, options)
      doc.addEventListener('pointerup', e => {
        if (finish('p' + e.pointerId, e) && e.cancelable) e.preventDefault()
      }, options)
      doc.addEventListener('pointercancel', e => finish('p' + e.pointerId), options)
      const touch = (event: TouchEvent, action: (id: string, point: Touch) => boolean | void) => {
        for (const point of Array.from(event.changedTouches)) {
          if (action('t' + point.identifier, point) && event.cancelable) event.preventDefault()
        }
      }
      root.addEventListener('touchstart', e => touch(e, (id, t) => start(id, t.target, t, e.timeStamp)), options)
      doc.addEventListener('touchmove', e => touch(e, move), { ...options, passive: false })
      doc.addEventListener('touchend', e => touch(e, finish), { ...options, passive: false })
      doc.addEventListener('touchcancel', e => touch(e, id => finish(id)), options)
      root.addEventListener('click', event => {
        const button = find(event.target)
        const lane = button?.closest<HTMLElement>('[data-swap-cell]')
        if (!button || !lane) return
        if ((event.detail || ('pointerType' in event && event.pointerType)) &&
            (pull?.dragged || Date.now() <= (suppressed.get(button) ?? 0))) {
          event.preventDefault()
          event.stopImmediatePropagation()
          return
        }
        const step = Number(button.dataset.step)
        if (step) pending = { lane, text: wheelAt(wheelOf(lane), step), offset: -step }
      }, options)
      root.addEventListener('keydown', event => {
        const step = event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0
        if (!step || event.altKey || event.ctrlKey || event.metaKey || pull) return
        const lane = find(event.target)?.closest('[data-swap-cell]')
        const button = lane?.querySelector<HTMLButtonElement>(`[data-step="${step}"]`)
        if (button && !button.disabled) {
          event.preventDefault()
          button.click()
        }
      }, options)
      win?.addEventListener('blur', clear, { signal: listeners.signal })
      doc.addEventListener('visibilitychange', () => { if (doc.hidden) clear() }, options)
      return () => { listeners.abort(); observer.disconnect(); clear(); stopPhonicsAudio(root) }
    }), cleanup => Effect.sync(cleanup))
    return yield* Effect.never
  }))
