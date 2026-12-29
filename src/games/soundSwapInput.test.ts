import { Effect, Fiber, Stream } from 'effect'
import { describe, expect, it, onTestFinished, vi } from 'vitest'
import { warmAudio } from '../audio'
import { multitouchClickStream } from '../multitouch'
import { stopPhonicsAudio } from './phonicsAudio'
import { mountReels } from './soundSwapInput'

vi.mock('../audio', () => ({ warmAudio: vi.fn() }))
vi.mock('./phonicsAudio', () => ({ stopPhonicsAudio: vi.fn() }))

const tick = () => new Promise(resolve => setTimeout(resolve, 0))
const fixture = async (shared = false) => {
  const root = document.createElement('div')
  root.dataset.swapRevision = '7'
  root.dataset.current = 'cot'
  root.setAttribute('aria-busy', 'false')
  root.innerHTML = `
    <div data-swap-cell="0" data-wheel="cot dot got hot bot">
      <button data-multitouch-click data-step="-1">b</button>
      <button data-multitouch-click data-step="0"><span>c</span></button>
      <button data-multitouch-click data-step="1">d</button>
    </div>`
  document.body.append(root)
  const lane = root.querySelector<HTMLElement>('[data-swap-cell]')!
  const center = root.querySelector<HTMLButtonElement>('[data-step="0"]')!
  const next = root.querySelector<HTMLButtonElement>('[data-step="1"]')!
  vi.spyOn(lane, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 100, 60, 200))
  vi.spyOn(document, 'elementFromPoint').mockImplementation((_x, y) => y > 236 ? next : center)
  const messages: { revision: number; slot: number; text: string }[] = []
  const clicks = shared && Effect.runFork(Stream.runDrain(multitouchClickStream(root)))
  const stream = mountReels((revision, slot, text) => ({ revision, slot, text }))(root)
  const fiber = Effect.runFork(Stream.runForEach(stream, message => Effect.sync(() => { messages.push(message) })))
  const unmount = () => Effect.runPromise(Fiber.interrupt(fiber))
  onTestFinished(async () => {
    await unmount()
    if (clicks) await Effect.runPromise(Fiber.interrupt(clicks))
    root.remove()
    vi.restoreAllMocks()
    vi.clearAllMocks()
  })
  await tick()
  return { root, lane, center, next, messages, unmount }
}

const pointer = (target: EventTarget, type: string, y: number, pointerType = 'mouse') => {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: 9, pointerType, button: 0, clientX: 130, clientY: y })
  target.dispatchEvent(event)
  return event
}
const touch = (target: Element, type: string, y: number, identifier = -4) => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  Object.defineProperty(event, 'changedTouches', { value: [{ identifier, target, clientX: 130, clientY: y }] })
  target.dispatchEvent(event)
  return event
}
const click = (target: Element, detail: number) =>
  target.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, detail }))

