import { Effect, Fiber, Stream } from 'effect'
import { Scene } from 'foldkit/test'
import { describe, expect, it, vi } from 'vitest'

import { arithmeticExpressionForSpeech } from '../arithmeticSpeech'
import { blockFillColor, CenterView, componentColor, componentOutlineColor, componentsFor, CountSpoken, DEFAULT_BREAK_SPEED, findClosestSnap, findOverlapSnap, init, joinEquation, labelPlacementFor, type Message, type Model, mountMagneticBlocks, RemoveBlock, removeBondsFor, SetBreakSpeed, snapTogether, SpawnBlocks, splitComponentAtBestBond, splitEquation, TappedGroup, update, view } from './magneticBlocks'
import { arrangeNextRectangle, centerMagneticView, factorRectangles, rectangleForGroup } from './magneticBlocksRectangles'
import { zoomAt } from './magneticBlocksGrid'

const pointerContact = (target: EventTarget, type: string, id: number, x: number, y: number, timeStamp: number, pointerType = 'touch', button = 0): void => {
  const event = new PointerEvent(type, { bubbles: true, cancelable: true, pointerId: id, pointerType, button, clientX: x, clientY: y })
  Object.defineProperty(event, 'timeStamp', { value: timeStamp })
  target.dispatchEvent(event)
}
const touchContact = (target: EventTarget, type: string, contacts: readonly { id: number; x: number; y: number; target: Element }[], timeStamp: number): void => {
  const event = new Event(type, { bubbles: true, cancelable: true })
  const touches = contacts.map(contact => ({ identifier: contact.id, clientX: contact.x, clientY: contact.y, target: contact.target }))
  Object.defineProperties(event, { changedTouches: { value: { length: touches.length, item: (index: number) => touches[index] ?? null } }, timeStamp: { value: timeStamp } })
  target.dispatchEvent(event)
}
const mountedBoard = async (received?: Message[]) => {
  const board = document.createElement('div')
  board.dataset.magneticMuted = received ? 'false' : 'true'
  board.getBoundingClientRect = () => new DOMRect(0, 0, 620, 420)
  board.setPointerCapture = vi.fn()
  board.hasPointerCapture = () => true
  board.releasePointerCapture = vi.fn()
  document.body.append(board)
  const random = vi.spyOn(Math, 'random').mockReturnValue(0.5)
  for (const [x, y] of [[100, 100], [250, 100], [500, 100], [100, 250], [300, 250], [500, 250], [100, 360], [300, 360]]) {
    random.mockReturnValueOnce((x! - 37.5) / 545)
    random.mockReturnValueOnce((y! - 37.5) / 345)
  }
  const fiber = Effect.runFork(Stream.runForEach(mountMagneticBlocks(board), message => Effect.sync(() => { received?.push(message) })))
  await vi.waitFor(() => expect(board.querySelectorAll('.magnetic-block')).toHaveLength(8))
  return { board, blocks: [...board.querySelectorAll<HTMLElement>('.magnetic-block')], cleanup: async () => { await Effect.runPromise(Fiber.interrupt(fiber)); board.remove(); random.mockRestore() } }
}

