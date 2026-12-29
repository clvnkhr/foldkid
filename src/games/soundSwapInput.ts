import { Effect, Queue, Stream } from 'effect'
import { warmAudio } from '../audio'
import { stopPhonicsAudio } from './phonicsAudio'

type Point = { clientX: number; clientY: number }
type Pull = { chip: HTMLElement; slot: number; start: Point; revision: number; dragged: boolean }

// Native buttons handle taps and keyboard activation. Only a drag from the
// replacement tray can be dropped, and only onto the selected sound.
export const mountReels = <Msg>(swap: (revision: number, slot: number, text: string) => Msg) =>
  (element: Element): Stream.Stream<Msg> => Stream.callback(queue => Effect.gen(function* () {
    yield* Effect.acquireRelease(Effect.sync(() => {
      const root = element as HTMLElement
      const doc = root.ownerDocument
      const nativeTouch = 'TouchEvent' in (doc.defaultView ?? {})
      const listeners = new AbortController()
      const options = { capture: true, signal: listeners.signal }
      const pulls = new Map<string, Pull>()
      const suppressed = new WeakMap<Element, number>()
      const find = (target: EventTarget | null) => target instanceof Element ? target.closest<HTMLElement>('[data-choice]') : null
      const start = (id: string, target: EventTarget | null, point: Point) => {
        const chip = find(target)
        if (!chip || !root.contains(chip) || Array.from(pulls.values()).some(p => p.chip === chip)) return
        suppressed.delete(chip)
        pulls.set(id, { chip, slot: Number(root.dataset.selected), start: point, revision: Number(root.dataset.swapRevision), dragged: false })
      }
      const move = (id: string, point: Point) => {
        const pull = pulls.get(id)
        if (!pull || pull.revision !== Number(root.dataset.swapRevision)) return false
        const dx = point.clientX - pull.start.clientX
        const dy = point.clientY - pull.start.clientY
        if (!pull.dragged && Math.hypot(dx, dy) <= 12) return false
        pull.dragged = true
        pull.chip.setAttribute('data-pulled', '')
        pull.chip.style.transform = `translate(${dx}px,${dy}px) scale(1.1)`
        return true
      }
      const finish = (id: string, point?: Point) => {
        const pull = pulls.get(id)
        if (!pull) return false
        if (point) move(id, point)
        pulls.delete(id)
        const { chip, revision, slot } = pull
        chip.removeAttribute('data-pulled')
        chip.style.removeProperty('transform')
        if (!pull.dragged && point) return false
        suppressed.set(chip, Date.now() + 450)
        if (point && root.isConnected && root.contains(chip) && revision === Number(root.dataset.swapRevision)) {
          const rect = root.querySelector(`[data-swap-cell="${slot}"]`)?.getBoundingClientRect()
          if (rect?.width && rect.height && point.clientX >= rect.left - 8 && point.clientX <= rect.right + 8 &&
              point.clientY >= rect.top - 8 && point.clientY <= rect.bottom + 8) {
            warmAudio()
            Queue.offerUnsafe(queue, swap(revision, slot, chip.dataset.choice!))
          }
        }
        return true
      }
      root.addEventListener('pointerdown', e => {
        if (e.button === 0 && (!nativeTouch || e.pointerType !== 'touch')) start('p' + e.pointerId, e.target, e)
      }, options)
      doc.addEventListener('pointermove', e => {
        if (move('p' + e.pointerId, e) && e.cancelable) e.preventDefault()
      }, options)
      doc.addEventListener('pointerup', e => {
        if (finish('p' + e.pointerId, e) && e.cancelable) e.preventDefault()
      }, options)
      doc.addEventListener('pointercancel', e => finish('p' + e.pointerId), options)
      if (nativeTouch) {
        const touch = (event: TouchEvent, action: (id: string, point: Touch) => boolean | void) => {
          for (const point of Array.from(event.changedTouches)) {
            if (action('t' + point.identifier, point) && event.cancelable) event.preventDefault()
          }
        }
        root.addEventListener('touchstart', e => touch(e, (id, t) => start(id, t.target, t)), options)
        doc.addEventListener('touchmove', e => touch(e, move), { ...options, passive: false })
        doc.addEventListener('touchend', e => touch(e, finish), { ...options, passive: false })
        doc.addEventListener('touchcancel', e => touch(e, id => finish(id)), options)
      }
      root.addEventListener('click', event => {
        const chip = find(event.target)
        if (chip && (event.detail || ('pointerType' in event && event.pointerType)) && Date.now() <= (suppressed.get(chip) ?? 0)) {
          event.preventDefault()
          event.stopImmediatePropagation()
        }
      }, options)
      const clear = () => { for (const id of pulls.keys()) finish(id) }
      // Capture would also catch a focused reel blurring when a child grabs a chip.
      doc.defaultView?.addEventListener('blur', clear, { signal: listeners.signal })
      return () => { listeners.abort(); clear(); stopPhonicsAudio(root) }
    }), cleanup => Effect.sync(cleanup))
    return yield* Effect.never
  }))