describe('Sound Swap wheels', () => {
  it('previews multiple steps from a nested label and commits the final word only on release', async () => {
    const { lane, center, messages } = await fixture()
    pointer(center.firstElementChild!, 'pointerdown', 200)
    center.dispatchEvent(new FocusEvent('blur'))
    pointer(document, 'pointermove', 56)
    expect(lane.hasAttribute('data-pulled')).toBe(true)
    expect(lane.style.getPropertyValue('--roll')).not.toBe('')
    expect(warmAudio).not.toHaveBeenCalled()
    expect(messages).toEqual([])
    pointer(document, 'pointerup', 56)
    expect(warmAudio).toHaveBeenCalledOnce()
    expect(lane.hasAttribute('data-pulled')).toBe(false)
    expect(lane.style.getPropertyValue('--roll')).toBe('')
    expect(click(center, 1)).toBe(false)
    expect(click(center, 0)).toBe(true)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'got' }])
  })

  it.each(['touch', 'pen'])('wraps backwards on a pointer-only %s release with no intermediate move', async kind => {
    const { center, messages } = await fixture()
    pointer(center, 'pointerdown', 200, kind)
    pointer(document, 'pointerup', 272, kind)
    if (kind === 'pen') expect(pointer(center, 'click', 272, kind).defaultPrevented).toBe(true)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'bot' }])
    expect(warmAudio).toHaveBeenCalledOnce()
  })

  it('keeps shared taps working with a resting finger and commits a paired swipe exactly once', async () => {
    const { root, center, next, messages } = await fixture(true)
    const taps = vi.fn()
    center.addEventListener('click', taps)
    next.addEventListener('click', taps)
    touch(root, 'touchstart', 400, 1)
    touch(center, 'touchstart', 200)
    touch(center, 'touchend', 212)
    click(center, 1)
    expect(taps).toHaveBeenCalledOnce()
    pointer(center, 'pointerdown', 200, 'touch')
    touch(center, 'touchstart', 200)
    pointer(document, 'pointermove', 128, 'touch')
    touch(center, 'touchmove', 128)
    pointer(document, 'pointerup', 128, 'touch')
    touch(center, 'touchend', 128)
    click(center, 1)
    expect(taps).toHaveBeenCalledOnce()
    touch(next, 'touchstart', 272, 2)
    touch(next, 'touchend', 272, 2)
    touch(root, 'touchend', 400, 1)
    await tick()
    expect(taps).toHaveBeenCalledTimes(2)
    expect(warmAudio).toHaveBeenCalledTimes(3)
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'dot' }])
  })

  it('cancels a native pull, ignores its late end and accepts a fresh swipe', async () => {
    const { center, lane, messages } = await fixture()
    touch(center, 'touchstart', 200)
    touch(center, 'touchmove', 128)
    expect(lane.hasAttribute('data-pulled')).toBe(true)
    touch(center, 'touchcancel', 128)
    touch(center, 'touchend', 128)
    expect(lane.hasAttribute('data-pulled')).toBe(false)
    expect(warmAudio).not.toHaveBeenCalled()
    touch(center, 'touchstart', 200)
    touch(center, 'touchend', 272)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'bot' }])
  })

  it('keeps the other lanes still during drag and snap, including with a second moving finger', async () => {
    const { root, center, lane, messages } = await fixture()
    const other = lane.cloneNode(true) as HTMLElement
    other.dataset.swapCell = '1'
    other.dataset.wheel = 'cot cat cut'
    root.append(other)
    vi.spyOn(other, 'getBoundingClientRect').mockReturnValue(new DOMRect(170, 100, 60, 200))
    const second = other.querySelector('button')!
    const frames = new Map<number, FrameRequestCallback>()
    vi.spyOn(window, 'requestAnimationFrame').mockImplementation(fn => { frames.set(1, fn); return 1 })
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(id => { frames.delete(id) })
    touch(center, 'touchstart', 200)
    touch(center, 'touchmove', 150)
    touch(second, 'touchstart', 200, 4)
    touch(second, 'touchmove', 130, 4)
    expect(other.style.getPropertyValue('--roll')).toBe('')
    expect(lane.style.getPropertyValue('--roll')).not.toBe('')
    touch(second, 'touchend', 130, 4)
    touch(center, 'touchend', 150)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'dot' }])
    root.dataset.moved = '0'
    root.dataset.swapRevision = '8'
    root.dataset.current = 'dot'
    lane.dataset.wheel = 'dot got hot bot cot'
    await tick()
    expect(Number(lane.style.getPropertyValue('--roll'))).toBeCloseTo(5 + 50 / 72 - 1)
    expect(other.style.getPropertyValue('--roll')).toBe('')
    frames.get(1)!(window.performance.now() + 500)
    expect(lane.style.getPropertyValue('--roll')).toBe('')
    expect(frames.size).toBe(0)
  })

  it('snaps back for a reversed drag and keeps a long pull on the sole alternative', async () => {
    const { center, lane, messages } = await fixture()
    pointer(center, 'pointerdown', 200)
    pointer(document, 'pointermove', 56)
    pointer(document, 'pointerup', 195)
    expect(warmAudio).not.toHaveBeenCalled()
    lane.dataset.wheel = 'cot dot'
    pointer(center, 'pointerdown', 200)
    pointer(document, 'pointerup', 56)
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'dot' }])
  })

  it('routes vertical arrow keys through the correct native step, leaving other keys alone', async () => {
    const { center, lane, next } = await fixture(true)
    const up = vi.fn()
    const down = vi.fn()
    lane.querySelector('[data-step="-1"]')!.addEventListener('click', up)
    next.addEventListener('click', down)
    const key = (key: string) => center.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }))
    expect(key('ArrowLeft')).toBe(true)
    expect(key('ArrowUp')).toBe(false)
    expect(key('ArrowDown')).toBe(false)
    next.disabled = true
    expect(key('ArrowDown')).toBe(true)
    expect(up).toHaveBeenCalledOnce()
    expect(down).toHaveBeenCalledOnce()
    expect(warmAudio).toHaveBeenCalledTimes(2)
  })

  it('commits with no animated tail under reduced motion', async () => {
    const { root, center, lane, messages } = await fixture()
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    Object.defineProperty(media, 'matches', { value: true })
    vi.spyOn(window, 'matchMedia').mockReturnValue(media)
    const frame = vi.spyOn(window, 'requestAnimationFrame')
    pointer(center, 'pointerdown', 200)
    pointer(document, 'pointerup', 142)
    root.dataset.moved = '0'
    root.dataset.current = 'dot'
    root.dataset.swapRevision = '8'
    lane.dataset.wheel = 'dot cot'
    await tick()
    expect(messages).toEqual([{ revision: 7, slot: 0, text: 'dot' }])
    expect(frame).not.toHaveBeenCalled()
    expect(lane.style.getPropertyValue('--roll')).toBe('')
  })

  it.each(['revision', 'locked', 'busy', 'cancel', 'blur', 'unmount'])('rejects a stale or unavailable release after %s', async reason => {
    const { root, lane, center, messages, unmount } = await fixture()
    if (reason === 'locked') lane.dataset.wheel = 'cot'
    if (reason === 'busy') root.setAttribute('aria-busy', 'true')
    pointer(center, 'pointerdown', 200)
    pointer(document, 'pointermove', 128)
    if (reason === 'revision') root.dataset.swapRevision = '8'
    if (reason === 'cancel') pointer(document, 'pointercancel', 128)
    if (reason === 'blur') window.dispatchEvent(new Event('blur'))
    if (reason === 'unmount') {
      await unmount()
      expect(stopPhonicsAudio).toHaveBeenCalledExactlyOnceWith(root)
      pointer(center, 'pointerdown', 200)
    }
    pointer(document, 'pointerup', 128)
    await tick()
    expect(lane.hasAttribute('data-pulled')).toBe(false)
    expect(lane.style.getPropertyValue('--roll')).toBe('')
    expect(messages).toEqual([])
    expect(warmAudio).not.toHaveBeenCalled()
  })
})
