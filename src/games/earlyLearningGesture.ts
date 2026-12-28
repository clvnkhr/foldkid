import { Effect, Queue, Stream } from 'effect'
import { warmAudio } from '../audio'

interface Point { readonly x: number; readonly y: number }
interface Gesture<Message> {
  readonly paint: (element: HTMLElement, point: Point) => void
  readonly release: (element: HTMLElement, point: Point, step: number) => Message | undefined
  readonly clear?: (element: HTMLElement) => void
  readonly followMouse?: boolean
}

/** Continuous movement stays in the mounted control. The release alone can play a move. */
export const learningGesture = <Message>(gesture: Gesture<Message>) => (element: Element): Stream.Stream<Message> =>
  Stream.callback(queue => Effect.gen(function* () {
    yield* Effect.acquireRelease(Effect.sync(() => {
      const control = element as HTMLElement
      const stage = control.closest<HTMLElement>('[data-early-playing]')
      const doc = control.ownerDocument
      const listeners = new AbortController()
      const options = { capture: true, signal: listeners.signal }
      let moving: { readonly id: string; readonly start: Point; dragged: boolean } | undefined
      let suppressUntil = 0
      const enabled = () => stage?.dataset.earlyPlaying === 'true' && control.isConnected
      const start = (id: string, point: Point): void => {
        if (moving || !enabled()) return
        moving = { id, start: point, dragged: false }
        suppressUntil = 0
      }
      const move = (id: string, point: Point, mouse = false): boolean => {
        if (!enabled()) return false
        if (moving?.id === id) {
          moving.dragged ||= Math.hypot(point.x - moving.start.x, point.y - moving.start.y) > 6
          if (!moving.dragged) return false
          gesture.paint(control, point)
          return true
        }
        if (!moving && mouse && gesture.followMouse) gesture.paint(control, point)
        return false
      }
      const finish = (id: string, point: Point, cancelled: boolean): boolean => {
        if (moving?.id !== id) return false
        if (!cancelled) move(id, point)
        const dragged = moving.dragged
        moving = undefined
        if (dragged) suppressUntil = Date.now() + 450
        if (!cancelled && dragged && enabled()) {
          const picked = gesture.release(control, point, Number(stage?.dataset.earlyStep))
          if (picked !== undefined) {
            warmAudio()
            Queue.offerUnsafe(queue, picked)
          }
        }
        gesture.clear?.(control)
        return dragged
      }
      const point = (event: PointerEvent | Touch): Point => ({ x: event.clientX, y: event.clientY })
      const pointerId = (event: PointerEvent) => `pointer:${event.pointerId}`
      const nativeTouch = 'TouchEvent' in (doc.defaultView ?? {})
      control.addEventListener('pointerdown', event => {
        if (event.button === 0 && (!nativeTouch || event.pointerType !== 'touch')) start(pointerId(event), point(event))
      }, options)
      doc.addEventListener('pointermove', event => {
        const inside = event.target instanceof Node && control.contains(event.target)
        if (move(pointerId(event), point(event), event.pointerType === 'mouse' && inside) && event.cancelable) event.preventDefault()
      }, options)
      doc.addEventListener('pointerup', event => {
        if (finish(pointerId(event), point(event), false) && event.cancelable) event.preventDefault()
      }, options)
      doc.addEventListener('pointercancel', event => { finish(pointerId(event), point(event), true) }, options)
      if (nativeTouch) {
        const touches = (event: TouchEvent, handle: (id: string, p: Point) => boolean | void) => {
          for (const touch of Array.from(event.changedTouches)) {
            if (handle(`touch:${touch.identifier}`, point(touch)) && event.cancelable) event.preventDefault()
          }
        }
        control.addEventListener('touchstart', event => touches(event, start), options)
        doc.addEventListener('touchmove', event => touches(event, move), { ...options, passive: false })
        doc.addEventListener('touchend', event => touches(event, (id, p) => finish(id, p, false)), { ...options, passive: false })
        doc.addEventListener('touchcancel', event => touches(event, (id, p) => finish(id, p, true)), options)
      }
      control.addEventListener('click', event => {
        const pointer = (event as PointerEvent).pointerType
        if ((!event.detail && !pointer) || Date.now() > suppressUntil) return
        event.preventDefault()
        event.stopImmediatePropagation()
      }, options)
      const clear = () => { moving = undefined; gesture.clear?.(control) }
      doc.defaultView?.addEventListener('blur', clear, options)
      return () => { listeners.abort(); clear() }
    }), cleanup => Effect.sync(cleanup))
    yield* Effect.never
  }))
