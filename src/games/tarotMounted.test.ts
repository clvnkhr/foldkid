import { Effect, Fiber } from 'effect'
import { Runtime } from 'foldkit'
import { expect, it, vi } from 'vitest'
import * as Main from '../main'

it('runs Tarot through the application runtime and actual deck and mode controls', async () => {
  const container = document.createElement('div')
  container.id = 'tarot-mounted-test'
  document.body.append(container)
  let closing = false
  const drawRequests: number[] = []
  const runtime = Runtime.makeProgram({
    Model: Main.Model,
    init: () => [{ ...Main.init()[0], muted: true, language: 'en' as const }, []],
    update: (model: Main.Model, message: Main.Message) => {
      if (message._tag === 'TarotDrawRequested') drawRequests.push(message.token)
      return Main.update(model, message)
    },
    view: model => closing ? { title: '', body: null } : Main.view(model),
    container,
    devTools: false,
  })
  const fiber = Effect.runFork(runtime.start())
  const button = (selector: string): HTMLButtonElement => document.querySelector<HTMLButtonElement>(selector)!
  const wait = (condition: () => boolean) => vi.waitFor(() => expect(condition(), condition.toString()).toBe(true), { timeout: 1500, interval: 10 })
  const pointer = (target: EventTarget, type: string, pointerId = 9, clientX = 20, clientY = 30, timeStamp = 100): void => {
    const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId, pointerType: 'touch', button: 0, isPrimary: true, clientX, clientY })
    Object.defineProperty(event, 'timeStamp', { value: timeStamp })
    target.dispatchEvent(event)
  }
  type Contact = Pick<Touch, 'target' | 'identifier' | 'clientX' | 'clientY'>
  const touchList = (contacts: readonly Contact[]) => ({ length: contacts.length, item: (index: number) => contacts[index] ?? null })
  const touch = (type: string, target: Element, identifier: number, clientX: number, clientY: number, timeStamp: number): void => {
    const contact = { target, identifier, clientX, clientY }
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperties(event, {
      changedTouches: { value: touchList([contact]) },
      touches: { value: touchList(type === 'touchend' || type === 'touchcancel' ? [] : [contact]) },
      timeStamp: { value: timeStamp },
    })
    target.dispatchEvent(event)
  }
  const compatibilityClick = (target: Element): void => {
    target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }))
  }
  const pileCount = (count: string) => document.querySelector('.tarot-pile-count')?.textContent === count
  try {
    await wait(() => !!button('.game-card[aria-label="Tarot Tales"]'))
    button('.game-card[aria-label="Tarot Tales"]').click()
    await wait(() => !!button('.tarot-deck'))
    const deck = button('.tarot-deck')
    // The native click must work even on the frame before the gesture stream acquires its listeners.
    deck.click()
    await wait(() => pileCount('1 / 1'))
    const backArt = deck.querySelector('.tarot-deck-back svg rect')!
    expect(backArt).toBeInstanceOf(SVGElement)
    // Native input may land on a decorative descendant and report different
    // coordinates and timestamps from the paired pointer event.
    pointer(backArt, 'pointerdown', 9, 20, 30, 100)
    touch('touchstart', backArt, 7, 26, 34, 190)
    pointer(backArt, 'pointercancel', 9, 26, 34, 210)
    touch('touchmove', backArt, 7, 90, 34, 230)
    expect(deck.style.getPropertyValue('--tarot-drag-x')).not.toBe('')
    touch('touchend', backArt, 7, 90, 34, 250)
    await wait(() => pileCount('2 / 2'))
    compatibilityClick(backArt)

    // Native-first ordering can also lose touchend. Pointer release still
    // completes exactly once, and a delayed touchend must not draw again.
    touch('touchstart', backArt, 8, 20, 30, 300)
    pointer(backArt, 'pointerdown', 10, 26, 34, 370)
    pointer(backArt, 'pointerup', 10, 70, 34, 400)
    await wait(() => pileCount('3 / 3'))
    touch('touchend', backArt, 8, 70, 34, 420)
    compatibilityClick(backArt)

    // A physical click is also a usable fallback for a missing release.
    pointer(backArt, 'pointerdown', 11, 20, 30, 500)
    deck.click()
    compatibilityClick(backArt)
    await wait(() => pileCount('4 / 4'))
    pointer(backArt, 'pointerup', 11, 20, 30, 530)
    compatibilityClick(backArt)

    // The separate draw control remains usable even during deck click
    // deduplication, independently of the gesture handler.
    const draw = button('.tarot-pull-hint')
    expect(draw.textContent).toContain('Draw a card')
    expect(draw.disabled).toBe(false)
    draw.click()
    await wait(() => pileCount('5 / 5'))
    const hitTest = vi.spyOn(document, 'elementFromPoint').mockReturnValue(draw)
    try {
      touch('touchstart', draw, 12, 20, 30, 600)
      touch('touchend', draw, 12, 20, 30, 650)
      await wait(() => pileCount('6 / 6'))
    } finally { hitTest.mockRestore() }
    expect(drawRequests).toHaveLength(6)
    button('.tarot-history').click()
    await wait(() => pileCount('5 / 6'))
    button('.tarot-mode[aria-pressed="false"]').click()
    await wait(() => !!document.querySelector('.tarot-spread'))
    for (let index = 0; index < 3; index++) {
      pointer(button('.tarot-deck'), 'pointerdown')
      pointer(document, 'pointerup')
      await wait(() => document.querySelectorAll('.tarot-slot-card:not(.tarot-slot-card--pending)').length === index + 1)
    }
    expect(button('.tarot-deck').disabled).toBe(true)
    expect(button('.tarot-pull-hint').disabled).toBe(true)
    expect(drawRequests).toHaveLength(9)
    button('.tarot-next').click()
    await wait(() => !button('.tarot-deck').disabled)
    expect(button('.tarot-pull-hint').disabled).toBe(false)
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
