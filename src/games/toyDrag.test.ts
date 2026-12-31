import { Effect, Fiber, Stream } from 'effect'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { warmAudio } from '../audio'
import { multitouchClickStream } from '../multitouch'
import { type Drop, toyDrag } from './toyDrag'

vi.mock('../audio', () => ({ warmAudio: vi.fn() }))

const tick = () => new Promise(resolve => setTimeout(resolve, 0))
const fixture = async (tongue = false, hand = false) => {
  const root = document.createElement('main')
  root.dataset.playToken = '5'
  root.innerHTML = `
    <button data-piece="3" data-place="-1" data-multitouch-click><span>item</span></button>
    <div data-drop-area>
      <button data-port="0" data-piece="1" data-place="0" data-multitouch-click>target</button>
      <div data-port="1"></div>
    </div>`
  document.body.append(root)
  const piece = root.querySelector<HTMLButtonElement>('[data-piece="3"]')!
  const label = piece.firstElementChild!
  const target = root.querySelector<HTMLButtonElement>('[data-port]')!
  const area = target.parentElement!
  if (tongue) {
    label.innerHTML = '<span data-tongue></span>'
    piece.dataset.place = '1'
  }
  const cancel = vi.fn()
  const demonstrate = vi.fn(() => ({ cancel }))
  if (hand) {
    const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
    guide.classList.add('toy-hand')
    Object.defineProperty(guide, 'animate', { value: demonstrate })
    root.append(guide)
    piece.setAttribute('data-example', '')
    target.setAttribute('data-example-target', '')
    vi.spyOn(piece, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 240, 90, 80))
  }
  vi.spyOn(area, 'getBoundingClientRect').mockReturnValue(new DOMRect(20, 40, 320, 180))
  vi.spyOn(target, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 60, 90, 60))
  vi.spyOn(target.nextElementSibling!, 'getBoundingClientRect').mockReturnValue(new DOMRect(30, 130, 90, 60))
  vi.spyOn(document, 'elementFromPoint').mockReturnValue(label)
  const moves: Drop[] = []
  const tapped = vi.fn()
  const leave = vi.fn()
  piece.addEventListener('click', tapped)
  const taps = Effect.runFork(Stream.runDrain(multitouchClickStream(root)))
  const stream = toyDrag(move => move, leave)(root)
  const fiber = Effect.runFork(Stream.runForEach(stream, msg => Effect.sync(() => { moves.push(msg) })))
  const unmount = () => Effect.runPromise(Fiber.interrupt(fiber))
  onTestFinished(async () => {
    await unmount()
    await Effect.runPromise(Fiber.interrupt(taps))
    root.remove()
    vi.useRealTimers()
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })
  if (vi.isFakeTimers()) await vi.advanceTimersByTimeAsync(1)
  else await tick()
  return { root, piece, label, target, tapped, moves, unmount, leave, demonstrate, cancel }
}

const pointer = (on: EventTarget, type: string, y: number, pointerType = 'mouse', x = 65) => {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 7, pointerType, button: 0, clientX: x, clientY: y })
  on.dispatchEvent(event)
  return event
}
const touch = (target: Element, type: string, y: number, identifier = -1) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'changedTouches', { value: [{ identifier, target, clientX: 65, clientY: y }] })
  target.dispatchEvent(event)
  return event
}
const compat = (el: Element, detail = 1) =>
  el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))

