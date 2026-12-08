import { Effect, Queue, Stream } from 'effect'
import { Render } from 'foldkit'

type Point = { x: number; y: number }
type BeamBounds = Point & { readonly width: number; readonly height: number }
type Beam = BeamBounds & {
  readonly invMass: number
  readonly invInertia: number
  vx: number
  vy: number
  angle: number
  spin: number
}
type Yard = {
  readonly width: number
  readonly floor: number
  readonly anchor: Point
  readonly beams: readonly BeamBounds[]
}

export const WRECK_SECONDS = 2.4
const STEP = 1 / 120
const WINDUP = .34
const SWUNG = 1.16
const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value))
const mix = (a: number, b: number, fraction: number): number => a + (b - a) * fraction
const smooth = (fraction: number): number => .5 - .5 * Math.cos(Math.PI * clamp(fraction, 0, 1))

const rotate = ({ x, y }: Point, angle: number): Point => ({
  x: x * Math.cos(angle) - y * Math.sin(angle),
  y: x * Math.sin(angle) + y * Math.cos(angle),
})

const arm = (beam: Beam, point: Point, normal: Point): number =>
  (point.x - beam.x) * normal.y - (point.y - beam.y) * normal.x

const push = (beam: Beam, normal: Point, torque: number, impulse: number): void => {
  beam.vx += normal.x * impulse * beam.invMass
  beam.vy += normal.y * impulse * beam.invMass
  beam.spin = clamp(beam.spin + torque * impulse * beam.invInertia, -15, 15)
}

// Nearest contact in the wooden beam's local coordinates, including its rotation.
const strike = (beam: Beam, ball: Point, velocity: Point, radius: number, limit: number): boolean => {
  const local = rotate({ x: ball.x - beam.x, y: ball.y - beam.y }, -beam.angle)
  const x = clamp(local.x, -beam.width / 2, beam.width / 2)
  const y = clamp(local.y, -beam.height / 2, beam.height / 2)
  const dx = x - local.x
  const dy = y - local.y
  const distance = Math.hypot(dx, dy)
  if (distance >= radius) return false
  // The fixed step normally sees first contact with the outside of the beam.
  // A deep overlap can still be resolved in the direction the ball is moving.
  const speed = Math.max(.001, Math.hypot(velocity.x, velocity.y))
  const normal = distance > .001 ? rotate({ x: dx / distance, y: dy / distance }, beam.angle)
    : { x: velocity.x / speed, y: velocity.y / speed }
  const offset = rotate({ x, y }, beam.angle)
  const torque = offset.x * normal.y - offset.y * normal.x
  const approach = (velocity.x - beam.vx) * normal.x + (velocity.y - beam.vy) * normal.y - torque * beam.spin
  if (approach <= 0) return false
  push(beam, normal, torque, 1.2 * Math.min(approach, limit) / (beam.invMass + torque ** 2 * beam.invInertia))
  const correction = (radius - distance) * .72
  beam.x += correction * normal.x
  beam.y += correction * normal.y
  return true
}

const reach = (beam: Beam): Point => ({
  x: (Math.abs(Math.cos(beam.angle)) * beam.width + Math.abs(Math.sin(beam.angle)) * beam.height) / 2,
  y: (Math.abs(Math.sin(beam.angle)) * beam.width + Math.abs(Math.cos(beam.angle)) * beam.height) / 2,
})

// Rotated extents provide cheap resting contacts between the pieces and on the ground.
const knockTogether = (a: Beam, b: Beam, ar: Point, br: Point): void => {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const overlapX = ar.x + br.x - Math.abs(dx)
  const overlapY = ar.y + br.y - Math.abs(dy)
  if (overlapX <= 0 || overlapY <= 0) return
  const vertical = overlapY < overlapX
  const normal = vertical ? { x: 0, y: Math.sign(dy) || 1 } : { x: Math.sign(dx) || 1, y: 0 }
  const mass = a.invMass + b.invMass
  const depth = (vertical ? overlapY : overlapX) / mass
  const contact = {
    x: (Math.max(a.x - ar.x, b.x - br.x) + Math.min(a.x + ar.x, b.x + br.x)) / 2,
    y: (Math.max(a.y - ar.y, b.y - br.y) + Math.min(a.y + ar.y, b.y + br.y)) / 2,
  }
  const aArm = arm(a, contact, normal)
  const bArm = arm(b, contact, normal)
  const speed = (b.vx - a.vx) * normal.x + (b.vy - a.vy) * normal.y + b.spin * bArm - a.spin * aArm
  if (speed < 0) {
    const impulse = -speed * 1.15 / (mass + aArm ** 2 * a.invInertia + bArm ** 2 * b.invInertia)
    push(a, normal, aArm, -impulse)
    push(b, normal, bArm, impulse)
  }
  a.x -= depth * normal.x * a.invMass
  a.y -= depth * normal.y * a.invMass
  b.x += depth * normal.x * b.invMass
  b.y += depth * normal.y * b.invMass
}