describe('Magnetic Blocks', () => {
  const blocks = [
    { id: 1, x: 60, y: 60 },
    { id: 2, x: 110, y: 60 },
    { id: 3, x: 160, y: 60 },
    { id: 4, x: 60, y: 160 },
  ]

  it('groups every block joined by a chain of magnetic bonds', () => {
    expect(componentsFor(blocks, [{ a: 1, b: 2 }, { a: 2, b: 3 }])).toEqual([
      [1, 2, 3],
      [4],
    ])
  })

  it('uses a colour based on the component size', () => {
    expect(Array.from({ length: 10 }, (_, index) => componentColor(index + 1))).toEqual([
      '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6',
      '#6366f1', '#a855f7', '#ec4899', '#94a3b8', '#f8fafc',
    ])
    expect(componentColor(11)).not.toBe(componentColor(1))
    expect(componentColor(18)).not.toBe(componentColor(8))
    expect(componentColor(100)).not.toBe(componentColor(10))
  })

  it('makes seven-block collections rainbow and outlines each tens group by its leading digit', () => {
    expect(Array.from({ length: 7 }, (_, index) => blockFillColor(7, index))).toEqual([
      '#ef4444', '#f97316', '#facc15', '#22c55e', '#3b82f6', '#6366f1', '#a855f7',
    ])
    expect(blockFillColor(6, 3)).toBe(componentColor(6))
    expect(componentOutlineColor(10)).toBe('#ef4444')
    expect(componentOutlineColor(19)).toBe('#ef4444')
    expect(componentOutlineColor(20)).toBe('#f97316')
    expect(componentOutlineColor(99)).toBe('#94a3b8')
    expect(componentOutlineColor(9)).toBeUndefined()
  })

  it('breaks only the bonds touching the fast-moving block', () => {
    expect(removeBondsFor([
      { a: 1, b: 2 },
      { a: 2, b: 3 },
      { a: 3, b: 4 },
    ], 2)).toEqual([{ a: 3, b: 4 }])
  })

  it('splits a connecting block into two collections instead of isolating it', () => {
    const line = Array.from({ length: 5 }, (_, index) => ({ id: index + 1, x: 50 + index * 50, y: 100 }))
    const split = splitComponentAtBestBond(line, [
      { a: 1, b: 2 },
      { a: 2, b: 3 },
      { a: 3, b: 4 },
      { a: 4, b: 5 },
    ], 2, 0, 0)

    expect(split?.draggedIds).toEqual([1, 2])
    expect(componentsFor(line, split?.bonds ?? [])).toEqual([[1, 2], [3, 4, 5]])
  })

  it('finds the nearest edge-to-edge snap and returns its joining bond', () => {
    const snap = findClosestSnap([
      { id: 1, x: 72, y: 100 },
      { id: 2, x: 150, y: 100 },
    ], [1], 50, 30, { width: 300, height: 250 })

    expect(snap).toMatchObject({
      dx: 28,
      dy: 0,
      bond: { a: 1, b: 2 },
    })
  })

  it('does not snap when the closest edge is too far away', () => {
    const snap = findClosestSnap([
      { id: 1, x: 60, y: 100 },
      { id: 2, x: 180, y: 100 },
    ], [1], 50, 30, { width: 300, height: 250 })

    expect(snap).toBeUndefined()
  })

  it('keeps another held shape as an obstacle without moving or joining it', () => {
    const board = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 172, y: 100 },
      { id: 3, x: 145, y: 140 },
    ]
    const snapped = snapTogether(board, [], [1], 50, 30, { width: 300, height: 250 }, 1, new Set([3]))
    expect(snapped.bonds).toEqual([])
    expect(snapped.joins).toEqual([])
    expect(board).toEqual([
      { id: 1, x: 100, y: 100 }, { id: 2, x: 172, y: 100 }, { id: 3, x: 145, y: 140 },
    ])

    const held = [{ id: 1, x: 100, y: 100 }, { id: 2, x: 150, y: 100 }]
    expect(snapTogether(held, [], [1], 50, 30, { width: 300, height: 250 }, 1, new Set([2])).joins).toEqual([])
  })

  it('always separates and joins overlapping blocks even outside the normal snap distance', () => {
    const overlapping = [
      { id: 1, x: 130, y: 100 },
      { id: 2, x: 150, y: 100 },
    ]
    const snapped = snapTogether(overlapping, [], [1], 50, 0, { width: 300, height: 250 })

    expect(snapped.ids).toHaveLength(2)
    expect(snapped.joins).toEqual([{ left: 1, right: 1, total: 2 }])
    expect(overlapping[0]).toMatchObject({ x: 100, y: 100 })
    expect(Math.abs(overlapping[0]!.x - overlapping[1]!.x) === 50
      || Math.abs(overlapping[0]!.y - overlapping[1]!.y) === 50).toBe(true)
    expect(Math.abs(overlapping[0]!.x - overlapping[1]!.x) < 50
      && Math.abs(overlapping[0]!.y - overlapping[1]!.y) < 50).toBe(false)
  })

  it('only ejects the held unit above 50% coverage and chooses its closest boundary edge', () => {
    expect(findOverlapSnap([
      { id: 1, x: 125, y: 100 },
      { id: 2, x: 150, y: 100 },
    ], [], [1], 50, { width: 300, height: 220 }, 1)).toBeUndefined()

    expect(findOverlapSnap([
      { id: 1, x: 126, y: 100 },
      { id: 2, x: 150, y: 100 },
    ], [], [1], 50, { width: 300, height: 220 }, 1)).toMatchObject({
      dx: -26,
      dy: 0,
      bond: { a: 1, b: 2 },
    })
  })

  it('does not eject a component when an unheld unit is covered', () => {
    const magneticBlocks = [
      { id: 1, x: 50, y: 100 },
      { id: 2, x: 100, y: 100 },
      { id: 3, x: 120, y: 100 },
    ]
    const bonds = [{ a: 1, b: 2 }]

    expect(findOverlapSnap(magneticBlocks, bonds, [1, 2], 50, { width: 300, height: 220 }, 1)).toBeUndefined()
    expect(findOverlapSnap(magneticBlocks, bonds, [1, 2], 50, { width: 300, height: 220 }, 2)).toBeDefined()
  })

  it('keeps a dropped unit block between two near-aligned unit blocks and joins all three', () => {
    const magneticBlocks = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 195, y: 102 },
      { id: 3, x: 148, y: 101 },
    ]
    const snapped = snapTogether(magneticBlocks, [], [3], 50, 23, { width: 300, height: 220 })

    expect(snapped.ids).toHaveLength(3)
    expect(magneticBlocks).toEqual([
      { id: 1, x: 98, y: 101 },
      { id: 2, x: 198, y: 101 },
      { id: 3, x: 148, y: 101 },
    ])
    expect(snapped.summands).toEqual([1, 1, 1])
  })

  it('perturbs whole joining components to bridge a two-plus-one-plus-one row', () => {
    const magneticBlocks = [
      { id: 1, x: 50, y: 100 },
      { id: 2, x: 100, y: 100 },
      { id: 3, x: 195, y: 102 },
      { id: 4, x: 148, y: 101 },
    ]
    const snapped = snapTogether(magneticBlocks, [{ a: 1, b: 2 }], [4], 50, 23, { width: 300, height: 220 })

    expect(snapped.ids).toHaveLength(4)
    expect(magneticBlocks).toEqual([
      { id: 1, x: 48, y: 101 },
      { id: 2, x: 98, y: 101 },
      { id: 3, x: 198, y: 101 },
      { id: 4, x: 148, y: 101 },
    ])
    expect(snapped.summands).toEqual([2, 1, 1])
  })

  it('does not eject a block from an empty enclosed space when it is not covered', () => {
    const ring = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 150, y: 100 },
      { id: 3, x: 200, y: 100 },
      { id: 4, x: 200, y: 150 },
      { id: 5, x: 200, y: 200 },
      { id: 6, x: 150, y: 200 },
      { id: 7, x: 100, y: 200 },
      { id: 8, x: 100, y: 150 },
      { id: 9, x: 150, y: 150 },
    ]
    const ringBonds = [
      { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 },
      { a: 5, b: 6 }, { a: 6, b: 7 }, { a: 7, b: 8 }, { a: 8, b: 1 },
    ]
    const snapped = snapTogether(ring, ringBonds, [9], 50, 0, { width: 350, height: 300 })
    const moved = ring.find(block => block.id === 9)!

    expect(snapped.ids).toHaveLength(9)
    expect(snapped.joins).toEqual([{ left: 1, right: 8, total: 9 }])
    expect(moved).toMatchObject({ x: 150, y: 150 })
    expect(ring.slice(0, 8).some(block =>
      (Math.abs(moved.x - block.x) === 50 && moved.y === block.y)
      || (Math.abs(moved.y - block.y) === 50 && moved.x === block.x))).toBe(true)
    expect(ring.slice(0, 8).every(block =>
      Math.abs(moved.x - block.x) >= 50 || Math.abs(moved.y - block.y) >= 50)).toBe(true)
  })

  it('keeps unusual attachments near an odd component boundary in place', () => {
    const hook = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 150, y: 100 },
      { id: 3, x: 200, y: 100 },
      { id: 4, x: 200, y: 150 },
      { id: 5, x: 200, y: 200 },
      { id: 6, x: 100, y: 150 },
    ]
    const snapped = snapTogether(hook, [
      { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 },
    ], [6], 50, 5, { width: 350, height: 300 })

    expect(hook[5]).toMatchObject({ x: 100, y: 150 })
    expect(snapped.joins).toEqual([{ left: 1, right: 5, total: 6 }])
  })

  it('allows a one-block attachment deep inside an open C-shaped well', () => {
    const deepC = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 150, y: 100 },
      { id: 3, x: 200, y: 100 },
      { id: 4, x: 250, y: 100 },
      { id: 5, x: 100, y: 150 },
      { id: 6, x: 100, y: 200 },
      { id: 7, x: 100, y: 250 },
      { id: 8, x: 100, y: 300 },
      { id: 9, x: 150, y: 300 },
      { id: 10, x: 200, y: 300 },
      { id: 11, x: 250, y: 300 },
      { id: 12, x: 150, y: 200 },
    ]
    const snapped = snapTogether(deepC, [
      { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 },
      { a: 1, b: 5 }, { a: 5, b: 6 }, { a: 6, b: 7 }, { a: 7, b: 8 },
      { a: 8, b: 9 }, { a: 9, b: 10 }, { a: 10, b: 11 },
    ], [12], 50, 5, { width: 400, height: 400 })

    expect(deepC[11]).toMatchObject({ x: 150, y: 200 })
    expect(snapped.joins).toEqual([{ left: 1, right: 11, total: 12 }])
  })

  it('keeps snapping until every touching component has joined the moving shape', () => {
    const magneticBlocks = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 150, y: 100 },
      { id: 3, x: 200, y: 100 },
      { id: 4, x: 260, y: 100 },
      { id: 5, x: 160, y: 150 },
    ]
    const snapped = snapTogether(magneticBlocks, [{ a: 1, b: 2 }, { a: 2, b: 3 }], [1, 2, 3], 50, 20, { width: 400, height: 300 })

    expect(componentsFor(magneticBlocks, snapped.bonds)[0]).toEqual(expect.arrayContaining([1, 2, 3, 4, 5]))
    expect(snapped.ids).toHaveLength(5)
    expect(snapped.joins).toEqual([
      { left: 3, right: 1, total: 4 },
      { left: 4, right: 1, total: 5 },
    ])
    expect(snapped.summands).toEqual([3, 1, 1])
  })

  it('orders up to four cascade summands by top-to-bottom, left-to-right screen position', () => {
    const magneticBlocks = [
      { id: 40, x: 250, y: 150 },
      { id: 11, x: 250, y: 100 }, { id: 12, x: 250, y: 50 },
      { id: 21, x: 200, y: 150 }, { id: 22, x: 150, y: 150 }, { id: 23, x: 100, y: 150 },
      { id: 31, x: 300, y: 150 }, { id: 32, x: 350, y: 150 }, { id: 33, x: 400, y: 150 }, { id: 34, x: 450, y: 150 },
    ]
    const snapped = snapTogether(magneticBlocks, [
      { a: 11, b: 12 },
      { a: 21, b: 22 }, { a: 22, b: 23 },
      { a: 31, b: 32 }, { a: 32, b: 33 }, { a: 33, b: 34 },
    ], [40], 50, 1, { width: 550, height: 300 })

    expect(snapped.summands).toEqual([2, 3, 1, 4])
    expect(joinEquation(snapped.summands)).toBe('2+3+1+4=10')
  })

  it('formats component-size arithmetic for joins and splits', () => {
    expect(joinEquation([3, 2])).toBe('3+2=5')
    expect(joinEquation([1, 1, 1])).toBe('1+1+1=3')
    expect(joinEquation([1, 2, 3, 4])).toBe('1+2+3+4=10')
    expect(splitEquation(5, 2)).toBe('5-2=3')
  })

  it('spells out arithmetic operators so speech voices do not skip minus', () => {
    expect(arithmeticExpressionForSpeech(joinEquation([3, 2]))).toBe('3 plus 2 equals 5')
    expect(arithmeticExpressionForSpeech(splitEquation(3, 1))).toBe('3 minus 1 equals 2')
    expect(arithmeticExpressionForSpeech(splitEquation(3, 1), 'fr')).toBe('3 moins 1 égal 2')
  })

  it('keeps a collection label on its outer boundary corner as blocks are added', () => {
    const pair = [
      { id: 1, x: 100, y: 100 },
      { id: 2, x: 150, y: 100 },
    ]
    const firstPlacement = labelPlacementFor(pair, [1, 2], 50)
    expect(firstPlacement).toEqual({ id: 1, corner: 'top-left' })

    const grown = [...pair, { id: 3, x: 200, y: 100 }]
    expect(labelPlacementFor(grown, [1, 2, 3], 50, firstPlacement)).toEqual(firstPlacement)
  })

  it('cycles through all factor pairs, keeping a rectangle connected and able to split', () => {
    const shapes = factorRectangles(6)
    expect(shapes).toEqual([
      { rows: 2, columns: 3 }, { rows: 3, columns: 2 },
      { rows: 1, columns: 6 }, { rows: 6, columns: 1 },
    ])
    const obstacle = { id: 6, x: 150, y: 100 }
    const group = [[0, 100], [50, 100], [100, 100], [100, 150], [100, 200], [150, 200]]
      .map(([x, y], id) => ({ id, x: x!, y: y! }))
    const ids = group.map(block => block.id)
    let arranged = group
    let bonds = [{ a: 0, b: 1 }, { a: 1, b: 2 }, { a: 2, b: 3 }, { a: 3, b: 4 }, { a: 4, b: 5 }]
    for (const { rows, columns } of [...shapes, shapes[0]!]) {
      const next = arrangeNextRectangle([...arranged, obstacle], bonds, ids, 50)!
      arranged = [...next.positions]
      bonds = [...next.bonds]
      expect(new Set(arranged.map(block => block.x)).size).toBe(columns)
      expect(new Set(arranged.map(block => block.y)).size).toBe(rows)
      expect(arranged.every(block => Math.abs(block.x - obstacle.x) >= 50 || Math.abs(block.y - obstacle.y) >= 50)).toBe(true)
      expect(componentsFor(arranged, bonds)).toEqual([expect.arrayContaining(ids)])
      for (const { a, b } of bonds) {
        const first = arranged.find(block => block.id === a)!
        const second = arranged.find(block => block.id === b)!
        expect(Math.abs(first.x - second.x) + Math.abs(first.y - second.y)).toBeCloseTo(50)
      }
      expect(splitComponentAtBestBond(arranged, bonds, arranged[0]!.id, -10, 0)).toBeDefined()
    }
  })

  it('fits far-apart blocks symmetrically in the viewport with a camera transform', () => {
    const blocks = [{ id: 1, x: -750, y: 250 }, { id: 2, x: 1850, y: -300 }]
    const { x, y, scale } = centerMagneticView(blocks, 50, { width: 300, height: 400 })
    expect(scale).toBeLessThan(1)
    expect(x + (-750 - 25) * scale).toBeCloseTo(24)
    expect(x + (1850 + 25) * scale).toBeCloseTo(276)
    expect(y + (250 - 300) / 2 * scale).toBeCloseTo(200)
    expect(blocks).toEqual([{ id: 1, x: -750, y: 250 }, { id: 2, x: 1850, y: -300 }])
  })

  it.each([[3, 6], [6, 3], [5, 5]])('recognizes a filled group with %i rows and %i columns', (rows, columns) => {
    const cell = 42
    const group = Array.from({ length: rows * columns }, (_, id) => ({
      id, x: -200.5 + (id % columns) * cell, y: 35.25 + Math.floor(id / columns) * cell,
    }))
    expect(rectangleForGroup(group, cell)).toEqual({ rows, columns })
    expect(rectangleForGroup(group.filter(block => block.id !== columns + 1), cell)).toBeUndefined()
  })

  it('creates initial blocks and adds another random batch when the spawn id changes', async () => {
    const board = document.createElement('div')
    board.setAttribute('data-magnetic-spawn-id', '0')
    board.setAttribute('data-magnetic-remove-id', '0')
    board.getBoundingClientRect = () => new DOMRect(0, 0, 620, 420)
    document.body.appendChild(board)

    const fiber = Effect.runFork(Stream.runDrain(mountMagneticBlocks(board)))
    await vi.waitFor(() => expect(board.querySelectorAll('.magnetic-block')).toHaveLength(8))
    const initialCount = board.querySelectorAll('.magnetic-block').length
    expect([...board.querySelectorAll('.magnetic-block-count')].map(el => el.textContent)).toEqual(new Array(initialCount).fill('1'))
    expect(board.querySelectorAll('.magnetic-block-face--visible')).toHaveLength(initialCount)
    expect(board.querySelectorAll('.magnetic-block-eye-white')).toHaveLength(initialCount * 2)
    expect(board.querySelectorAll('.magnetic-block-eye-pupil')).toHaveLength(initialCount * 2)
    board.setAttribute('data-magnetic-spawn-id', '1')
    await new Promise(resolve => setTimeout(resolve, 0))

    expect(initialCount).toBe(8)
    expect(board.querySelectorAll('.magnetic-block').length).toBeGreaterThan(initialCount)

    const afterSpawn = board.querySelectorAll('.magnetic-block').length
    board.setAttribute('data-magnetic-remove-id', '1')
    await new Promise(resolve => setTimeout(resolve, 0))
    expect(board.querySelectorAll('.magnetic-block').length).toBe(afterSpawn - 1)

    await Effect.runPromise(Fiber.interrupt(fiber))
    board.remove()
  })

  it('keeps adding complete batches on a full board without changing old block positions', async () => {
    const { board, blocks, cleanup } = await mountedBoard()
    const positions = blocks.map(block => block.style.transform)
    const world = board.querySelector<HTMLElement>('.magnetic-blocks-world')!
    try {
      for (let i = 1; i <= 20; i++) {
        board.dataset.magneticSpawnId = String(i)
        await new Promise(resolve => setTimeout(resolve, 0))
      }
      // With randomness fixed at .5 each press requests five blocks at the same point.
      const all = [...board.querySelectorAll<HTMLElement>('.magnetic-block')]
      expect(all).toHaveLength(108)
      expect(blocks.map(block => block.style.transform)).toEqual(positions)
      const [, x, y, scale] = world.style.transform.match(/translate3d\((.*)px, (.*)px, 0\) scale\((.*)\)/)!.map(Number)
      expect(scale).toBeLessThan(1)
      const points = all.map(block => {
        const [, left, top] = block.style.transform.match(/translate3d\((.*)px, (.*)px, 0\)/)!.map(Number)
        expect(left! * scale! + x!).toBeGreaterThanOrEqual(-.01)
        expect(top! * scale! + y!).toBeGreaterThanOrEqual(-.01)
        expect((left! + 75) * scale! + x!).toBeLessThanOrEqual(620.01)
        expect((top! + 75) * scale! + y!).toBeLessThanOrEqual(420.01)
        return { x: left!, y: top! }
      })
      for (const point of points) expect(points.some(other => other !== point &&
        Math.abs(point.x - other.x) < 74.99 && Math.abs(point.y - other.y) < 74.99)).toBe(false)
    } finally { await cleanup() }
  })

  it('exposes named zoom controls and keeps zoom separate from the center command', () => {
    const button = (name: string) => Scene.role('button', { name })
    const board = Scene.selector('.magnetic-blocks-board')
    Scene.scene({
      update: (model: Model, message: Message) => update(model, message, 'en', true, {}),
      view: (model: Model) => view(model, 'en', true, {}),
    }, Scene.with(init),
    Scene.Mount.resolve({ name: 'magneticBlocks' }, CountSpoken()),
    Scene.click(button('Zoom in')),
    Scene.expect(board).toHaveAttr('data-magnetic-zoom-steps', '1'),
    Scene.click(button('Zoom out')),
    Scene.expect(board).toHaveAttr('data-magnetic-zoom-steps', '0'),
    Scene.click(button('Center')),
    Scene.expect(board).toHaveAttr('data-magnetic-center-id', '1'),
    Scene.Command.expectNone())
  })

  it('keeps the zoom focus anchored, even when starting from a very distant fit', () => {
    const camera = { x: 150, y: -40, scale: .02 }
    const focus = { x: 50, y: 200 }
    expect(zoomAt(camera, .8, focus)).toEqual(camera)
    expect(zoomAt(camera, 1.25, focus)).toEqual({ x: 175, y: -100, scale: .025 })
    expect(zoomAt(camera, NaN, focus)).toBe(camera)
    expect(zoomAt(camera, 200, focus).scale).toBe(3)
  })

  it('zooms the numbered grid around the board center, then drags and joins at the new scale', async () => {
    const { board, blocks, cleanup } = await mountedBoard()
    const world = board.querySelector<HTMLElement>('.magnetic-blocks-world')!
    const grid = board.querySelector('.magnetic-blocks-grid')!
    const tick = (name: string, axis: string) => [...grid.querySelectorAll('text')].find(el =>
      el.getAttribute('text-anchor') === axis && el.textContent === name)!
    try {
      expect(grid.getAttribute('aria-hidden')).toBe('true')
      expect(tick('0', 'end').getAttribute('x')).toBe('302')
      expect(tick('1', 'middle').getAttribute('x')).toBe('385')
      expect(tick('1', 'end').getAttribute('y')).toBe('139')
      expect(tick('-1', 'end').getAttribute('y')).toBe('289')
      board.dataset.magneticZoomSteps = '1'
      await vi.waitFor(() => expect(world.style.transform).toBe('translate3d(-77.5px, -52.5px, 0) scale(1.25)'))
      expect(tick('0', 'end').getAttribute('x')).toBe('302')
      expect(tick('1', 'middle').getAttribute('x')).toBe('404')
      pointerContact(blocks[0]!, 'pointerdown', 1, 47.5, 72.5, 100)
      pointerContact(document, 'pointerup', 1, 141.25, 72.5, 300)
      expect(blocks[0]!.style.transform).toBe('translate3d(137.5px, 62.5px, 0)')
      expect(blocks[0]!.querySelector('.magnetic-block-count')?.textContent).toBe('2')
      board.dataset.magneticCenterId = '1'
      await vi.waitFor(() => expect(world.style.transform).toContain('scale(1)'))
      expect(blocks[0]!.style.transform).toBe('translate3d(137.5px, 62.5px, 0)')
    } finally { await cleanup() }
    expect(grid.isConnected).toBe(false)
  })

  it('pinches only on the background, then continues panning with the remaining touch', async () => {
    const { board, blocks, cleanup } = await mountedBoard()
    const world = board.querySelector<HTMLElement>('.magnetic-blocks-world')!
    const left = { id: 11, x: 200, y: 200, target: board }
    const right = { id: 12, x: 400, y: 200, target: board }
    const position = blocks[0]!.style.transform
    try {
      touchContact(board, 'touchstart', [left, right], 100)
      touchContact(document, 'touchmove', [{ ...right, x: 500 }], 150)
      expect(world.style.transform).toBe('translate3d(-100px, -100px, 0) scale(1.5)')
      touchContact(document, 'touchcancel', [right], 170)
      touchContact(document, 'touchmove', [{ ...left, x: 220, y: 230 }], 180)
      expect(world.style.transform).toBe('translate3d(-80px, -70px, 0) scale(1.5)')
      expect(board.classList.contains('magnetic-blocks-board--panning')).toBe(true)
      touchContact(document, 'touchend', [{ ...left, x: 220, y: 230 }], 190)
      expect(board.classList.contains('magnetic-blocks-board--panning')).toBe(false)
      expect(blocks[0]!.style.transform).toBe(position)
      // happy-dom's WheelEvent omits the inherited mouse coordinates.
      const wheel = new WheelEvent('wheel', { deltaY: -120, cancelable: true })
      Object.defineProperties(wheel, { clientX: { value: 120 }, clientY: { value: 80 } })
      board.dispatchEvent(wheel)
      expect(wheel.defaultPrevented).toBe(true)
      expect(world.style.transform).not.toContain('scale(1.5)')
    } finally { await cleanup() }
    const after = new WheelEvent('wheel', { deltaY: 120, cancelable: true })
    Object.defineProperties(after, { clientX: { value: 120 }, clientY: { value: 80 } })
    expect(board.dispatchEvent(after)).toBe(true)
  })

  it('moves separate shapes with separate fingers and keeps a held shape owned until release', async () => {
    const board = document.createElement('div')
    board.setAttribute('data-magnetic-muted', 'true')
    board.getBoundingClientRect = () => new DOMRect(0, 0, 620, 420)
    board.setPointerCapture = () => { throw new Error('unsupported capture') }
    board.hasPointerCapture = () => true
    board.releasePointerCapture = vi.fn()
    document.body.append(board)
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    const positions: ReadonlyArray<readonly [number, number]> = [
      [100, 100], [250, 100], [500, 100],
      [100, 250], [300, 250], [500, 250],
      [100, 360], [300, 360],
    ]
    for (const [x, y] of positions) {
      random.mockReturnValueOnce((x - 37.5) / 545)
      random.mockReturnValueOnce((y - 37.5) / 345)
    }
    const pointer = (target: EventTarget, type: string, id: number, x: number, y: number): void => {
      target.dispatchEvent(new PointerEvent(type, { bubbles: true, pointerId: id, pointerType: 'touch', clientX: x, clientY: y }))
    }
    const fiber = Effect.runFork(Stream.runDrain(mountMagneticBlocks(board)))
    try {
      await vi.waitFor(() => expect(board.querySelectorAll('.magnetic-block')).toHaveLength(8))
      const blocks = [...board.querySelectorAll<HTMLElement>('.magnetic-block')]
      const first = blocks[0]!
      const second = blocks[1]!
      const third = blocks[2]!
      const untouchedTransform = third.style.transform
      pointer(first, 'pointerdown', 1, 100, 100)
      pointer(first, 'pointerdown', 3, 100, 100)
      pointer(second, 'pointerdown', 2, 250, 100)
      pointer(document, 'pointermove', 1, 100, 150)
      pointer(document, 'pointermove', 2, 250, 150)
      expect(first.style.transform).toBe('translate3d(62.5px, 112.5px, 0)')
      expect(second.style.transform).toBe('translate3d(212.5px, 112.5px, 0)')
      expect(third.style.transform).toBe(untouchedTransform)

      pointer(document, 'pointerup', 3, 100, 100)
      pointer(document, 'pointermove', 3, 500, 100)
      expect(first.classList.contains('magnetic-block--dragging')).toBe(true)
      expect(first.style.transform).toBe('translate3d(62.5px, 112.5px, 0)')
      pointer(document, 'pointermove', 2, 175, 150)
      pointer(document, 'pointerup', 2, 175, 150)
      expect(second.classList.contains('magnetic-block--dragging')).toBe(false)
      expect(first.classList.contains('magnetic-block--dragging')).toBe(true)
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('1')
      expect(second.querySelector('.magnetic-block-count')?.textContent).toBe('1')
      pointer(document, 'pointermove', 1, 100, 180)
      expect(first.style.transform).toBe('translate3d(62.5px, 142.5px, 0)')
      pointer(document, 'pointercancel', 1, 100, 180)
      expect(first.classList.contains('magnetic-block--dragging')).toBe(false)
      expect(first.style.transform).toBe('translate3d(62.5px, 142.5px, 0)')
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('1')
      expect(second.querySelector('.magnetic-block-count')?.textContent).toBe('1')

      const newest = blocks.at(-1)!
      pointer(newest, 'pointerdown', 5, 300, 360)
      board.setAttribute('data-magnetic-remove-id', '1')
      await new Promise(resolve => setTimeout(resolve, 0))
      expect(newest.isConnected).toBe(false)
      expect(board.releasePointerCapture).not.toHaveBeenCalled()
      pointer(document, 'pointermove', 5, 300, 300)

      board.setPointerCapture = vi.fn()
      third.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, pointerId: 4, pointerType: 'pen', clientX: 500, clientY: 100 }))
      await Effect.runPromise(Fiber.interrupt(fiber))
      expect(board.releasePointerCapture).toHaveBeenCalledWith(4)
      expect(board.querySelectorAll('.magnetic-block--dragging')).toHaveLength(0)
      expect(board.querySelectorAll('.magnetic-block')).toHaveLength(0)
      pointer(document, 'pointermove', 4, 500, 150)
      expect(third.style.transform).toBe(untouchedTransform)
    } finally {
      await Effect.runPromise(Fiber.interrupt(fiber))
      random.mockRestore()
      board.remove()
    }
  })

  it.each([true, false])('moves native contacts independently and pairs duplicate pointers (native first: %s)', async nativeFirst => {
    const { board, blocks, cleanup } = await mountedBoard()
    const first = blocks[0]!
    const second = blocks[1]!
    const contacts = [{ id: 11, x: 100, y: 100, target: first }, { id: 12, x: 250, y: 100, target: second }]
    try {
      pointerContact(first, 'pointerdown', 9, 100, 100, 90, 'pen', 2)
      expect(first.classList.contains('magnetic-block--dragging')).toBe(false)
      if (nativeFirst) touchContact(board, 'touchstart', contacts, 100)
      pointerContact(first, 'pointerdown', 1, 100, 100, 101)
      pointerContact(second, 'pointerdown', 2, 250, 100, 101)
      if (!nativeFirst) touchContact(board, 'touchstart', contacts, 120)
      pointerContact(document, 'pointermove', 1, 500, 250, 122)
      pointerContact(document, 'pointerup', 1, 500, 250, 123)
      pointerContact(board, 'lostpointercapture', 1, 500, 250, 124)
      touchContact(document, 'touchmove', [{ ...contacts[0]!, x: 120, y: 150 }, { ...contacts[1]!, x: 270, y: 150 }], 125)
      expect(first.style.transform).toBe('translate3d(82.5px, 112.5px, 0)')
      expect(second.style.transform).toBe('translate3d(232.5px, 112.5px, 0)')
      touchContact(document, 'touchend', [{ ...contacts[0]!, x: 120, y: 150 }], 126)
      expect(first.classList.contains('magnetic-block--dragging')).toBe(false)
      expect(second.classList.contains('magnetic-block--dragging')).toBe(true)
      pointerContact(document, 'pointercancel', 2, 270, 150, 127)
      touchContact(document, 'touchend', [{ ...contacts[1]!, x: 500, y: 250 }], 128)
      expect(second.classList.contains('magnetic-block--dragging')).toBe(false)
      expect(second.style.transform).toBe('translate3d(232.5px, 112.5px, 0)')
      expect(board.setPointerCapture).not.toHaveBeenCalled()

      // A native-only finger can coexist with a later pointer-only finger.
      touchContact(board, 'touchstart', [{ id: 13, x: 120, y: 150, target: first }], 200)
      pointerContact(second, 'pointerdown', 2, 270, 150, 300)
      pointerContact(document, 'pointermove', 2, 370, 150, 320)
      touchContact(document, 'touchcancel', [{ id: 13, x: 120, y: 150, target: first }], 330)
      expect(second.classList.contains('magnetic-block--dragging')).toBe(true)
      pointerContact(document, 'pointerup', 2, 400, 150, 340)
      expect(second.style.transform).toBe('translate3d(362.5px, 112.5px, 0)')
    } finally { await cleanup() }
  })

  it.each(['pointercancel', 'lostpointercapture', 'blur', 'hidden'])('ends interrupted block holds without snapping on %s', async interruption => {
    const { board, blocks, cleanup } = await mountedBoard()
    const first = blocks[0]!
    const second = blocks[1]!
    try {
      pointerContact(first, 'pointerdown', 1, 100, 100, 100, 'pen')
      pointerContact(document, 'pointermove', 1, 180, 100, 120, 'pen')
      if (interruption === 'blur') window.dispatchEvent(new Event('blur'))
      else if (interruption === 'hidden') {
        vi.spyOn(document, 'hidden', 'get').mockReturnValue(true)
        document.dispatchEvent(new Event('visibilitychange'))
      } else pointerContact(interruption === 'lostpointercapture' ? board : document, interruption, 1, 180, 100, 140, 'pen')
      expect(first.classList.contains('magnetic-block--dragging')).toBe(false)
      expect(first.style.transform).toBe('translate3d(142.5px, 62.5px, 0)')
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('1')
      expect(second.querySelector('.magnetic-block-count')?.textContent).toBe('1')
      expect(board.releasePointerCapture).toHaveBeenCalledWith(1)
      pointerContact(document, 'pointerup', 1, 180, 100, 150, 'pen')
      pointerContact(first, 'pointerdown', 1, 180, 100, 200)
      pointerContact(document, 'pointerup', 1, 60, 60, 220)
      expect(first.style.transform).toBe('translate3d(22.5px, 22.5px, 0)')
    } finally { await cleanup(); vi.restoreAllMocks() }
  })

  it('announces the current group dimensions once on a paired touch and after rotating the group', async () => {
    const received: Message[] = []
    const { board, blocks, cleanup } = await mountedBoard(received)
    const first = blocks[0]!
    const second = blocks[1]!
    try {
      pointerContact(first, 'pointerdown', 1, 100, 100, 100)
      pointerContact(document, 'pointermove', 1, 175, 100, 220)
      pointerContact(document, 'pointerup', 1, 175, 100, 260)
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('2')
      const touch = { id: 21, x: 175, y: 100, target: first }
      for (const time of [400, 570]) {
        pointerContact(first, 'pointerdown', 1, 175, 100, time)
        touchContact(board, 'touchstart', [touch], time + 1)
        pointerContact(document, 'pointerup', 1, 175, 100, time + 50)
        touchContact(document, 'touchend', [touch], time + 51)
        first.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 }))
      }
      const horizontal = TappedGroup({ count: 2, rectangle: { rows: 1, columns: 2 } })
      await vi.waitFor(() => expect(received).toEqual([horizontal]))
      expect(first.style.transform).toBe('translate3d(175px, 25px, 0)')
      expect(second.style.transform).toBe('translate3d(175px, 100px, 0)')
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('2')
      first.dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 0 }))
      await vi.waitFor(() => expect(received).toEqual([horizontal, TappedGroup({ count: 2, rectangle: { rows: 2, columns: 1 } })]))
      first.dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key: 'Enter', shiftKey: true, cancelable: true }))
      expect(first.style.transform).toBe('translate3d(137.5px, 62.5px, 0)')
      expect(second.style.transform).toBe('translate3d(212.5px, 62.5px, 0)')
    } finally { await cleanup() }
  })

  it('announces only the count for an irregular group or a single block', async () => {
    const received: Message[] = []
    const { blocks, cleanup } = await mountedBoard(received)
    const first = blocks[0]!
    const fourth = blocks[3]!
    try {
      pointerContact(first, 'pointerdown', 1, 100, 100, 100, 'mouse')
      pointerContact(document, 'pointerup', 1, 175, 100, 220, 'mouse')
      pointerContact(fourth, 'pointerdown', 1, 100, 250, 300, 'mouse')
      pointerContact(document, 'pointerup', 1, 175, 175, 420, 'mouse')
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('3')
      pointerContact(first, 'pointerdown', 1, 175, 100, 500, 'mouse')
      pointerContact(document, 'pointerup', 1, 175, 100, 550, 'mouse')
      blocks[2]!.click()
      await vi.waitFor(() => expect(received).toEqual([
        TappedGroup({ count: 3, rectangle: null }),
        TappedGroup({ count: 1, rectangle: null }),
      ]))
    } finally { await cleanup() }
  })

  it('pans, allows offscreen drops, and centers the camera without moving or unjoining blocks', async () => {
    const { board, blocks, cleanup } = await mountedBoard()
    const world = board.querySelector<HTMLElement>('.magnetic-blocks-world')!
    const first = blocks[0]!
    const positions = () => blocks.map(block => block.style.transform)
    try {
      pointerContact(first, 'pointerdown', 1, 100, 100, 100, 'mouse')
      pointerContact(document, 'pointerup', 1, 175, 100, 220, 'mouse')
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('2')
      const joined = positions()
      const touch = { id: 11, x: 10, y: 10, target: board }
      touchContact(board, 'touchstart', [touch], 300)
      touchContact(document, 'touchmove', [{ ...touch, x: 130, y: 45 }], 340)
      touchContact(document, 'touchend', [{ ...touch, x: 130, y: 45 }], 370)
      expect(world.style.transform).toBe('translate3d(120px, 35px, 0) scale(1)')
      expect(positions()).toEqual(joined)

      pointerContact(first, 'pointerdown', 2, 295, 135, 400, 'mouse')
      pointerContact(document, 'pointerup', 2, -200, -100, 1100, 'mouse')
      const offscreen = positions()
      expect(first.style.transform).toBe('translate3d(-357.5px, -172.5px, 0)')
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('2')
      board.dataset.magneticCenterId = '1'
      await vi.waitFor(() => expect(world.style.transform).toMatch(/scale\(0\./))
      expect(positions()).toEqual(offscreen)
      expect(first.querySelector('.magnetic-block-count')?.textContent).toBe('2')
    } finally { await cleanup() }
  })

  it('speaks one cascade equation and announces a later split immediately', async () => {
    const originalSpeechSynthesis = globalThis.speechSynthesis
    const originalUtterance = globalThis.SpeechSynthesisUtterance
    const spoken: string[] = []
    globalThis.speechSynthesis = {
      cancel: () => {},
      getVoices: () => [],
      resume: () => {},
      speak: (utterance: SpeechSynthesisUtterance) => { spoken.push(utterance.text) },
    } as unknown as SpeechSynthesis
    globalThis.SpeechSynthesisUtterance = class MockUtterance {
      text: string
      rate = 1
      pitch = 1
      lang = 'en'
      voice: SpeechSynthesisVoice | null = null
      constructor(text: string) { this.text = text }
    } as unknown as typeof SpeechSynthesisUtterance

    const board = document.createElement('div')
    board.setAttribute('data-magnetic-spawn-id', '0')
    board.setAttribute('data-magnetic-remove-id', '0')
    board.setAttribute('data-magnetic-break-speed', DEFAULT_BREAK_SPEED.toString())
    board.setAttribute('data-magnetic-muted', 'false')
    board.setAttribute('data-magnetic-language', 'en')
    board.getBoundingClientRect = () => new DOMRect(0, 0, 620, 420)
    board.setPointerCapture = () => {}
    board.releasePointerCapture = () => {}
    board.hasPointerCapture = () => true
    document.body.appendChild(board)

    const positions: ReadonlyArray<readonly [number, number]> = [
      [100, 100], [250, 100], [500, 100],
      [100, 250], [300, 250], [500, 250],
      [100, 360], [300, 360],
    ]
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5)
    for (const [x, y] of positions) {
      random.mockReturnValueOnce((x - 37.5) / 545)
      random.mockReturnValueOnce((y - 37.5) / 345)
    }

    const pointer = (target: Element, type: string, x: number, y: number, timeStamp: number): void => {
      const event = new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse' })
      Object.defineProperty(event, 'timeStamp', { value: timeStamp })
      target.dispatchEvent(event)
    }

    const fiber = Effect.runFork(Stream.runDrain(mountMagneticBlocks(board)))
    try {
      await vi.waitFor(() => expect(board.querySelectorAll('.magnetic-block')).toHaveLength(8))
      const blocks = [...board.querySelectorAll('.magnetic-block')]

      pointer(blocks[2]!, 'pointerdown', 500, 100, 0)
      pointer(board, 'pointermove', 175, 100, 20)
      pointer(board, 'pointerup', 175, 100, 40)
      expect([...board.querySelectorAll('.magnetic-block-count')].some(el => el.textContent === '3')).toBe(true)
      expect(spoken.at(-1)).toBe('1 plus 1 plus 1 equals 3')

      spoken.length = 0
      pointer(blocks[1]!, 'pointerdown', 250, 100, 200)
      pointer(board, 'pointermove', 500, 100, 220)

      expect(spoken).toEqual(['3 minus 1 equals 2'])
      pointer(board, 'pointercancel', 500, 100, 240)
    } finally {
      await Effect.runPromise(Fiber.interrupt(fiber))
      random.mockRestore()
      board.remove()
      globalThis.speechSynthesis = originalSpeechSynthesis
      globalThis.SpeechSynthesisUtterance = originalUtterance
    }
  })

  it('increments only the requested board action', () => {
    expect(update(init, SpawnBlocks(), 'en', false, {})[0]).toEqual({ ...init, spawnId: 1 })
    expect(update(init, RemoveBlock(), 'en', false, {})[0]).toEqual({ ...init, removeId: 1 })
    expect(update(init, CenterView(), 'en', false, {})[0]).toEqual({ ...init, centerId: 1 })
  })

  it('starts slightly easier to pull apart and keeps the setting in range', () => {
    expect(DEFAULT_BREAK_SPEED).toBe(950)
    expect(update(init, SetBreakSpeed({ value: 100 }), 'en', false, {})[0].breakSpeed).toBe(500)
    expect(update(init, SetBreakSpeed({ value: 1800 }), 'en', false, {})[0].breakSpeed).toBe(1500)
  })
})