describe('shared bus and puppet gestures', () => {
  it('demonstrates one real path after a pause without making a move and stops on input', async () => {
    vi.useFakeTimers()
    const { label, demonstrate, cancel, moves } = await fixture(false, true)
    await vi.advanceTimersByTimeAsync(3500)
    expect(demonstrate).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(500)
    expect(demonstrate).toHaveBeenCalledOnce()
    expect(moves).toEqual([])
    expect(warmAudio).not.toHaveBeenCalled()
    pointer(label, 'pointerdown', 320)
    expect(cancel).toHaveBeenCalledOnce()
  })

  it.each(['keyboard', 'touch', 'click', 'leave', 'reduce'])('skips the guide on %s', async how => {
    vi.useFakeTimers()
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    vi.spyOn(query, 'matches', 'get').mockReturnValue(how === 'reduce')
    vi.spyOn(window, 'matchMedia').mockReturnValue(query)
    const { root, demonstrate, unmount } = await fixture(false, true)
    if (how === 'keyboard') root.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }))
    if (how === 'touch') touch(root, 'touchstart', 230)
    if (how === 'click') root.click()
    if (how === 'leave') await unmount()
    await vi.advanceTimersByTimeAsync(4500)
    expect(demonstrate).not.toHaveBeenCalled()
  })

  it('drags from a child over the entire bus, survives focus changes, commits once on release and ignores the follow-up click', async () => {
    const { label, piece, target, tapped, moves } = await fixture()
    const capture = vi.spyOn(piece, 'setPointerCapture').mockImplementation(() => {})
    const release = vi.spyOn(piece, 'releasePointerCapture').mockImplementation(() => {})
    pointer(label, 'pointerdown', 320)
    target.dispatchEvent(new FocusEvent('blur'))
    pointer(document, 'pointermove', 90)
    expect(target.hasAttribute('data-over')).toBe(true)
    expect(piece.hasAttribute('data-held')).toBe(true)
    expect(capture).toHaveBeenCalledWith(7)
    expect(warmAudio).not.toHaveBeenCalled()
    expect(moves).toEqual([])
    pointer(document, 'pointerup', 206, 'mouse', 276)
    compat(piece)
    await tick()
    expect(moves).toEqual([{ revision: 5, piece: 3, from: -1, target: 1 }])
    expect(warmAudio).toHaveBeenCalledOnce()
    expect(tapped).not.toHaveBeenCalled()
    expect(target.hasAttribute('data-over')).toBe(false)
    expect(piece.hasAttribute('data-held')).toBe(false)
    expect(release).toHaveBeenCalledWith(7)
    compat(piece, 0)
    expect(tapped).toHaveBeenCalledOnce()
  })

  it('adopts a native touch after pointerdown and keeps the tongue working across a lost WebKit pointer', async () => {
    const { root, label, piece, target, tapped, moves } = await fixture(true)
    touch(root, 'touchstart', 10, 18)
    pointer(label, 'pointerdown', 320, 'touch')
    touch(label, 'touchstart', 320)
    pointer(label, 'pointercancel', 318, 'touch')
    expect(touch(label, 'touchmove', 98).defaultPrevented).toBe(true)
    const tongue = label.firstElementChild! as HTMLElement
    expect(tongue.style.width).not.toBe('')
    expect(tongue.style.transform).toContain('rotate')
    expect(target.hasAttribute('data-over')).toBe(true)
    expect(warmAudio).not.toHaveBeenCalled()
    touch(label, 'touchend', 98)
    compat(piece)
    touch(root, 'touchend', 10, 18)
    await tick()
    expect(tongue.style.width).toBe('')
    expect(tongue.style.transform).toBe('')
    expect(moves).toEqual([{ revision: 5, from: 1, target: 0, piece: 3 }])
    expect(tapped).not.toHaveBeenCalled()
    expect(warmAudio).toHaveBeenCalledOnce()
  })

  it('a second-finger tap amid a background contact activates once through the shared app handler', async () => {
    const { root, label, piece, moves, tapped } = await fixture()
    touch(root, 'touchstart', 40, 2)
    touch(label, 'touchstart', 320)
    pointer(label, 'pointerdown', 320, 'touch')
    touch(label, 'touchmove', 314)
    pointer(label, 'pointerup', 314, 'touch')
    touch(label, 'touchend', 314)
    compat(piece)
    touch(root, 'touchend', 40, 2)
    await tick()
    expect(moves).toEqual([])
    expect(tapped).toHaveBeenCalledOnce()
    expect(warmAudio).toHaveBeenCalledOnce()
  })

  it('cancels a drag on loss of focus, stale revision, native cancellation or unmount', async () => {
    const { root, piece, label, target, moves, unmount, leave } = await fixture()
    for (const cancel of ['blur', 'increment', 'cancel', 'touch', 'unmount']) {
      if (cancel === 'touch') {
        touch(label, 'touchstart', 320)
        touch(label, 'touchmove', 90)
      } else {
        pointer(label, 'pointerdown', 320)
        pointer(document, 'pointermove', 90)
      }
      expect(piece.hasAttribute('data-held')).toBe(true)
      if (cancel === 'blur') window.dispatchEvent(new FocusEvent('blur'))
      if (cancel === 'increment') { root.dataset.playToken = '6'; await tick() }
      if (cancel === 'cancel') pointer(document, 'pointercancel', 90)
      if (cancel === 'touch') touch(label, 'touchcancel', 90)
      if (cancel === 'unmount') await unmount()
      expect(target.hasAttribute('data-over')).toBe(false)
      expect(piece.hasAttribute('data-held')).toBe(false)
      pointer(document, 'pointerup', 90)
    }
    pointer(label, 'pointerdown', 320)
    pointer(document, 'pointerup', 90)
    await tick()
    expect(leave).toHaveBeenCalledExactlyOnceWith(root)
    expect(warmAudio).not.toHaveBeenCalled()
    expect(moves).toEqual([])
  })

  it('allows near misses, rejects a disabled port, distant drops and locked play', async () => {
    const { root, label, moves, target } = await fixture(true)
    target.disabled = true
    pointer(label, 'pointerdown', 320)
    pointer(document, 'pointerup', 90)
    target.disabled = false
    pointer(label, 'pointerdown', 320)
    pointer(document, 'pointerup', 23)
    root.setAttribute('aria-busy', 'true')
    pointer(label, 'pointerdown', 320)
    pointer(document, 'pointerup', 98)
    root.setAttribute('aria-busy', 'false')
    pointer(label, 'pointerdown', 320, 'pen')
    pointer(document, 'pointerup', 45, 'pen')
    await tick()
    expect(moves).toEqual([{ revision: 5, from: 1, target: 0, piece: 3 }])
  })
})