export const wreckingSimulation = ({ width, floor, anchor, beams }: Yard) => {
  const radius = Math.max(9, Math.min(44, floor * .16, width * .081))
  // Aim at a footing beneath the highest beam so the pieces above it lose their support.
  const fromTop = [...beams].sort((a, b) => a.y - b.y)
  const footing = fromTop.reduce<BeamBounds | undefined>((support, beam) => !support ||
    (beam.y > support.y && Math.abs(beam.x - support.x) < (beam.width + support.width) / 2) ? beam : support, undefined)
  const targetX = (footing?.x ?? width * .35) + (footing?.width ?? 0) * .3
  const swingDepth = Math.max(1, floor - anchor.y - radius - 2)
  const restLength = swingDepth * .64
  const restingX = anchor.x + Math.sin(.17) * restLength
  const restingY = anchor.y + Math.cos(.17) * restLength
  const swingEndX = Math.max(radius * .72, targetX - radius * .65)
  const ballAt = (time: number): Point => {
    const drawBack = smooth(time / WINDUP)
    const release = smooth((time - WINDUP) / (SWUNG - WINDUP))
    const returnSwing = smooth((time - SWUNG) / (WRECK_SECONDS - SWUNG))
    const windingX = mix(restingX, anchor.x + restLength * .62, drawBack)
    const windingY = mix(restingY, anchor.y + restLength * .78, drawBack)
    return {
      x: Math.min(width - radius, mix(mix(windingX, swingEndX, release), restingX, returnSwing)),
      y: mix(mix(windingY, anchor.y + swingDepth, 1 - (1 - release) ** 2), restingY, returnSwing ** 2),
    }
  }
  const debris: Beam[] = beams.map(beam => {
    const invMass = 1 / (beam.width * beam.height)
    return { ...beam, invMass, invInertia: 12 * invMass / (beam.width ** 2 + beam.height ** 2), angle: 0, vx: 0, vy: 0, spin: 0 }
  })
  let tick = 0
  let ball = ballAt(0)
  let impact: (Point & { readonly time: number }) | undefined
  const struck = new Set<Beam>()
  const struckReturning = new Set<Beam>()
  const maxSpeed = floor * 2.5
  const advance = (seconds: number): void => {
    const end = Math.floor(clamp(seconds, 0, WRECK_SECONDS) / STEP)
    for (; tick < end; tick++) {
      const time = (tick + 1) * STEP
      const next = ballAt(time)
      const velocity = { x: (next.x - ball.x) / STEP, y: (next.y - ball.y) / STEP }
      ball = next
      const hitSet = time <= SWUNG ? struck : struckReturning
      for (const beam of debris) {
        if (!hitSet.has(beam) && strike(beam, ball, velocity, radius, maxSpeed)) {
          hitSet.add(beam)
          impact ??= { ...ball, time }
        }
      }
      if (!impact) continue
      const extents = debris.map(beam => {
        beam.vx = clamp(beam.vx, -maxSpeed, maxSpeed) * .995
        beam.vy = clamp(beam.vy + 1580 * STEP, -maxSpeed, 1000)
        beam.spin *= .985
        beam.x += beam.vx * STEP
        beam.y += beam.vy * STEP
        beam.angle += beam.spin * STEP
        return reach(beam)
      })
      for (let iteration = 0; iteration < 3; iteration++) {
        for (let i = 0; i < debris.length; i++) {
          const beam = debris[i]!
          const extent = extents[i]!
          for (let j = i + 1; j < debris.length; j++) knockTogether(beam, debris[j]!, extent, extents[j]!)
          if (beam.y + extent.y > floor) {
            beam.y = floor - extent.y
            if (beam.vy > 0) beam.vy = beam.vy > 48 ? -beam.vy * .25 : 0
            beam.vx *= .965
            beam.spin *= .88
          } else if (beam.y < extent.y) {
            beam.y = Math.min(extent.y, floor - extent.y)
            if (beam.vy < 0) beam.vy *= -.18
          }
          if (beam.x < extent.x || beam.x > width - extent.x) {
            beam.x = clamp(beam.x, extent.x, width - extent.x)
            if ((beam.x <= extent.x && beam.vx < 0) || (beam.x >= width - extent.x && beam.vx > 0)) beam.vx *= -.63
          }
        }
      }
    }
  }
  return { radius, debris, advance, ball: () => ball, impact: () => impact }
}

type Phase = 'idle' | 'swing' | 'paused' | 'wrecked'

