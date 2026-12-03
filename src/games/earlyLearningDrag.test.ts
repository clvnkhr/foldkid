import { Effect, Fiber, Stream } from 'effect'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { warmAudio } from '../audio'
import { learningDrag } from './earlyLearningDrag'

vi.mock('../audio', () => ({ warmAudio: vi.fn() }))

const tick = () => new Promise(resolve => setTimeout(resolve, 0))

const fixture = () => {
  const stage = document.createElement('div')
  stage.dataset.earlyPlaying = 'true'
  stage.dataset.earlyStep = '2'
  stage.innerHTML = `<button data-early-drag="berry">🍓</button><button data-early-drag="apple">🍎</button>
    <button data-early-drop="">🧺</button><button data-early-drop="plate">🍽️</button>`
  document.body.append(stage)
  const [berry, apple, basket, plate] = [...stage.querySelectorAll('button')]
  vi.spyOn(document, 'elementFromPoint').mockImplementation(x => x < 100 ? berry! : x < 250 ? basket! : plate!)
  const messages: { choice: string, step: number }[] = []
  const fiber = Effect.runFork(Stream.runForEach(learningDrag((choice, step) => ({ choice, step }))(stage), message =>
    Effect.sync(() => { messages.push(message) }),
  ))
  return { stage, berry: berry!, apple: apple!, basket: basket!, plate: plate!, messages, fiber }
}

const pointer = (target: EventTarget, type: string, id: number, x: number, pointerType = 'mouse') => {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType, button: 0, clientX: x, clientY: 40 })
  target.dispatchEvent(event)
  return event
}

const touch = (target: Element, type: string, id: number, x: number) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'changedTouches', { value: [{ identifier: id, target, clientX: x, clientY: 40 }] })
  target.dispatchEvent(event)
  return event
}

afterEach(() => {
  document.body.replaceChildren()
  vi.mocked(warmAudio).mockClear()
  vi.restoreAllMocks()
})

describe('early learning drag gestures', () => {
  it('requires a drag onto the named slot and preserves keyboard activation', async () => {
    const { berry, plate, messages, fiber } = fixture()
    const clicks = vi.fn()
    berry.dataset.earlyDragRequired = ''
    plate.dataset.earlyDropPair = 'dessert'
    berry.addEventListener('click', clicks)
    try {
      await tick()
      berry.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
      expect(clicks).not.toHaveBeenCalled()
      berry.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }))
      expect(clicks).toHaveBeenCalledOnce()
      pointer(berry, 'pointerdown', 1, 50)
      pointer(document, 'pointermove', 1, 300)
      pointer(document, 'pointerup', 1, 300)
      await tick()
      expect(messages).toEqual([{ choice: 'berry:dessert', step: 2 }])
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
  })

  it('moves the item and dispatches its id once on release, preserving keyboard clicks', async () => {
    const { berry, basket, messages, fiber } = fixture()
    const clicks = vi.fn()
    berry.addEventListener('click', clicks)
    try {
      await tick()
      pointer(berry, 'pointerdown', 1, 50)
      pointer(document, 'pointermove', 1, 185)
      expect(berry.dataset.earlyMoving).toBe('')
      expect(berry.style.getPropertyValue('--early-drag-x')).toBe('135px')
      expect(basket.dataset.earlyHover).toBe('')
      expect(pointer(document, 'pointerup', 1, 185).defaultPrevented).toBe(true)
      await tick()
      expect(messages).toEqual([{ choice: 'berry', step: 2 }])
      expect(warmAudio).toHaveBeenCalledOnce()
      expect(berry.dataset.earlyMoving).toBeUndefined()
      expect(basket.dataset.earlyHover).toBeUndefined()
      berry.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
      berry.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 0 }))
      expect(clicks).toHaveBeenCalledOnce()
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
  })

  it('uses the chosen destination id and deduplicates a native touch with pointer events', async () => {
    const { berry, plate, messages, fiber } = fixture()
    try {
      await tick()
      pointer(berry, 'pointerdown', 1, 50, 'touch')
      touch(berry, 'touchstart', -10, 50)
      touch(plate, 'touchmove', -10, 300)
      pointer(document, 'pointerup', 1, 300, 'touch')
      expect(touch(plate, 'touchend', -10, 300).defaultPrevented).toBe(true)
      await tick()
      expect(messages).toEqual([{ choice: 'plate', step: 2 }])
      expect(warmAudio).toHaveBeenCalledOnce()
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
  })

  it('keeps two simultaneous objects independent when one of their drags is cancelled', async () => {
    const { berry, apple, plate, messages, fiber } = fixture()
    try {
      await tick()
      pointer(berry, 'pointerdown', 1, 50)
      pointer(apple, 'pointerdown', 2, 70)
      pointer(document, 'pointermove', 1, 300)
      pointer(document, 'pointermove', 2, 300)
      pointer(document, 'pointercancel', 1, 300)
      expect(berry.dataset.earlyMoving).toBeUndefined()
      expect(apple.dataset.earlyMoving).toBe('')
      expect(plate.dataset.earlyHover).toBe('')
      pointer(document, 'pointerup', 2, 300)
      await tick()
      expect(messages).toEqual([{ choice: 'plate', step: 2 }])
      expect(plate.dataset.earlyHover).toBeUndefined()
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
  })

  it('clears drag styles and blocks late releases after unmount', async () => {
    const { stage, berry, plate, messages, fiber } = fixture()
    try {
      await tick()
      pointer(berry, 'pointerdown', 1, 50)
      pointer(document, 'pointermove', 1, 300)
      expect(plate.dataset.earlyHover).toBe('')
      await Effect.runPromise(Fiber.interrupt(fiber))
      expect(plate.dataset.earlyHover).toBeUndefined()
      expect(berry.style.getPropertyValue('--early-drag-x')).toBe('')
      pointer(document, 'pointerup', 1, 300)
      stage.dataset.earlyPlaying = 'true'
      pointer(berry, 'pointerdown', 2, 50)
      pointer(document, 'pointerup', 2, 300)
      await tick()
      expect(messages).toEqual([])
      expect(warmAudio).not.toHaveBeenCalled()
    } finally { await Effect.runPromise(Fiber.interrupt(fiber)) }
  })
})
