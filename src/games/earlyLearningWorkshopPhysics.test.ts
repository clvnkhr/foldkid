import { Effect, Fiber, Stream } from 'effect'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { mountWreckingBall, WRECK_SECONDS, wreckingSimulation } from './earlyLearningWorkshopPhysics'

const tower = (x: number, floor: number, width: number, height: number) =>
  [0, 1, 2].map(row => ({ x, y: floor - (row + .5) * (height + 2), width, height }))

afterEach(() => {
  document.body.replaceChildren()
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('Build & Roll wrecking ball', () => {
  it.each([
    { width: 320, floor: 220, anchor: { x: 225, y: 135 }, bottom: 31, beamWidth: 22, beamHeight: 24 },
    { width: 750, floor: 300, anchor: { x: 520, y: 84 }, bottom: 32, beamWidth: 50, beamHeight: 32 },
    { width: 750, floor: 300, anchor: { x: 520, y: 84 }, bottom: 410, beamWidth: 50, beamHeight: 32 },
  ])('keeps a tower still until contact and sends the upper blocks tumbling under gravity ($width × $floor, x=$bottom)', ({
    width, floor, anchor, bottom, beamWidth, beamHeight,
  }) => {
    const beams = tower(bottom, floor, beamWidth, beamHeight)
    const swing = wreckingSimulation({ width, floor, anchor, beams })
    swing.advance(.25)
    expect(swing.impact()).toBeUndefined()
    expect(swing.debris.map(beam => [beam.x, beam.y, beam.angle])).toEqual(beams.map(beam => [beam.x, beam.y, 0]))

    swing.advance(1.15)
    expect(swing.impact()).toMatchObject({ time: expect.any(Number) })
    expect(swing.debris.some(beam => Math.abs(beam.angle) > .1)).toBe(true)

    swing.advance(WRECK_SECONDS)
    expect(swing.debris[2]!.y).toBeGreaterThan(beams[2]!.y + beamHeight / 2)
    for (const beam of swing.debris) {
      expect(beam.y).toBeLessThan(floor)
      expect(Number.isFinite(beam.angle)).toBe(true)
      expect(beam.x).toBeGreaterThan(0)
      expect(beam.x).toBeLessThan(width)
    }
  })

  it('settles in the same positions whether animated or advanced straight to reduced motion', () => {
    const configuration = { width: 350, floor: 220, anchor: { x: 255, y: 128 }, beams: tower(110, 220, 38, 24) }
    const animated = wreckingSimulation(configuration)
    const still = wreckingSimulation(configuration)
    for (let frame = 0; frame <= 144; frame++) animated.advance(frame / 60)
    still.advance(WRECK_SECONDS)
    expect(animated.debris).toEqual(still.debris)
    expect(animated.impact()).toEqual(still.impact())
  })

  it('keeps crowded debris inside the narrow yard', () => {
    const floor = 188
    const beams = [
      ...tower(65, floor, 67, 22),
      ...tower(130, floor, 38, 22),
      ...tower(35, floor - 72, 38, 22),
      ...tower(70, floor - 144, 56, 22).slice(0, 1),
    ]
    const simulation = wreckingSimulation({ width: 272, floor, anchor: { x: 190, y: 120 }, beams })
    simulation.advance(WRECK_SECONDS)
    expect(simulation.impact()).toBeDefined()
    expect(simulation.debris.every(beam => beam.y > 0 && beam.y < floor)).toBe(true)
  })
})

const fixture = (reduced = false, visible = true, animation = true) => {
  const site = document.createElement('div')
  site.innerHTML = `<div data-wreck-floor><i data-wreck-beam></i></div>
    <svg><circle data-wreck-pivot /></svg>
    <svg data-overlay><line data-wreck-cable /><g data-wreck-ball /><circle data-wreck-wave /></svg>`
  document.body.append(site)
  const floor = site.querySelector<HTMLElement>('[data-wreck-floor]')!
  const beam = site.querySelector<HTMLElement>('[data-wreck-beam]')!
  const pivot = site.querySelector<SVGCircleElement>('[data-wreck-pivot]')!
  const layer = site.querySelector<SVGSVGElement>('[data-overlay]')!
  const bounds = (element: Element, args: [number, number, number, number]): void => {
    vi.spyOn(element, 'getBoundingClientRect').mockReturnValue(new DOMRect(...args))
  }
  bounds(site, [0, 0, visible ? 400 : 0, visible ? 240 : 0])
  bounds(floor, [0, 0, 240, 240])
  bounds(beam, [110, 215, 29, 20])
  bounds(pivot, [281, 89, 2, 2])
  const frames = new Map<number, FrameRequestCallback>()
  let last = 0
  const request = (callback: FrameRequestCallback): number => { frames.set(++last, callback); return last }
  const cancel = (frame: number): void => { frames.delete(frame) }
  vi.stubGlobal('requestAnimationFrame', animation ? request : undefined)
  vi.stubGlobal('cancelAnimationFrame', animation ? cancel : undefined)
  if (animation) {
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(request)
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(cancel)
  }
  const media = window.matchMedia('(prefers-reduced-motion: reduce)')
  vi.spyOn(window, 'matchMedia').mockReturnValue({ ...media, matches: reduced })
  const disconnect = vi.fn()
  vi.stubGlobal('ResizeObserver', class {
    observe() {}
    disconnect = disconnect
  })
  const advance = async (time: number) => {
    const queued = [...frames.values()]
    frames.clear()
    queued.forEach(callback => callback(time))
    await new Promise(resolve => setTimeout(resolve, 0))
  }
  const results: string[] = []
  const fiber = Effect.runFork(Stream.runForEach(mountWreckingBall('swing', 'finished')(layer), result => Effect.sync(() => {
    results.push(result)
  })))
  return { beam, fiber, advance, results, disconnect, frames }
}

describe('mounted demolition', () => {
  it('paints the impact before completing exactly once and releases its animation resources', async () => {
    const { beam, fiber, advance, results, disconnect, frames } = fixture()
    try {
      await advance(-16)
      await advance(0)
      await advance(16)
      expect(results).toEqual([])
      await advance(1200)
      expect(beam.style.transform).not.toBe('translate(0px, 0px) rotate(0rad)')
      expect(results).toEqual([])
      await advance(16 + WRECK_SECONDS * 1000 + 1)
      await advance(3000)
      expect(results).toEqual(['finished'])
      expect(frames.size).toBe(0)
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
    expect(beam.style.transform).toBe('')
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it.each([[true, true, true], [false, false, true], [false, true, false]])(
    'completes without waiting for an animation (reduced=%s, geometry=%s, animation=%s)', async (reduced, visible, animation) => {
    const { fiber, advance, results, frames } = fixture(reduced, visible, animation)
    try {
      await advance(0)
      await advance(16)
      expect(results).toEqual(['finished'])
      expect(frames.size).toBe(0)
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
  })

  it('cancels a pending swing on unmount', async () => {
    const { fiber, advance, results, frames } = fixture()
    try {
      await advance(0)
      await advance(16)
      expect(frames.size).toBe(1)
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
    await advance(3000)
    expect(results).toEqual([])
    expect(frames.size).toBe(0)
  })
})
