import { Effect, Fiber, Stream } from 'effect'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { warmAudio } from '../audio'
import { crossesFirefly, pondLantern } from './earlyLearningPondLantern'

vi.mock('../audio', () => ({ warmAudio: vi.fn() }))
const settle = () => new Promise(resolve => setTimeout(resolve, 0))

const fixture = () => {
  const stage = document.createElement('section')
  stage.dataset.earlyPlaying = 'true'
  stage.dataset.earlyStep = '1'
  stage.innerHTML = `<div data-pond-scene="fireflyCount">
    <div data-pond-lantern="" data-pond-limit="3"></div>
    <button data-pond-fly="0" disabled></button>
    <button data-pond-fly="1"></button>
    <button data-pond-fly="2"></button>
    <button data-pond-fly="3"></button>
  </div>`
  document.body.append(stage)
  const host = stage.firstElementChild!
  const lantern = host.querySelector<HTMLElement>('[data-pond-lantern]')!
  const flies = [...host.querySelectorAll<HTMLElement>('[data-pond-fly]')]
  vi.spyOn(lantern, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 30, 40, 40))
  flies.forEach((fly, index) => vi.spyOn(fly, 'getBoundingClientRect').mockReturnValue(new DOMRect(30 + index * 60, 40, 20, 20)))
  const picks: { id: string; step: number }[] = []
  const fiber = Effect.runFork(Stream.runForEach(pondLantern((id, step) => ({ id, step }))(host), value =>
    Effect.sync(() => { picks.push(value) }),
  ))
  return { stage, lantern, flies, picks, fiber }
}

const gesture = (target: EventTarget, type: string, id: number, x: number, pointerType = 'mouse') => {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType, button: 0, clientX: x, clientY: 50 })
  target.dispatchEvent(event)
  return event
}
const touch = (target: Element, type: string, id: number, x: number) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'changedTouches', { value: [{ identifier: id, target, clientX: x, clientY: 50 }] })
  target.dispatchEvent(event)
  return event
}

afterEach(() => {
  document.body.replaceChildren()
  vi.mocked(warmAudio).mockClear()
  vi.restoreAllMocks()
})

describe('firefly lantern', () => {
  it('tests the swept segment through sparse pointer samples', () => {
    expect(crossesFirefly({ x: 0, y: 0 }, { x: 90, y: 0 }, { x: 45, y: 6 }, 6)).toBe(true)
    expect(crossesFirefly({ x: 0, y: 0 }, { x: 90, y: 0 }, { x: 120, y: 0 }, 12)).toBe(false)
    expect(crossesFirefly({ x: 10, y: 5 }, { x: 10, y: 5 }, { x: 13, y: 9 }, 5)).toBe(true)
  })

  it('shows swept glows and commits only the remaining number of catches on release', async () => {
    const { lantern, flies, picks, fiber } = fixture()
    try {
      await settle()
      gesture(lantern, 'pointerdown', 1, 30)
      gesture(document, 'pointermove', 1, 250)
      expect(lantern.dataset.pondCarrying).toBe('true')
      expect(flies.map(fly => fly.hasAttribute('data-pond-scooped'))).toEqual([false, true, true, false])
      expect(picks).toHaveLength(0)
      expect(gesture(document, 'pointerup', 1, 250).defaultPrevented).toBe(true)
      await settle()
      expect(picks).toEqual([{ id: '1', step: 1 }, { id: '2', step: 1 }])
      expect(lantern.style.getPropertyValue('--pond-lantern-x')).toBe('')
      expect(flies.every(fly => !fly.hasAttribute('data-pond-scooped'))).toBe(true)
      expect(warmAudio).toHaveBeenCalledOnce()
    } finally {
      await Effect.runPromise(Fiber.interrupt(fiber))
    }
  })

  it('cancels a native touch sweep and ignores the later synthetic pointer release', async () => {
    const { stage, lantern, flies, picks, fiber } = fixture()
    try {
      await settle()
      gesture(lantern, 'pointerdown', 11, 30, 'touch')
      touch(lantern, 'touchstart', 3, 30)
      touch(lantern, 'touchmove', 3, 130)
      expect(flies[1]!.hasAttribute('data-pond-scooped')).toBe(true)
      touch(lantern, 'touchcancel', 3, 130)
      gesture(document, 'pointerup', 11, 130, 'touch')
      await settle()
      expect(picks).toHaveLength(0)
      expect(warmAudio).not.toHaveBeenCalled()
      expect(lantern.style.getPropertyValue('--pond-lantern-x')).toBe('')
      expect(flies.every(fly => !fly.hasAttribute('data-pond-scooped'))).toBe(true)
      gesture(lantern, 'pointerdown', 2, 30)
      gesture(document, 'pointermove', 2, 150)
      await Effect.runPromise(Fiber.interrupt(fiber))
      stage.dataset.earlyPlaying = 'true'
      gesture(document, 'pointerup', 2, 150)
      expect(picks).toHaveLength(0)
    } finally {
      await Effect.runPromise(Fiber.interrupt(fiber))
    }
  })
})
