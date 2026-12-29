import { Effect, Fiber, Stream } from 'effect'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { warmAudio } from '../audio'
import { stopPhonicsAudio } from './phonicsAudio'
import { mountReels } from './soundSwapInput'

vi.mock('../audio', () => ({ warmAudio: vi.fn() }))
vi.mock('./phonicsAudio', () => ({ stopPhonicsAudio: vi.fn() }))

const tick = () => new Promise(resolve => setTimeout(resolve, 0))
const fixture = async () => {
  const root = document.createElement('div')
  root.dataset.swapRevision = '7'
  root.dataset.selected = '0'
  root.innerHTML = `
    <button data-swap-cell="0">c</button><button data-swap-cell="1">o</button>
    <button data-choice="shot"><span>sh</span></button><button data-choice="dot">d</button>`
  document.body.append(root)
  const cell = root.querySelector<HTMLElement>('[data-swap-cell="0"]')!
  const otherCell = root.querySelector<HTMLElement>('[data-swap-cell="1"]')!
  const chip = root.querySelector<HTMLElement>('[data-choice="shot"]')!
  const other = root.querySelector<HTMLElement>('[data-choice="dot"]')!
  vi.spyOn(cell, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 40, 60, 60))
  vi.spyOn(otherCell, 'getBoundingClientRect').mockReturnValue(new DOMRect(200, 40, 60, 60))
  const messages: { revision: number; slot: number; text: string }[] = []
  const stream = mountReels((revision, slot, text) => ({ revision, slot, text }))(root)
  const fiber = Effect.runFork(Stream.runForEach(stream, message => Effect.sync(() => { messages.push(message) })))
  const unmount = () => Effect.runPromise(Fiber.interrupt(fiber))
  onTestFinished(async () => {
    await unmount()
    root.remove()
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })
  await tick()
  return { root, chip, other, cell, messages, unmount }
}

const pointer = (target: EventTarget, type: string, id: number, y: number, x = 130, pointerType = 'mouse', button = 0) => {
  const event = new PointerEvent(type, {
    bubbles: true, cancelable: true, pointerId: id, pointerType, button, clientX: x, clientY: y,
  })
  target.dispatchEvent(event)
  return event
}
const touch = (target: Element, type: string, id: number, y: number) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const point = { identifier: id, target, clientX: 130, clientY: y }
  Object.defineProperty(event, 'changedTouches', { value: [point] })
  target.dispatchEvent(event)
  return event
}
const click = (target: Element, detail: number) =>
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))

