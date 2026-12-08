import { Effect, Queue, Stream } from 'effect'
import { warmAudio } from '../audio'

type Point = { readonly x: number; readonly y: number }

export const crossesFirefly = (from: Point, to: Point, fly: Point, radius: number): boolean => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const length = dx * dx + dy * dy
  const t = length > 0 ? Math.max(0, Math.min(1, ((fly.x - from.x) * dx + (fly.y - from.y) * dy) / length)) : 0
  return Math.hypot(fly.x - (from.x + dx * t), fly.y - (from.y + dy * t)) <= radius
}

const centerOf = (bounds: DOMRect): Point => ({ x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 })

/** Paint a swept lantern and preview its catches until the player lets go. */
export const pondLantern = <Message>(pick: (id: string, step: number) => Message) =>
  (host: Element): Stream.Stream<Message> => Stream.callback(queue => Effect.gen(function* () {
    const stage = host.closest<HTMLElement>('[data-early-playing]')
    const lantern = host.querySelector<HTMLElement>('[data-pond-lantern]')
    if (!stage || !lantern) return
    yield* Effect.acquireRelease(Effect.sync(() => {
      const doc = host.ownerDocument
      const controller = new AbortController()
      const options = { capture: true, signal: controller.signal }
      const active = () => stage.isConnected && stage.dataset.earlyPlaying === 'true'
      const nativeTouch = 'TouchEvent' in (doc.defaultView ?? {})
      let sweep: {
        key: string; start: Point; center: Point; previous: Point; radius: number; moved: boolean
        hits: Map<string, HTMLElement>
      } | undefined

      const begin = (key: string, target: EventTarget | null, x: number, y: number) => {
        if (!active() || sweep || !(target instanceof Node) || !lantern.contains(target)) return
        const bounds = lantern.getBoundingClientRect()
        if (bounds.width < 1) return
        const center = centerOf(bounds)
        sweep = { key, start: { x, y }, center, previous: center, radius: bounds.width * .7, moved: false, hits: new Map() }
      }
      const move = (key: string, x: number, y: number) => {
        if (!sweep || sweep.key !== key || !active()) return false
        const dx = x - sweep.start.x
        const dy = y - sweep.start.y
        if (!sweep.moved && Math.hypot(dx, dy) < 7) return false
        sweep.moved = true
        lantern.style.setProperty('--pond-lantern-x', `${dx}px`)
        lantern.style.setProperty('--pond-lantern-y', `${dy}px`)
        const next = { x: sweep.center.x + dx, y: sweep.center.y + dy }
        const available = Number(lantern.dataset.pondLimit) - Number(lantern.dataset.pondCount ?? stage.dataset.earlyStep)
        for (const fly of host.querySelectorAll<HTMLElement>('[data-pond-fly]:not(:disabled)')) {
          if (sweep.hits.size >= available) break
          const id = fly.dataset.pondFly
          if (id && !sweep.hits.has(id) && crossesFirefly(sweep.previous, next, centerOf(fly.getBoundingClientRect()), sweep.radius)) {
            sweep.hits.set(id, fly)
            fly.setAttribute('data-pond-scooped', '')
          }
        }
        lantern.dataset.pondCarrying = String(sweep.hits.size > 0)
        sweep.previous = next
        return true
      }
      const clear = () => {
        for (const fly of sweep?.hits.values() ?? []) fly.removeAttribute('data-pond-scooped')
        lantern.style.removeProperty('--pond-lantern-x')
        lantern.style.removeProperty('--pond-lantern-y')
        delete lantern.dataset.pondCarrying
        sweep = undefined
      }
      const end = (key: string, x: number, y: number, cancelled: boolean) => {
        if (!sweep || sweep.key !== key) return false
        if (!cancelled) move(key, x, y)
        const { hits, moved } = sweep
        if (!cancelled && active() && hits.size > 0) {
          const step = Number(stage.dataset.earlyStep)
          warmAudio()
          for (const [id, fly] of hits) {
            if (fly.isConnected && !fly.matches(':disabled')) Queue.offerUnsafe(queue, pick(id, step))
          }
        }
        clear()
        return moved
      }
      const contact = (event: TouchEvent, action: (touch: Touch) => boolean | void) => {
        let claimed = false
        for (const touch of Array.from(event.changedTouches)) claimed = Boolean(action(touch)) || claimed
        if (claimed && event.cancelable) event.preventDefault()
      }
      const finger = (touch: Touch) => `touch:${touch.identifier}`
      const pointer = (event: PointerEvent) => `pointer:${event.pointerId}`
      host.addEventListener('pointerdown', (event: Event) => {
        const e = event as PointerEvent
        if (e.button === 0 && (!nativeTouch || e.pointerType !== 'touch')) begin(pointer(e), e.target, e.clientX, e.clientY)
      }, options)
      doc.addEventListener('pointermove', e => { if (move(pointer(e), e.clientX, e.clientY) && e.cancelable) e.preventDefault() }, options)
      doc.addEventListener('pointerup', e => { if (end(pointer(e), e.clientX, e.clientY, false) && e.cancelable) e.preventDefault() }, options)
      doc.addEventListener('pointercancel', e => { end(pointer(e), 0, 0, true) }, options)
      if (nativeTouch) {
        lantern.addEventListener('touchstart', e => contact(e, t => begin(finger(t), t.target, t.clientX, t.clientY)), options)
        doc.addEventListener('touchmove', e => contact(e, t => move(finger(t), t.clientX, t.clientY)), { ...options, passive: false })
        doc.addEventListener('touchend', e => contact(e, t => end(finger(t), t.clientX, t.clientY, false)), { ...options, passive: false })
        doc.addEventListener('touchcancel', e => contact(e, t => end(finger(t), 0, 0, true)), options)
      }
      doc.defaultView?.addEventListener('blur', clear, options)
      return () => { controller.abort(); clear() }
    }), cleanup => Effect.sync(cleanup))
    yield* Effect.never
  }))
