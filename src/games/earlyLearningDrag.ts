import { Effect, Queue, Stream } from 'effect'
import { warmAudio } from '../audio'

interface Drag {
  readonly source: HTMLElement
  readonly x: number
  readonly y: number
  moving: boolean
  target?: HTMLElement
}

/** Animate the object held by each pointer. Only a completed drop enters the game model. */
export const learningDrag = <Message>(drop: (id: string, step: number) => Message) => (element: Element): Stream.Stream<Message> =>
  Stream.callback(queue => Effect.gen(function* () {
    yield* Effect.acquireRelease(Effect.sync(() => {
      const stage = element as HTMLElement
      const doc = stage.ownerDocument
      const listeners = new AbortController()
      const active = new Map<string, Drag>()
      const suppressed = new WeakMap<HTMLElement, number>()
      const available = (): boolean => stage.isConnected && stage.dataset.earlyPlaying === 'true'
      const nearest = (target: EventTarget | null, selector: string): HTMLElement | undefined => {
        const node = target instanceof Element ? target.closest<HTMLElement>(selector) : null
        return node && stage.contains(node) && !node.matches(':disabled') ? node : undefined
      }
      const targetAt = (x: number, y: number): HTMLElement | undefined =>
        nearest(doc.elementFromPoint?.(x, y) ?? null, '[data-early-drop], [data-early-drop-pair]')
      const highlight = (drag: Drag, target?: HTMLElement): void => {
        const previous = drag.target
        if (previous === target) return
        drag.target = target
        if (previous && ![...active.values()].some(other => other.target === previous)) previous.removeAttribute('data-early-hover')
        target?.setAttribute('data-early-hover', '')
      }
      const start = (id: string, target: EventTarget | null, x: number, y: number): void => {
        const source = nearest(target, '[data-early-drag]')
        if (!available() || !source || active.has(id) || [...active.values()].some(drag => drag.source === source)) return
        suppressed.delete(source)
        active.set(id, { source, x, y, moving: false })
      }
      const move = (id: string, x: number, y: number): boolean => {
        const drag = active.get(id)
        if (!drag || !available() || !stage.contains(drag.source)) return false
        const dx = x - drag.x
        const dy = y - drag.y
        if (!drag.moving && Math.hypot(dx, dy) < 8) return false
        drag.moving = true
        drag.source.setAttribute('data-early-moving', '')
        drag.source.style.setProperty('--early-drag-x', `${dx}px`)
        drag.source.style.setProperty('--early-drag-y', `${dy}px`)
        highlight(drag, targetAt(x, y))
        return true
      }
      const finish = (id: string, x: number, y: number, cancel: boolean): boolean => {
        const drag = active.get(id)
        if (!drag) return false
        if (!cancel) move(id, x, y)
        const target = drag.target
        active.delete(id)
        highlight(drag)
        drag.source.removeAttribute('data-early-moving')
        drag.source.style.removeProperty('--early-drag-x')
        drag.source.style.removeProperty('--early-drag-y')
        if (!drag.moving) return false
        suppressed.set(drag.source, Date.now())
        if (!cancel && available() && stage.contains(drag.source) && target?.isConnected) {
          const source = drag.source.dataset.earlyDrag
          const part = target.dataset.earlyDropPair
          const choice = part && source ? `${source}:${part}` : target.dataset.earlyDrop || source
          if (choice) {
            warmAudio()
            Queue.offerUnsafe(queue, drop(choice, Number(stage.dataset.earlyStep)))
          }
        }
        return true
      }
      const eachTouch = (event: TouchEvent, handle: (touch: Touch) => boolean | void): void => {
        let dragged = false
        for (const touch of Array.from(event.changedTouches)) dragged = Boolean(handle(touch)) || dragged
        if (dragged && event.cancelable) event.preventDefault()
      }
      // Native touches also arrive when WebKit interrupts its pointer stream.
      const nativeTouch = 'TouchEvent' in (doc.defaultView ?? {})
      const pointerId = (event: PointerEvent): string => `pointer:${event.pointerId}`
      const touchId = (touch: Touch): string => `touch:${touch.identifier}`
      const options = { capture: true, signal: listeners.signal }
      stage.addEventListener('pointerdown', event => {
        if (event.button === 0 && (!nativeTouch || event.pointerType !== 'touch')) {
          start(pointerId(event), event.target, event.clientX, event.clientY)
        }
      }, options)
      doc.addEventListener('pointermove', event => {
        if (move(pointerId(event), event.clientX, event.clientY) && event.cancelable) event.preventDefault()
      }, options)
      doc.addEventListener('pointerup', event => {
        if (finish(pointerId(event), event.clientX, event.clientY, false) && event.cancelable) event.preventDefault()
      }, options)
      doc.addEventListener('pointercancel', event => { finish(pointerId(event), 0, 0, true) }, options)
      if (nativeTouch) {
        stage.addEventListener('touchstart', event => eachTouch(event, touch => start(touchId(touch), touch.target, touch.clientX, touch.clientY)), options)
        doc.addEventListener('touchmove', event => eachTouch(event, touch => move(touchId(touch), touch.clientX, touch.clientY)), { ...options, passive: false })
        doc.addEventListener('touchend', event => eachTouch(event, touch => finish(touchId(touch), touch.clientX, touch.clientY, false)), { ...options, passive: false })
        doc.addEventListener('touchcancel', event => eachTouch(event, touch => finish(touchId(touch), 0, 0, true)), options)
      }
      stage.addEventListener('click', event => {
        const source = nearest(event.target, '[data-early-drag]')
        const pointer = (event as PointerEvent).pointerType
        const keyboard = event.detail === 0 && pointer !== 'pen' && pointer !== 'touch' && pointer !== 'mouse'
        if (!source || keyboard) return
        if (!source.hasAttribute('data-early-drag-required') && Date.now() - (suppressed.get(source) ?? 0) > 450) return
        event.preventDefault()
        event.stopImmediatePropagation()
      }, options)
      const clear = () => { for (const id of active.keys()) finish(id, 0, 0, true) }
      doc.defaultView?.addEventListener('blur', clear, options)
      return () => { listeners.abort(); clear() }
    }), cleanup => Effect.sync(cleanup))
    yield* Effect.never
  }))