describe('Sound Swap reel controls', () => {
  it('moves a chip by its nested label, swaps on release, and filters only the compatibility click', async () => {
    const { chip, other, cell, messages } = await fixture()
    const activated = vi.fn()
    chip.addEventListener('click', activated)
    pointer(chip.firstElementChild!, 'pointerdown', 1, 200)
    cell.dispatchEvent(new FocusEvent('blur', { bubbles: false }))
    expect(pointer(document, 'pointermove', 1, 110).defaultPrevented).toBe(true)
    expect(chip.hasAttribute('data-pulled')).toBe(true)
    expect(chip.style.transform).toContain('-90px')
    expect(warmAudio).not.toHaveBeenCalled()
    // A child can land slightly outside the edge of the selected cell.
    expect(pointer(document, 'pointerup', 1, 105).defaultPrevented).toBe(true)
    expect(warmAudio).toHaveBeenCalledOnce()
    expect(chip.hasAttribute('data-pulled')).toBe(false)
    expect(chip.style.transform).toBe('')
    expect(click(chip, 1)).toBe(false)
    expect(activated).not.toHaveBeenCalled()
    expect(click(other, 1)).toBe(true)
    expect(click(chip, 0)).toBe(true)
    expect(activated).toHaveBeenCalledOnce()
    pointer(document, 'pointerup', 1, 70)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'shot' }])
  })

  it('suppresses a zero-detail Pencil click after a missed drop while still accepting keyboard clicks', async () => {
    const { chip, messages } = await fixture()
    pointer(chip, 'pointerdown', 12, 200, 130, 'pen')
    pointer(document, 'pointerup', 12, 70, 230, 'pen')
    expect(pointer(chip, 'click', 12, 70, 230, 'pen').defaultPrevented).toBe(true)
    expect(click(chip, 0)).toBe(true)
    expect(messages).toEqual([])
  })

  it('cancels a drag without committing and allows the next small movement to remain a tap', async () => {
    const { chip, messages } = await fixture()
    pointer(chip, 'pointerdown', 7, 200)
    pointer(document, 'pointermove', 7, 70)
    pointer(document, 'pointercancel', 7, 70)
    pointer(document, 'pointerup', 7, 70)
    expect(chip.style.transform).toBe('')
    expect(click(chip, 1)).toBe(false)
    pointer(chip, 'pointerdown', 8, 200)
    expect(pointer(document, 'pointermove', 8, 194).defaultPrevented).toBe(false)
    expect(pointer(document, 'pointerup', 8, 195).defaultPrevented).toBe(false)
    expect(click(chip, 1)).toBe(true)
    await tick()
    expect(messages).toEqual([])
    expect(warmAudio).not.toHaveBeenCalled()
  })

  it.each(['touch', 'pen'])('deduplicates a %s pointer and native touch reporting the same drag', async pointerType => {
    const { chip, messages } = await fixture()
    pointer(chip, 'pointerdown', 9, 200, 130, pointerType)
    touch(chip, 'touchstart', -4, 200)
    pointer(document, 'pointermove', 9, 70, 130, pointerType)
    touch(chip, 'touchmove', -4, 70)
    expect(chip.hasAttribute('data-pulled')).toBe(true)
    expect(warmAudio).not.toHaveBeenCalled()
    pointer(document, 'pointerup', 9, 70, 130, pointerType)
    touch(chip, 'touchend', -4, 70)
    expect(click(chip, 1)).toBe(false)
    expect(chip.style.transform).toBe('')
    await tick()
    expect(warmAudio).toHaveBeenCalledOnce()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'shot' }])
  })

  it('tracks native touch drags independently while a finger rests on the background', async () => {
    const { root, chip, other, messages } = await fixture()
    touch(root, 'touchstart', 1, 240)
    touch(chip, 'touchstart', 2, 200)
    touch(other, 'touchstart', 3, 200)
    expect(touch(chip, 'touchmove', 2, 70).defaultPrevented).toBe(true)
    expect(touch(other, 'touchmove', 3, 70).defaultPrevented).toBe(true)
    touch(chip, 'touchcancel', 2, 70)
    expect(chip.style.transform).toBe('')
    expect(other.hasAttribute('data-pulled')).toBe(true)
    touch(chip, 'touchend', 2, 70)
    expect(warmAudio).not.toHaveBeenCalled()
    expect(touch(other, 'touchend', 3, 70).defaultPrevented).toBe(true)
    touch(root, 'touchend', 1, 70)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'dot' }])
    expect(warmAudio).toHaveBeenCalledOnce()
  })

  it('ignores non-choice starts, secondary buttons, wrong cells, and missing or unmeasurable cells', async () => {
    const { chip, cell, messages } = await fixture()
    pointer(cell, 'pointerdown', 1, 200)
    pointer(document, 'pointerup', 1, 70)
    pointer(chip, 'pointerdown', 2, 200, 130, 'mouse', 2)
    pointer(document, 'pointerup', 2, 70)
    pointer(chip, 'pointerdown', 3, 200)
    pointer(document, 'pointerup', 3, 70, 230)
    expect(click(chip, 1)).toBe(false)
    vi.mocked(cell.getBoundingClientRect).mockReturnValue(new DOMRect(130, 70, 0, 0))
    pointer(chip, 'pointerdown', 4, 200)
    pointer(document, 'pointerup', 4, 70)
    cell.remove()
    pointer(chip, 'pointerdown', 5, 200)
    pointer(document, 'pointerup', 5, 70)
    await tick()
    expect(messages).toEqual([])
    expect(warmAudio).not.toHaveBeenCalled()
  })

  it.each(['revision', 'chip', 'root', 'blur'])('rejects late releases after a change to %s', async reason => {
    const { root, chip, messages } = await fixture()
    pointer(chip, 'pointerdown', 1, 200)
    pointer(document, 'pointermove', 1, 70)
    if (reason === 'revision') root.dataset.swapRevision = '8'
    if (reason === 'chip') chip.remove()
    if (reason === 'root') root.remove()
    if (reason === 'blur') window.dispatchEvent(new Event('blur'))
    pointer(document, 'pointerup', 1, 70)
    expect(chip.style.transform).toBe('')
    await tick()
    expect(messages).toEqual([])
    expect(warmAudio).not.toHaveBeenCalled()
  })

  it('clears active pulls, stops audio, and removes handlers when unmounted', async () => {
    const { root, chip, other, unmount, messages } = await fixture()
    pointer(chip, 'pointerdown', 1, 200)
    pointer(document, 'pointermove', 1, 70)
    touch(other, 'touchstart', 2, 200)
    touch(other, 'touchmove', 2, 70)
    await unmount()
    expect(stopPhonicsAudio).toHaveBeenCalledExactlyOnceWith(root)
    expect(root.querySelector('[data-pulled]')).toBeNull()
    expect(chip.style.transform).toBe('')
    expect(other.style.transform).toBe('')
    pointer(document, 'pointerup', 1, 70)
    touch(other, 'touchend', 2, 70)
    pointer(chip, 'pointerdown', 3, 200)
    pointer(document, 'pointerup', 3, 70)
    expect(click(other, 1)).toBe(true)
    await tick()
    expect(messages).toEqual([])
    expect(warmAudio).not.toHaveBeenCalled()
  })
})
