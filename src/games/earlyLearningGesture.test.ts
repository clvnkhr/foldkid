import { Effect, Fiber, Stream } from 'effect'
import { expect, it, vi } from 'vitest'
import { warmAudio } from '../audio'
import { learningGesture } from './earlyLearningGesture'

vi.mock('../audio', () => ({ warmAudio: vi.fn() }))

it('paints only the active drag and commits one move against the live step', async () => {
  const stage = document.createElement('div')
  stage.dataset.earlyPlaying = 'true'
  stage.dataset.earlyStep = '4'
  const knob = stage.appendChild(document.createElement('button'))
  document.body.append(stage)
  const paint = vi.fn()
  const clear = vi.fn()
  const results: Array<{ x: number; step: number }> = []
  const fiber = Effect.runFork(Stream.runForEach(learningGesture({
    paint, clear, release: (_target, point, step) => ({ x: point.x, step }),
  })(knob), result => Effect.sync(() => { results.push(result) })))
  const pointer = (target: EventTarget, type: string, clientX: number, id = 1) => target.dispatchEvent(new PointerEvent(type, {
    pointerId: id, pointerType: 'pen', bubbles: true, clientX, clientY: 20, cancelable: true, button: 0,
  }))
  const settle = () => new Promise(resolve => setTimeout(resolve, 0))
  try {
    await settle()
    pointer(knob, 'pointerdown', 20)
    pointer(document, 'pointermove', 24)
    pointer(document, 'pointerup', 24)
    expect(results).toEqual([])
    expect(paint).not.toHaveBeenCalled()

    pointer(knob, 'pointerdown', 20)
    pointer(document, 'pointermove', 100, 2)
    expect(paint).not.toHaveBeenCalled()
    pointer(document, 'pointermove', 80)
    pointer(document, 'pointercancel', 80)
    expect(paint).toHaveBeenCalledWith(knob, { x: 80, y: 20 })
    expect(warmAudio).not.toHaveBeenCalled()

    pointer(knob, 'pointerdown', 20)
    pointer(document, 'pointermove', 110)
    stage.dataset.earlyStep = '5'
    pointer(document, 'pointerup', 125)
    await settle()
    expect(results).toEqual([{ x: 125, step: 5 }])
    expect(warmAudio).toHaveBeenCalledOnce()
  } finally {
    await Effect.runPromise(Fiber.interrupt(fiber))
    stage.remove()
  }
  expect(clear).toHaveBeenCalled()
})
