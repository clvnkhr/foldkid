import { Effect, Fiber } from 'effect'
import { Runtime } from 'foldkit'
import { expect, it, vi } from 'vitest'
import * as Main from '../main'

it('runs Tarot through the application runtime and actual deck and mode controls', async () => {
  const container = document.createElement('div')
  container.id = 'tarot-mounted-test'
  document.body.append(container)
  let closing = false
  const runtime = Runtime.makeProgram({
    Model: Main.Model,
    init: () => [{ ...Main.init()[0], muted: true, language: 'en' as const }, []],
    update: Main.update,
    view: model => closing ? { title: '', body: null } : Main.view(model),
    container,
    devTools: false,
  })
  const fiber = Effect.runFork(runtime.start())
  const button = (selector: string): HTMLButtonElement => document.querySelector<HTMLButtonElement>(selector)!
  const wait = (condition: () => boolean) => vi.waitFor(() => expect(condition(), condition.toString()).toBe(true), { timeout: 1500, interval: 10 })
  const pointer = (target: EventTarget, type: string): void => {
    target.dispatchEvent(new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, pointerType: 'touch', button: 0, clientX: 20, clientY: 30 }))
  }
  try {
    await wait(() => !!button('.game-card[aria-label="Tarot Tales"]'))
    button('.game-card[aria-label="Tarot Tales"]').click()
    await wait(() => !!button('.tarot-deck'))
    const deck = button('.tarot-deck')
    // The native click must work even on the frame before the gesture stream acquires its listeners.
    deck.click()
    await wait(() => document.querySelector('.tarot-pile-count')?.textContent === '1 / 1')
    pointer(deck, 'pointerdown')
    const start = new Event('touchstart', { bubbles: true, cancelable: true })
    Object.assign(start, { changedTouches: [{ identifier: 7, clientX: 20, clientY: 30 }] })
    deck.dispatchEvent(start)
    pointer(document, 'pointerup') // WebKit may omit the paired native touchend.
    deck.click() // Ignore the compatibility click that follows the release.
    await wait(() => document.querySelector('.tarot-pile-count')?.textContent === '2 / 2')
    button('.tarot-history').click()
    await wait(() => document.querySelector('.tarot-pile-count')?.textContent === '1 / 2')
    button('.tarot-mode[aria-pressed="false"]').click()
    await wait(() => !!document.querySelector('.tarot-spread'))
    for (let index = 0; index < 3; index++) {
      pointer(button('.tarot-deck'), 'pointerdown')
      pointer(document, 'pointerup')
      await wait(() => document.querySelectorAll('.tarot-slot-card:not(.tarot-slot-card--pending)').length === index + 1)
    }
    expect(button('.tarot-deck').disabled).toBe(true)
    button('.tarot-next').click()
    await wait(() => !button('.tarot-deck').disabled)
    expect(document.querySelectorAll('.tarot-slot-card')).toHaveLength(0)
  } finally {
    closing = true
    button('.nav-right .back-btn')?.click()
    try { await wait(() => !document.querySelector('.app')) } finally {
      await Effect.runPromise(Fiber.interrupt(fiber))
      container.remove()
    }
  }
})