/** The mounted yard owns all animation frames. Only finishing the swing enters the game model. */
export const mountWreckingBall = <Message>(phase: Phase, done?: Message) => (element: Element): Stream.Stream<Message> =>
  Stream.callback(queue => Effect.gen(function* () {
    if (typeof globalThis.requestAnimationFrame === 'function' && typeof globalThis.cancelAnimationFrame === 'function') {
      yield* Effect.raceFirst(Render.afterCommit, Effect.sleep(100)).pipe(Effect.catchCause(() => Effect.void))
    }
    yield* Effect.acquireRelease(Effect.sync(() => {
      const site = element.parentElement
      const view = element.ownerDocument.defaultView
      const cable = element.querySelector<SVGLineElement>('[data-wreck-cable]')
      const ball = element.querySelector<SVGGElement>('[data-wreck-ball]')
      const wave = element.querySelector<SVGCircleElement>('[data-wreck-wave]')
      const pivot = site?.querySelector<SVGCircleElement>('[data-wreck-pivot]')
      const floor = site?.querySelector<HTMLElement>('[data-wreck-floor]')
      const pieces = Array.from(site?.querySelectorAll<HTMLElement>('[data-wreck-beam]') ?? [])
      let emitted = false
      const report = (): void => {
        if (emitted || done === undefined || !element.isConnected) return
        emitted = true
        Queue.offerUnsafe(queue, done)
      }
      if (!site || !view || !cable || !ball || !wave || !pivot || !floor) { report(); return undefined }
      let frame: number | undefined
      let timeout: number | undefined
      let time = phase === 'wrecked' ? WRECK_SECONDS : 0
      let start: number | undefined
      let scene: ReturnType<typeof wreckingSimulation> | undefined
      let base: BeamBounds[] = []

      const paint = (): void => {
        if (!scene) return
        scene.advance(time)
        const { x, y } = scene.ball()
        const aX = Number(cable.getAttribute('x1'))
        const aY = Number(cable.getAttribute('y1'))
        const angle = Math.atan2(y - aY, x - aX) * 180 / Math.PI - 90
        cable.setAttribute('x2', String(x))
        cable.setAttribute('y2', String(y))
        ball.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${scene.radius})`)
        for (const [index, beam] of scene.debris.entries()) {
          const initial = base[index]!
          pieces[index]!.style.transform = `translate(${beam.x - initial.x}px, ${beam.y - initial.y}px) rotate(${beam.angle}rad)`
        }
        const impact = scene.impact()
        if (!impact) return
        const progress = clamp((time - impact.time) / .24, 0, 1)
        wave.setAttribute('cx', String(impact.x))
        wave.setAttribute('cy', String(impact.y))
        wave.setAttribute('r', String(scene.radius * (1 + progress)))
        wave.setAttribute('opacity', String((1 - progress) * .7))
      }

      const measure = (): void => {
        scene = undefined
        if (!element.isConnected) return
        const bounds = site.getBoundingClientRect()
        const ground = floor.getBoundingClientRect().bottom - bounds.top - floor.offsetHeight + floor.clientHeight
        const attachment = pivot.getBoundingClientRect()
        const anchor = { x: attachment.left + attachment.width / 2 - bounds.left, y: attachment.top + attachment.height / 2 - bounds.top }
        if ([bounds.width, bounds.height, ground].some(value => !Number.isFinite(value) || value <= 0)) return
        base = pieces.map(piece => {
          piece.style.removeProperty('transform')
          const rect = piece.getBoundingClientRect()
          return { x: rect.left + rect.width / 2 - bounds.left, y: rect.top + rect.height / 2 - bounds.top, width: rect.width, height: rect.height }
        }).filter(rect => rect.width > 0 && rect.height > 0)
        if (base.length !== pieces.length) return
        element.setAttribute('viewBox', `0 0 ${bounds.width} ${bounds.height}`)
        cable.setAttribute('x1', String(anchor.x))
        cable.setAttribute('y1', String(anchor.y))
        scene = wreckingSimulation({ width: bounds.width, floor: ground, anchor, beams: base })
        paint()
      }
      const finish = (): void => {
        if (frame !== undefined) view.cancelAnimationFrame(frame)
        if (timeout !== undefined) view.clearTimeout(timeout)
        if (!element.isConnected) return
        time = WRECK_SECONDS
        try { paint() } finally { report() }
      }
      const animate = (now: number): void => {
        if (!element.isConnected) return
        start ??= now
        time = (now - start) / 1000
        if (time >= WRECK_SECONDS) { finish(); return }
        try {
          paint()
          frame = view.requestAnimationFrame(animate)
        } catch { finish() }
      }
      let observer: ResizeObserver | undefined
      try {
        measure()
        observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
        observer?.observe(site)
        if (phase === 'swing') {
          if (!scene || typeof view.requestAnimationFrame !== 'function' || typeof view.cancelAnimationFrame !== 'function' ||
            view.matchMedia?.('(prefers-reduced-motion: reduce)').matches) finish()
          else {
            timeout = view.setTimeout(finish, WRECK_SECONDS * 1000 + 220)
            frame = view.requestAnimationFrame(animate)
          }
        }
      } catch { report() }
      return () => {
        if (frame !== undefined) view.cancelAnimationFrame(frame)
        if (timeout !== undefined) view.clearTimeout(timeout)
        observer?.disconnect()
        for (const piece of pieces) piece.style.removeProperty('transform')
      }
    }), release => Effect.sync(() => release?.()))
    yield* Effect.never
  }))
