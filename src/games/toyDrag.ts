import { Effect, Queue, Stream } from 'effect'
import { warmAudio } from '../audio'

interface Point { readonly clientX: number; readonly clientY: number }
interface Grab {
  readonly piece: HTMLButtonElement
  readonly start: Point
  readonly token: string
  readonly time: number
  readonly tongue: HTMLElement | null
  dragged: boolean
  target?: HTMLElement
  capture?: number
}

export interface Drop {
  readonly revision: number
  readonly piece: number
  readonly from: number
  readonly target: number
}

// Measure after the bus has arrived and the tray has settled. The guide
// never touches the real pieces, dispatches moves or interrupts a gesture.
const demonstrate = (root: HTMLElement) => {
  const win = root.ownerDocument.defaultView
  const hand = root.querySelector<SVGElement>('.toy-hand')
  if (!win || !hand?.animate || win.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
  let animation: Animation | undefined
  const timer = win.setTimeout(() => {
    const start = root.querySelector('[data-example]')?.getBoundingClientRect()
    const end = root.querySelector('[data-example-target]')?.getBoundingClientRect()
    if (!hand.isConnected || !start?.width || !end?.width) return
    const r = hand.getBoundingClientRect()
    const place = (rect: DOMRect) => 'translate(' + (rect.left + rect.width / 2 - r.left - 22) +
      'px,' + (rect.top + rect.height * .6 - r.top) + 'px)'
    try {
      animation = hand.animate([
        { transform: place(start), opacity: 0 },
        { transform: place(start) + ' scale(.88)', opacity: 1, offset: .18 },
        { transform: place(end), opacity: 1, offset: .72 },
        { transform: place(end), opacity: 0 },
      ], { duration: 1760, easing: 'ease-in-out', iterations: 2 })
    } catch { /* A missing animation must never block a real gesture. */ }
  }, 3800)
  return () => { win.clearTimeout(timer); animation?.cancel() }
}

// Leave short taps (including simultaneous taps) to the app's click stream.
// The only game message produced here is a committed drop.
export const toyDrag = <Message>(
  drop: (move: Drop) => Message, onLeave?: (root: HTMLElement) => void,
) => (element: Element): Stream.Stream<Message> => Stream.callback(queue => Effect.gen(function* () {
  yield* Effect.acquireRelease(Effect.sync(() => {
    const root = element as HTMLElement
    const doc = root.ownerDocument
    const win = doc.defaultView
    const active = new Map<string, Grab>()
    const suppress = new WeakMap<Element, number>()
    const controller = new AbortController()
    const options = { capture: true, signal: controller.signal }
    const stopGuide = demonstrate(root)
    if (stopGuide) {
      for (const type of ['pointerdown', 'touchstart', 'keydown', 'click']) root.addEventListener(type, stopGuide, { ...options, once: true })
    }
    const find = (node: EventTarget | null) => node instanceof Element ? node.closest<HTMLButtonElement>('button[data-piece]') : null
    const ready = (piece: HTMLButtonElement) => root.isConnected && root.contains(piece) &&
      !piece.disabled && !doc.hidden && root.getAttribute('aria-busy') !== 'true'
    const valid = (g: Grab) => ready(g.piece) && g.token === root.dataset.playToken
    const start = (id: string, node: EventTarget | null, point: Point, time: number) => {
      const piece = find(node)
      if (!piece || !ready(piece) || active.has(id)) return
      for (const [other, g] of active) {
        if (g.piece !== piece) continue
        // Adopt the native touch when WebKit emits both, so an interrupted
        // pointer stream cannot leave the second finger holding a stale piece.
        if (id.startsWith('t') && other.startsWith('p') && Math.abs(g.time - time) <= 50 &&
          Math.hypot(g.start.clientX - point.clientX, g.start.clientY - point.clientY) <= 2) {
          active.delete(other)
          active.set(id, g)
        }
        return
      }
      suppress.delete(piece)
      active.set(id, { piece, time, start: { clientX: point.clientX, clientY: point.clientY },
        token: root.dataset.playToken!, tongue: piece.querySelector('[data-tongue]'), dragged: false })
    }
    const hover = (g: Grab, target?: HTMLElement) => {
      if (g.target === target) return
      const old = g.target
      g.target = target
      if (old && ![...active.values()].some(a => a.target === old)) old.removeAttribute('data-over')
      target?.setAttribute('data-over', '')
    }
    const near = (g: Grab, point: Point) => {
      let nearest: HTMLElement | undefined
      // For a family waiting at the stop the whole bus is a drop target.
      // Choose the closest deck even over its wheels or route number.
      const zone = g.piece.dataset.place === '-1' ? root.querySelector('[data-drop-area]')?.getBoundingClientRect() : null
      let distance = zone && point.clientX >= zone.left && point.clientX <= zone.right &&
        point.clientY >= zone.top && point.clientY <= zone.bottom ? Infinity : 22
      for (const port of root.querySelectorAll<HTMLElement>('[data-port]')) {
        if ((port.dataset.place ?? port.dataset.port) === g.piece.dataset.place || port.matches(':disabled, [data-held]')) continue
        const r = port.getBoundingClientRect()
        if (r.width <= 0 || r.height <= 0) continue
        const d = Math.hypot(Math.max(0, r.left - point.clientX, point.clientX - r.right),
          Math.max(0, r.top - point.clientY, point.clientY - r.bottom))
        if (d < distance) { distance = d; nearest = port }
      }
      return nearest
    }
    const move = (id: string, p: Point) => {
      const g = active.get(id)
      if (!g || !valid(g)) return false
      const x = p.clientX - g.start.clientX
      const y = p.clientY - g.start.clientY
      if (!g.dragged) {
        if (Math.hypot(x, y) <= 12) return false
        g.dragged = true
        g.piece.setAttribute('data-held', '')
        if (id.startsWith('p')) {
          try {
            g.piece.setPointerCapture(Number(id.slice(1)))
            g.capture = Number(id.slice(1))
          } catch { /* Document listeners also own uncaptured pointers. */ }
        }
      }
      if (g.tongue) {
        const anchor = g.tongue.parentElement!.getBoundingClientRect()
        const dx = p.clientX - anchor.left
        const dy = p.clientY - anchor.top
        g.tongue.style.width = Math.hypot(dx, dy) + 'px'
        g.tongue.style.transform = 'rotate(' + Math.atan2(dy, dx) + 'rad)'
      } else {
        g.piece.style.translate = x + 'px ' + y + 'px'
      }
      hover(g, near(g, p))
      return true
    }
    const finish = (id: string, point?: Point) => {
      const g = active.get(id)
      if (!g) return false
      if (point) move(id, point)
      active.delete(id)
      const port = g.target
      hover(g)
      if (g.capture !== undefined) {
        try { g.piece.releasePointerCapture(g.capture) } catch { /* Already released. */ }
      }
      g.piece.removeAttribute('data-held')
      g.piece.style.removeProperty('translate')
      g.tongue?.style.removeProperty('width')
      g.tongue?.style.removeProperty('transform')
      if (!g.dragged && point && valid(g)) return false
      suppress.set(g.piece, Date.now() + 900)
      if (point && g.dragged && valid(g) && port && root.contains(port)) {
        warmAudio()
        Queue.offerUnsafe(queue, drop({ revision: Number(g.token), piece: Number(g.piece.dataset.piece),
          from: Number(g.piece.dataset.place), target: Number(port.dataset.port) }))
      }
      return true
    }
    const clear = () => { for (const id of active.keys()) finish(id) }
    const observer = new MutationObserver(() => {
      for (const [id, g] of active) if (!valid(g)) finish(id)
    })
    observer.observe(root, { attributes: true, attributeFilter: ['data-play-token', 'aria-busy'] })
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
    const touches = (e: TouchEvent, handle: (id: string, t: Touch) => void | boolean) => {
      for (const t of Array.from(e.changedTouches)) if (handle('t' + t.identifier, t) && e.cancelable) e.preventDefault()
    }
    root.addEventListener('touchstart', e => touches(e, (id, t) => start(id, t.target, t, e.timeStamp)), options)
    doc.addEventListener('touchmove', e => touches(e, move), { ...options, passive: false })
    doc.addEventListener('touchend', e => touches(e, finish), { ...options, passive: false })
    doc.addEventListener('touchcancel', e => touches(e, id => finish(id)), options)
    // Eat a post-drag compatibility click before the app's document-level
    // tap listener sees it. Real keyboard activations still pass through.
    win?.addEventListener('click', e => {
      const piece = find(e.target)
      if (piece && root.contains(piece) && (e.detail || ('pointerType' in e && e.pointerType)) &&
          (piece.hasAttribute('data-held') || Date.now() <= (suppress.get(piece) ?? 0))) {
        e.preventDefault()
        e.stopImmediatePropagation()
      }
    }, options)
    // Capturing blur here would cancel a pickup as soon as the previous button loses focus.
    win?.addEventListener('blur', clear, { signal: controller.signal })
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) clear() }, options)
    return () => { controller.abort(); observer.disconnect(); stopGuide?.(); clear(); onLeave?.(root) }
  }), cleanup => Effect.sync(cleanup))
  return yield* Effect.never
}))
