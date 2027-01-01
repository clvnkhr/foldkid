import { Effect, Match as M, Queue, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'

import { arithmeticExpressionForSpeech } from '../arithmeticSpeech'
import { beginGameSound, warmAudio } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import { arrangeNextRectangle, centerMagneticView, rectangleForGroup } from './magneticBlocksRectangles'
import { createMagneticGrid, MAX_MAGNETIC_ZOOM, MIN_MAGNETIC_ZOOM, zoomAt, type MagneticCamera } from './magneticBlocksGrid'

const INITIAL_BLOCKS = 8
const SNAP_DISTANCE_FACTOR = 0.42
const TAP_SLOP = 9
const DOUBLE_TAP_MS = 350
export const DEFAULT_BREAK_SPEED = 950
export const MIN_BREAK_SPEED = 500
export const MAX_BREAK_SPEED = 1500

export const normalizeBreakSpeed = (value: number): number =>
  Math.round(Math.max(MIN_BREAK_SPEED, Math.min(MAX_BREAK_SPEED, value)))

export const Model = S.Struct({ spawnId: S.Number, removeId: S.Number, centerId: S.Number, zoomSteps: S.Int, breakSpeed: S.Number })
export type Model = typeof Model.Type
export const init: Model = { spawnId: 0, removeId: 0, centerId: 0, zoomSteps: 0, breakSpeed: DEFAULT_BREAK_SPEED }

export const SpawnBlocks = m('MagneticBlocksSpawn')
export const RemoveBlock = m('MagneticBlocksRemove')
export const CenterView = m('MagneticBlocksCenterView')
export const ZoomView = m('MagneticBlocksZoomView', { direction: S.Literals(['in', 'out']) })
export const TappedGroup = m('MagneticBlocksTappedGroup', {
  count: S.Number,
  rectangle: S.NullOr(S.Struct({ rows: S.Number, columns: S.Number })),
})
export const CountSpoken = m('MagneticBlocksCountSpoken')
export const SetBreakSpeed = m('MagneticBlocksSetBreakSpeed', { value: S.Number })
export const Message = S.Union([SpawnBlocks, RemoveBlock, CenterView, ZoomView, TappedGroup, CountSpoken, SetBreakSpeed])
export type Message = typeof Message.Type

export const update = (
  model: Model, message: Message, language: string, muted: boolean, speech: SpeechOptions,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(), M.tagsExhaustive({
    MagneticBlocksSpawn: () => [{ ...model, spawnId: model.spawnId + 1 }, []],
    MagneticBlocksRemove: () => [{ ...model, removeId: model.removeId + 1 }, []],
    MagneticBlocksCenterView: () => [{ ...model, centerId: model.centerId + 1 }, []],
    MagneticBlocksZoomView: ({ direction }) => {
      const steps = model.zoomSteps + (direction === 'in' ? 1 : -1)
      if ((direction !== 'in' && direction !== 'out') || !Number.isSafeInteger(steps)) return [model, []]
      return [{ ...model, zoomSteps: steps }, []]
    },
    MagneticBlocksSetBreakSpeed: msg => Number.isFinite(msg.value) ? [{ ...model, breakSpeed: normalizeBreakSpeed(msg.value) }, []] : [model, []],
    MagneticBlocksTappedGroup: ({ count, rectangle }) => {
      if (muted || !Number.isSafeInteger(count) || count < 1) return [model, []]
      if (rectangle &&
        (!Number.isSafeInteger(rectangle.rows) || !Number.isSafeInteger(rectangle.columns) ||
          rectangle.rows < 1 || rectangle.columns < 1 || rectangle.rows * rectangle.columns !== count)) return [model, []]
      return [model, [{ name: 'MagneticBlocksSpeakCount', effect: Effect.sync(() => {
        const { format } = new Intl.NumberFormat(normalizeLanguage(language))
        const total = format(count)
        const text = rectangle
          ? tf('magneticBlocksSpokenRectangle', language, total, format(rectangle.rows), format(rectangle.columns), rectangle.rows === rectangle.columns)
          : total
        speakNow(text, { ...speech, lang: language })
        return CountSpoken()
      }).pipe(Effect.catchCause(() => Effect.succeed(CountSpoken()))) }]]
    },
    MagneticBlocksCountSpoken: () => [model, []],
  }))

export interface MagneticBlock {
  readonly id: number
  x: number
  y: number
}

export interface MagneticBond {
  readonly a: number
  readonly b: number
}

interface MountedBlock extends MagneticBlock {
  readonly el: HTMLElement
  snapTimer?: number
}

export interface BoardBounds {
  readonly width: number
  readonly height: number
}

export interface SnapResult {
  readonly dx: number
  readonly dy: number
  readonly bond: MagneticBond
}

interface DragState {
  readonly pointerId: number
  readonly captured: boolean
  readonly touchPointer: boolean
  readonly fromPointer: boolean
  paired: boolean
  readonly grabbedId: number | null
  ids: number[]
  offsets: Map<number, { x: number; y: number }>
  lastX: number
  lastY: number
  lastTime: number
  readonly startClientX: number
  readonly startClientY: number
  readonly startedAt: number
  moved: boolean
  brokeApart: boolean
}

export interface MagneticJoin {
  readonly left: number
  readonly right: number
  readonly total: number
}

export const joinEquation = (summands: readonly number[]): string =>
  `${summands.join('+')}=${summands.reduce((total, value) => total + value, 0)}`
export const splitEquation = (whole: number, removed: number): string => `${whole}-${removed}=${whole - removed}`

const BLOCK_FACES = ['round', 'wide', 'side-eye', 'sleepy', 'cross-eyed', 'surprised'] as const
type BlockFace = typeof BLOCK_FACES[number]
const COMPONENT_COLOR_THEMES = [
  { base: '#ef4444', hue: 0, saturation: 84, lightness: 60 }, // red
  { base: '#f97316', hue: 24, saturation: 92, lightness: 59 }, // orange
  { base: '#facc15', hue: 48, saturation: 94, lightness: 53 }, // yellow
  { base: '#22c55e', hue: 142, saturation: 71, lightness: 45 }, // green
  { base: '#3b82f6', hue: 217, saturation: 91, lightness: 60 }, // blue
  { base: '#6366f1', hue: 239, saturation: 84, lightness: 67 }, // indigo
  { base: '#a855f7', hue: 271, saturation: 91, lightness: 65 }, // violet
  { base: '#ec4899', hue: 330, saturation: 81, lightness: 61 }, // pink
  { base: '#94a3b8', hue: 215, saturation: 20, lightness: 65 }, // grey
  { base: '#f8fafc', hue: 210, saturation: 40, lightness: 98 }, // white
] as const

const bondKey = (a: number, b: number): string => a < b ? `${a}:${b}` : `${b}:${a}`

export const componentColor = (size: number): string =>
  (() => {
    const normalizedSize = Math.max(size, 1)
    const colorIndex = (normalizedSize - 1) % COMPONENT_COLOR_THEMES.length
    const variation = Math.floor((normalizedSize - 1) / COMPONENT_COLOR_THEMES.length)
    const theme = COMPONENT_COLOR_THEMES[colorIndex]!
    if (variation === 0) return theme.base
    const wave = ((variation - 1) % 4 - 1.5) * 7
    const lightness = clamp(theme.lightness + wave, 28, 96)
    const saturation = Math.max(0, theme.saturation - variation * 3)
    return `hsl(${theme.hue + variation * 6}deg ${saturation}% ${lightness}%)`
  })()

const RAINBOW_COLORS = COMPONENT_COLOR_THEMES.slice(0, 7).map(theme => theme.base)

export const blockFillColor = (componentSize: number, blockIndex: number): string =>
  componentSize === 7
    ? RAINBOW_COLORS[blockIndex % RAINBOW_COLORS.length]!
    : componentColor(componentSize)

export const componentOutlineColor = (componentSize: number): string | undefined => {
  const tens = Math.floor(componentSize / 10)
  return tens >= 1 && tens <= 9 ? COMPONENT_COLOR_THEMES[tens - 1]!.base : undefined
}

export const componentsFor = (
  blocks: readonly Pick<MagneticBlock, 'id'>[],
  bonds: readonly MagneticBond[],
): number[][] => {
  const neighbors = new Map<number, number[]>()
  for (const block of blocks) neighbors.set(block.id, [])
  for (const bond of bonds) {
    neighbors.get(bond.a)?.push(bond.b)
    neighbors.get(bond.b)?.push(bond.a)
  }

  const seen = new Set<number>()
  const components: number[][] = []
  for (const block of blocks) {
    if (seen.has(block.id)) continue
    const component: number[] = []
    const queue = [block.id]
    seen.add(block.id)
    while (queue.length > 0) {
      const id = queue.pop()
      if (id === undefined) continue
      component.push(id)
      for (const neighbor of neighbors.get(id) ?? []) {
        if (seen.has(neighbor)) continue
        seen.add(neighbor)
        queue.push(neighbor)
      }
    }
    components.push(component)
  }
  return components
}

export const removeBondsFor = (bonds: readonly MagneticBond[], id: number): MagneticBond[] =>
  bonds.filter(bond => bond.a !== id && bond.b !== id)

export const splitComponentAtBestBond = (
  blocks: readonly MagneticBlock[],
  bonds: readonly MagneticBond[],
  grabbedId: number,
  dragX: number,
  dragY: number,
): { bonds: MagneticBond[]; draggedIds: number[] } | undefined => {
  const before = componentsFor(blocks, bonds).find(component => component.includes(grabbedId))
  const grabbed = blocks.find(block => block.id === grabbedId)
  if (!before || !grabbed || before.length < 2) return undefined

  let best: { bonds: MagneticBond[]; draggedIds: number[]; balance: number; opposition: number } | undefined
  for (const bond of bonds) {
    if (bond.a !== grabbedId && bond.b !== grabbedId) continue
    const nextBonds = bonds.filter(candidate => candidate !== bond)
    const after = componentsFor(blocks, nextBonds)
    const draggedIds = after.find(component => component.includes(grabbedId))
    const otherIds = after.find(component => component.some(id => before.includes(id) && !draggedIds?.includes(id)))
    if (!draggedIds || !otherIds) continue
    const neighborId = bond.a === grabbedId ? bond.b : bond.a
    const neighbor = blocks.find(block => block.id === neighborId)
    const opposition = neighbor ? (neighbor.x - grabbed.x) * dragX + (neighbor.y - grabbed.y) * dragY : 0
    const candidate = {
      bonds: nextBonds,
      draggedIds,
      balance: Math.abs(draggedIds.length - otherIds.length),
      opposition,
    }
    if (!best || candidate.balance < best.balance || (candidate.balance === best.balance && candidate.opposition < best.opposition)) {
      best = candidate
    }
  }
  return best ? { bonds: best.bonds, draggedIds: best.draggedIds } : undefined
}

const overlapsAt = (
  movingBlock: MagneticBlock,
  stationaryBlock: MagneticBlock,
  dx: number,
  dy: number,
  cell: number,
): boolean =>
  Math.abs(movingBlock.x + dx - stationaryBlock.x) < cell - 0.01
  && Math.abs(movingBlock.y + dy - stationaryBlock.y) < cell - 0.01

const intersectionArea = (
  first: MagneticBlock,
  second: MagneticBlock,
  cell: number,
): number =>
  Math.max(0, cell - Math.abs(first.x - second.x))
  * Math.max(0, cell - Math.abs(first.y - second.y))

const wouldOverlap = (
  blocks: readonly MagneticBlock[],
  moving: ReadonlySet<number>,
  dx: number,
  dy: number,
  cell: number,
): boolean => {
  for (const movingBlock of blocks) {
    if (!moving.has(movingBlock.id)) continue
    for (const stationaryBlock of blocks) {
      if (moving.has(stationaryBlock.id)) continue
      if (overlapsAt(movingBlock, stationaryBlock, dx, dy, cell)) return true
    }
  }
  return false
}

const fitsBoard = (
  blocks: readonly MagneticBlock[],
  moving: ReadonlySet<number>,
  dx: number,
  dy: number,
  cell: number,
  bounds?: BoardBounds,
): boolean => !bounds || blocks.every(block => !moving.has(block.id) || (
  block.x + dx >= cell / 2
  && block.y + dy >= cell / 2
  && block.x + dx <= bounds.width - cell / 2
  && block.y + dy <= bounds.height - cell / 2
))

/**
 * Finds the closest collision-free component edge when the specifically held
 * unit is more than half covered. Unlike normal snapping, this correction is
 * not distance-limited.
 */
export const findOverlapSnap = (
  blocks: readonly MagneticBlock[],
  bonds: readonly MagneticBond[],
  movingIds: readonly number[],
  cell: number,
  bounds?: BoardBounds,
  heldId: number = movingIds[0] ?? -1,
  heldIds: ReadonlySet<number> = new Set(),
): SnapResult | undefined => {
  const moving = new Set(movingIds)
  const movingBlocks = blocks.filter(block => moving.has(block.id))
  const held = blocks.find(block => block.id === heldId)
  const stationaryBlocks = blocks.filter(block => !moving.has(block.id) && !heldIds.has(block.id))
  if (!held || stationaryBlocks.reduce((area, block) => area + intersectionArea(held, block, cell), 0) <= cell * cell / 2) {
    return undefined
  }
  let closest: (SnapResult & { readonly distance: number }) | undefined

  for (const ids of componentsFor(blocks, bonds)) {
    if (ids.some(id => moving.has(id) || heldIds.has(id))) continue
    const stationary = new Set(ids)
    const componentBlocks = blocks.filter(block => stationary.has(block.id))
    if (componentBlocks.length === 0) continue

    for (const movingBlock of movingBlocks) {
      for (const stationaryBlock of componentBlocks) {
        const targets = [
          { x: stationaryBlock.x - cell, y: stationaryBlock.y },
          { x: stationaryBlock.x + cell, y: stationaryBlock.y },
          { x: stationaryBlock.x, y: stationaryBlock.y - cell },
          { x: stationaryBlock.x, y: stationaryBlock.y + cell },
        ]
        for (const target of targets) {
          const dx = target.x - movingBlock.x
          const dy = target.y - movingBlock.y
          const distance = Math.hypot(dx, dy)
          if (closest && distance >= closest.distance) continue
          if (!fitsBoard(blocks, moving, dx, dy, cell, bounds)) continue
          if (wouldOverlap(blocks, moving, dx, dy, cell)) continue
          closest = { dx, dy, distance, bond: { a: movingBlock.id, b: stationaryBlock.id } }
        }
      }
    }
  }

  return closest
}

export const findClosestSnap = (
  blocks: readonly MagneticBlock[],
  movingIds: readonly number[],
  cell: number,
  snapDistance: number,
  bounds?: BoardBounds,
  heldIds: ReadonlySet<number> = new Set(),
): SnapResult | undefined => {
  const moving = new Set(movingIds)
  let closest: (SnapResult & { readonly distance: number }) | undefined

  for (const movingBlock of blocks) {
    if (!moving.has(movingBlock.id)) continue
    for (const stationaryBlock of blocks) {
      if (moving.has(stationaryBlock.id) || heldIds.has(stationaryBlock.id)) continue
      const targets = [
        { x: stationaryBlock.x - cell, y: stationaryBlock.y },
        { x: stationaryBlock.x + cell, y: stationaryBlock.y },
        { x: stationaryBlock.x, y: stationaryBlock.y - cell },
        { x: stationaryBlock.x, y: stationaryBlock.y + cell },
      ]
      for (const target of targets) {
        const dx = target.x - movingBlock.x
        const dy = target.y - movingBlock.y
        const distance = Math.hypot(dx, dy)
        if (distance > snapDistance) continue
        if (!fitsBoard(blocks, moving, dx, dy, cell, bounds)) continue
        if (wouldOverlap(blocks, moving, dx, dy, cell)) continue
        if (!closest || distance < closest.distance) {
          closest = {
            dx,
            dy,
            distance,
            bond: { a: movingBlock.id, b: stationaryBlock.id },
          }
        }
      }
    }
  }
  return closest
}

interface LocalJoinCandidate {
  readonly ids: number[]
  readonly dx: number
  readonly dy: number
  readonly distance: number
  readonly bond: MagneticBond
}

interface LocalJoinPlan {
  readonly candidates: readonly LocalJoinCandidate[]
  readonly distance: number
}

const findLocalJoinPlan = (
  blocks: readonly MagneticBlock[],
  bonds: readonly MagneticBond[],
  movingIds: readonly number[],
  cell: number,
  snapDistance: number,
  bounds: BoardBounds | undefined,
  heldIds: ReadonlySet<number>,
): LocalJoinPlan | undefined => {
  if (snapDistance < 0) return undefined
  const moving = new Set(movingIds)
  const movingBlocks = blocks.filter(block => moving.has(block.id))
  const byId = new Map(blocks.map(block => [block.id, block]))
  const groups = componentsFor(blocks, bonds).flatMap(ids => {
    if (ids.some(id => moving.has(id) || heldIds.has(id))) return []
    const stationaryBlocks = ids.map(id => byId.get(id)).filter(block => block !== undefined)
    const translations = new Map<string, LocalJoinCandidate>()
    for (const movingBlock of movingBlocks) {
      for (const stationaryBlock of stationaryBlocks) {
        for (const target of [
          { x: movingBlock.x - cell, y: movingBlock.y },
          { x: movingBlock.x + cell, y: movingBlock.y },
          { x: movingBlock.x, y: movingBlock.y - cell },
          { x: movingBlock.x, y: movingBlock.y + cell },
        ]) {
          const dx = target.x - stationaryBlock.x
          const dy = target.y - stationaryBlock.y
          const distance = Math.hypot(dx, dy)
          if (distance > snapDistance) continue
          const key = `${dx.toFixed(4)}:${dy.toFixed(4)}`
          const candidate = { ids, dx, dy, distance, bond: { a: movingBlock.id, b: stationaryBlock.id } }
          const previous = translations.get(key)
          if (!previous || bondKey(candidate.bond.a, candidate.bond.b) < bondKey(previous.bond.a, previous.bond.b)) {
            translations.set(key, candidate)
          }
        }
      }
    }
    const candidates = [...translations.values()].sort((a, b) =>
      a.distance - b.distance || bondKey(a.bond.a, a.bond.b).localeCompare(bondKey(b.bond.a, b.bond.b)))
    return candidates.length > 0 ? [{ candidates }] : []
  })

  let best: LocalJoinPlan | undefined
  const consider = (candidates: readonly LocalJoinCandidate[]): void => {
    const translations = new Map<number, LocalJoinCandidate>()
    for (const candidate of candidates) {
      for (const id of candidate.ids) translations.set(id, candidate)
    }
    const affected = new Set([...movingIds, ...translations.keys()])
    const atPlannedPosition = (block: MagneticBlock): MagneticBlock => {
      const translation = translations.get(block.id)
      return translation ? { ...block, x: block.x + translation.dx, y: block.y + translation.dy } : block
    }
    const insideBoard = !bounds || blocks.every(block => {
      if (!affected.has(block.id)) return true
      const planned = atPlannedPosition(block)
      return planned.x >= cell / 2 && planned.y >= cell / 2
        && planned.x <= bounds.width - cell / 2 && planned.y <= bounds.height - cell / 2
    })
    if (!insideBoard) return
    const planned = blocks.map(atPlannedPosition)
    for (const first of planned) {
      if (!affected.has(first.id)) continue
      for (const second of planned) {
        if (second !== first && overlapsAt(first, second, 0, 0, cell)) return
      }
    }
    const distance = candidates.reduce((total, candidate) => total + candidate.distance, 0)
    if (!best || candidates.length > best.candidates.length
      || (candidates.length === best.candidates.length && distance < best.distance)) {
      best = { candidates, distance }
    }
  }

  for (let firstGroup = 0; firstGroup < groups.length; firstGroup++) {
    for (const first of groups[firstGroup]!.candidates) {
      for (let secondGroup = firstGroup + 1; secondGroup < groups.length; secondGroup++) {
        for (const second of groups[secondGroup]!.candidates) {
          consider([first, second])
          for (let thirdGroup = secondGroup + 1; thirdGroup < groups.length; thirdGroup++) {
            for (const third of groups[thirdGroup]!.candidates) consider([first, second, third])
          }
        }
      }
    }
  }

  return best
}

export const snapTogether = (
  blocks: MagneticBlock[],
  bonds: readonly MagneticBond[],
  movingIds: readonly number[],
  cell: number,
  snapDistance: number,
  bounds?: BoardBounds,
  heldId: number = movingIds[0] ?? -1,
  heldIds: ReadonlySet<number> = new Set(),
): { bonds: MagneticBond[]; ids: number[]; joins: MagneticJoin[]; summands: number[] } => {
  const originalComponents = componentsFor(blocks, bonds)
  let nextBonds = [...bonds]
  let joinedIds = [...movingIds]
  const joins: MagneticJoin[] = []

  const applyLocalPlan = (): boolean => {
    const localPlan = findLocalJoinPlan(blocks, nextBonds, joinedIds, cell, snapDistance, bounds, heldIds)
    if (!localPlan) return false
    let total = joinedIds.length
    for (const candidate of localPlan.candidates) {
      for (const id of candidate.ids) {
        const block = blocks.find(current => current.id === id)
        if (block) {
          block.x += candidate.dx
          block.y += candidate.dy
        }
      }
      nextBonds.push(candidate.bond)
      joins.push({ left: total, right: candidate.ids.length, total: total + candidate.ids.length })
      total += candidate.ids.length
    }
    joinedIds = componentsFor(blocks, nextBonds).find(component => component.includes(heldId)) ?? joinedIds
    return true
  }

  // Each loop either adds a new component to the moving shape or stops. The
  // bound guarantees that a malformed board can never create a snap loop.
  for (let step = 0; step < blocks.length; step++) {
    if (applyLocalPlan()) continue
    const snap = findOverlapSnap(blocks, nextBonds, joinedIds, cell, bounds, heldId, heldIds)
      ?? findClosestSnap(blocks, joinedIds, cell, snapDistance, bounds, heldIds)
    if (!snap) break
    const key = bondKey(snap.bond.a, snap.bond.b)
    if (nextBonds.some(bond => bondKey(bond.a, bond.b) === key)) break
    const left = joinedIds.length
    const stationary = componentsFor(blocks, nextBonds).find(component => component.includes(snap.bond.b))

    for (const id of joinedIds) {
      const block = blocks.find(candidate => candidate.id === id)
      if (block) {
        block.x += snap.dx
        block.y += snap.dy
      }
    }
    nextBonds = [...nextBonds, snap.bond]
    const expanded = componentsFor(blocks, nextBonds).find(component => component.includes(snap.bond.a))
    if (!expanded || expanded.length <= joinedIds.length) break
    joins.push({ left, right: stationary?.length ?? expanded.length - left, total: expanded.length })
    joinedIds = expanded
  }

  const joined = new Set(joinedIds)
  const summands = joins.length === 0
    ? []
    : originalComponents
      .filter(component => component.some(id => joined.has(id)))
      .map(component => {
        const componentBlocks = blocks.filter(block => component.includes(block.id))
        return {
          size: component.length,
          top: Math.min(...componentBlocks.map(block => block.y)),
          left: Math.min(...componentBlocks.map(block => block.x)),
          firstId: Math.min(...component),
        }
      })
      .sort((a, b) => a.top - b.top || a.left - b.left || a.firstId - b.firstId)
      .map(component => component.size)

  return { bonds: nextBonds, ids: joinedIds, joins, summands }
}

export const settleOverlappingBlocks = (
  blocks: MagneticBlock[],
  bonds: readonly MagneticBond[],
  cell: number,
  bounds: BoardBounds,
): { bonds: MagneticBond[]; ids: number[]; joins: MagneticJoin[] } => {
  let nextBonds = [...bonds]
  const settledIds = new Set<number>()
  const joins: MagneticJoin[] = []

  // Prefer moving the smaller component, which makes an enclosed collection
  // leave the larger collection instead of shifting the larger shape around it.
  for (let step = 0; step < blocks.length; step++) {
    const components = componentsFor(blocks, nextBonds).sort((left, right) => left.length - right.length)
    let changed = false
    for (const component of components) {
      const snapped = snapTogether(blocks, nextBonds, component, cell, -1, bounds)
      if (snapped.joins.length === 0) continue
      nextBonds = snapped.bonds
      for (const id of snapped.ids) settledIds.add(id)
      joins.push(...snapped.joins)
      changed = true
      break
    }
    if (!changed) break
  }

  return { bonds: nextBonds, ids: [...settledIds], joins }
}

const clamp = (value: number, min: number, max: number): number => Math.max(min, Math.min(max, value))

type BlockSide = 'top' | 'right' | 'bottom' | 'left'
export type MagneticLabelCorner = 'top-left' | 'top-right' | 'bottom-right' | 'bottom-left'
export interface MagneticLabelPlacement {
  readonly id: number
  readonly corner: MagneticLabelCorner
}

const LABEL_CORNERS: ReadonlyArray<{ readonly corner: MagneticLabelCorner; readonly sides: readonly [BlockSide, BlockSide] }> = [
  { corner: 'top-left', sides: ['top', 'left'] },
  { corner: 'top-right', sides: ['top', 'right'] },
  { corner: 'bottom-right', sides: ['bottom', 'right'] },
  { corner: 'bottom-left', sides: ['bottom', 'left'] },
]

const exposedSidesFor = (
  block: MagneticBlock,
  component: readonly MagneticBlock[],
  cell: number,
): ReadonlySet<BlockSide> => {
  const tolerance = cell * 0.16
  const occupied = (x: number, y: number): boolean =>
    component.some(candidate => candidate.id !== block.id && Math.abs(candidate.x - x) < tolerance && Math.abs(candidate.y - y) < tolerance)

  return new Set<BlockSide>([
    ...(occupied(block.x, block.y - cell) ? [] : ['top' as const]),
    ...(occupied(block.x + cell, block.y) ? [] : ['right' as const]),
    ...(occupied(block.x, block.y + cell) ? [] : ['bottom' as const]),
    ...(occupied(block.x - cell, block.y) ? [] : ['left' as const]),
  ])
}

export const labelPlacementFor = (
  blocks: readonly MagneticBlock[],
  ids: readonly number[],
  cell: number,
  previous?: MagneticLabelPlacement,
): MagneticLabelPlacement | undefined => {
  const component = ids.flatMap(id => {
    const block = blocks.find(candidate => candidate.id === id)
    return block ? [block] : []
  })
  if (component.length === 0) return undefined

  const candidates = component.flatMap(block => {
    const exposed = exposedSidesFor(block, component, cell)
    const corners = LABEL_CORNERS.filter(({ sides }) => sides.every(side => exposed.has(side)))
    return corners.length > 0 ? [{ block, corners }] : []
  })
  if (candidates.length === 0) return undefined

  const retained = previous && candidates.find(candidate => candidate.block.id === previous.id)
  const selected = retained ?? [...candidates].sort((a, b) =>
    a.block.y - b.block.y || a.block.x - b.block.x || a.block.id - b.block.id,
  )[0]!
  const corner = retained?.corners.find(candidate => candidate.corner === previous?.corner)
    ?? (() => {
      const centreX = component.reduce((sum, block) => sum + block.x, 0) / component.length
      const centreY = component.reduce((sum, block) => sum + block.y, 0) / component.length
      const signFor = (candidate: MagneticLabelCorner): readonly [number, number] => {
        switch (candidate) {
          case 'top-left': return [-1, -1]
          case 'top-right': return [1, -1]
          case 'bottom-right': return [1, 1]
          case 'bottom-left': return [-1, 1]
        }
      }
      return [...selected.corners].sort((a, b) => {
        const [ax, ay] = signFor(a.corner)
        const [bx, by] = signFor(b.corner)
        const aDistance = (selected.block.x + ax * cell / 2 - centreX) ** 2 + (selected.block.y + ay * cell / 2 - centreY) ** 2
        const bDistance = (selected.block.x + bx * cell / 2 - centreX) ** 2 + (selected.block.y + by * cell / 2 - centreY) ** 2
        return bDistance - aDistance
      })[0]!
    })()

  return { id: selected.block.id, corner: corner.corner }
}

const playMagnetNoise = (
  duration: number,
  volume: number,
  filterType: BiquadFilterType,
  filterFrequency: number,
): void => {
  const sound = beginGameSound(duration)
  if (!sound) return
  const { context, at, finish } = sound
  const nodes: AudioNode[] = []
  let source: AudioBufferSourceNode | undefined
  const own = <N extends AudioNode>(node: N): N => { nodes.push(node); return node }
  sound.onCleanup(() => {
    if (source) {
      source.onended = null
      try { source.stop() } catch { /* Already ended or unavailable. */ }
    }
    for (const node of nodes) {
      try { node.disconnect() } catch { /* Release every owned node. */ }
    }
  })
  try {
    const sampleCount = Math.ceil(context.sampleRate * duration)
    const buffer = context.createBuffer(1, sampleCount, context.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let index = 0; index < sampleCount; index++) {
      const decay = (1 - index / sampleCount) ** 3
      samples[index] = (Math.random() * 2 - 1) * decay
    }

    source = own(context.createBufferSource())
    const gain = own(context.createGain())
    const filter = own(context.createBiquadFilter())
    source.buffer = buffer
    filter.type = filterType
    filter.frequency.setValueAtTime(filterFrequency, at)
    gain.gain.setValueAtTime(0.0001, at)
    gain.gain.exponentialRampToValueAtTime(volume, at + 0.001)
    gain.gain.exponentialRampToValueAtTime(0.0001, at + duration)
    source.connect(filter)
    filter.connect(gain)
    gain.connect(context.destination)
    source.onended = finish
    source.start(at)
    source.stop(at + duration)
  } catch { finish() }
}

const playMagnetClick = (kind: 'join' | 'release', joins: number = 1): void => {
  if (kind === 'join') playMagnetNoise(0.012 + Math.min(joins, 4) * 0.001, 0.085, 'highpass', 950)
  else playMagnetNoise(0.02, 0.08, 'lowpass', 1250)
}

const boardCellSize = (bounds: BoardBounds): number =>
  clamp(Math.min(bounds.width / 8.2, bounds.height / 5.6), 44, 76)

const createBlockElement = (document: Document, id: number): HTMLButtonElement => {
  const el = document.createElement('button')
  el.type = 'button'
  el.className = 'magnetic-block'
  el.setAttribute('data-magnetic-id', id.toString())
  el.setAttribute('aria-keyshortcuts', 'Shift+Enter')
  const face = document.createElement('span')
  face.className = 'magnetic-block-face'
  face.setAttribute('aria-hidden', 'true')
  const eyes = document.createElement('span')
  eyes.className = 'magnetic-block-eyes'
  for (const side of ['left', 'right'] as const) {
    const eye = document.createElement('span')
    eye.className = `magnetic-block-eye magnetic-block-eye--${side}`
    const white = document.createElement('span')
    white.className = 'magnetic-block-eye-white'
    const pupil = document.createElement('span')
    pupil.className = 'magnetic-block-eye-pupil'
    white.append(pupil)
    eye.append(white)
    eyes.append(eye)
  }
  const mouth = document.createElement('span')
  mouth.className = 'magnetic-block-mouth'
  const cheeks = document.createElement('span')
  cheeks.className = 'magnetic-block-cheeks'
  face.append(eyes, cheeks, mouth)
  const count = document.createElement('span')
  count.className = 'magnetic-block-count'
  el.append(face, count)
  return el
}

export const mountMagneticBlocks = (element: Element): Stream.Stream<Message> =>
  Stream.callback<Message>(queue =>
    Effect.gen(function* () {
      const board = element as HTMLElement
      yield* Render.afterCommit

      yield* Effect.acquireRelease(
        Effect.sync(() => {
          let blocks: MountedBlock[] = []
          let bonds: MagneticBond[] = []
          let nextId = 0
          let nextTouchId = Number.MIN_SAFE_INTEGER
          const doc = board.ownerDocument
          const grid = createMagneticGrid(doc)
          const zoomIn = board.previousElementSibling?.querySelector<HTMLButtonElement>('[data-magnetic-camera="in"]')
          const zoomOut = board.previousElementSibling?.querySelector<HTMLButtonElement>('[data-magnetic-camera="out"]')
          const world = doc.createElement('div')
          world.className = 'magnetic-blocks-world'
          board.append(grid.layer, world)
          const drags = new Map<number, DragState>()
          const nativeTouches = new Map<number, number>()
          const adoptedPointers = new Map<number, number>()
          const snapTimers = new Set<number>()
          let camera = { x: 0, y: 0, scale: 1 }
          let lastTap: { key: string; x: number; y: number; time: number } | undefined
          const cancelDrag = (pointerId: number): void => {
            const drag = drags.get(pointerId)
            if (!drag) return
            drags.delete(pointerId)
            for (const [id, dragId] of adoptedPointers) if (dragId === pointerId) adoptedPointers.delete(id)
            for (const [touchId, id] of nativeTouches) if (id === pointerId) nativeTouches.delete(touchId)
            for (const id of drag.ids) blocks.find(block => block.id === id)?.el.classList.remove('magnetic-block--dragging')
            if (drag.grabbedId === null && ![...drags.values()].some(other => other.grabbedId === null)) {
              board.classList.remove('magnetic-blocks-board--panning')
            }
            if (drag.captured) {
              try { if (board.hasPointerCapture(pointerId)) board.releasePointerCapture(pointerId) } catch { /* Capture may already be gone. */ }
            }
          }
          const bounds = (): BoardBounds => {
            const rect = board.getBoundingClientRect()
            return { width: board.clientWidth || rect.width, height: board.clientHeight || rect.height }
          }
          let previousBounds = bounds()
          let cell = boardCellSize(previousBounds)
          const middle = () => ({ x: previousBounds.width / 2, y: previousBounds.height / 2 })
          let origin = middle()
          const localPoint = (clientX: number, clientY: number) => {
            const rect = board.getBoundingClientRect()
            return { x: clientX - rect.left - board.clientLeft, y: clientY - rect.top - board.clientTop }
          }
          const worldPoint = ({ clientX, clientY }: Pick<PointerEvent, 'clientX' | 'clientY'>) => {
            const point = localPoint(clientX, clientY)
            return { x: (point.x - camera.x) / camera.scale, y: (point.y - camera.y) / camera.scale }
          }
          const paintCamera = (): void => {
            world.style.transform = `translate3d(${camera.x}px, ${camera.y}px, 0) scale(${camera.scale})`
            if (zoomIn) zoomIn.disabled = camera.scale >= MAX_MAGNETIC_ZOOM
            if (zoomOut) zoomOut.disabled = camera.scale <= MIN_MAGNETIC_ZOOM
            grid.paint(previousBounds, origin, cell, camera, formatNumber)
          }
          const readBreakSpeed = (): number =>
            normalizeBreakSpeed(Number(board.getAttribute('data-magnetic-break-speed') ?? DEFAULT_BREAK_SPEED))
          let breakSpeed = readBreakSpeed()
          let muted = board.getAttribute('data-magnetic-muted') === 'true'
          let language = normalizeLanguage(board.getAttribute('data-magnetic-language') ?? 'en')
          let formatNumber = new Intl.NumberFormat(language)
          let faces = new Map<number, BlockFace>()
          let labels = new Map<number, MagneticLabelCorner>()

          const speechOptions = (): SpeechOptions => {
            const rate = Number(board.getAttribute('data-magnetic-speech-rate'))
            const pitch = Number(board.getAttribute('data-magnetic-speech-pitch'))
            return {
              ...(Number.isFinite(rate) && rate > 0 ? { rate } : {}),
              ...(Number.isFinite(pitch) && pitch > 0 ? { pitch } : {}),
              lang: board.getAttribute('data-magnetic-language') ?? 'en',
            }
          }

          // Spawning only adds loose blocks. Leave every existing group's face,
          // label and element untouched until its connections or language change.
          const colorBlocks = (targets = blocks): void => {
            const adding = targets !== blocks
            const sizes = new Map<number, number>()
            const colors = new Map<number, string>()
            const faceById = new Map<number, BlockFace>()
            const nextFaces = adding ? faces : new Map<number, BlockFace>()
            const nextLabels = adding ? labels : new Map<number, MagneticLabelCorner>()
            for (const component of componentsFor(targets, adding ? [] : bonds)) {
              const featuredId = [...component].sort((a, b) => a - b).find(id => faces.has(id))
                ?? component[Math.floor(Math.random() * component.length)]!
              const featuredFace = faces.get(featuredId) ?? BLOCK_FACES[Math.floor(Math.random() * BLOCK_FACES.length)]!
              nextFaces.set(featuredId, featuredFace)
              faceById.set(featuredId, featuredFace)
              for (const [index, id] of [...component].sort((a, b) => a - b).entries()) {
                sizes.set(id, component.length)
                colors.set(id, blockFillColor(component.length, index))
              }

              const priorLabels = component.flatMap(id => {
                const corner = labels.get(id)
                return corner ? [{ id, corner }] : []
              }).sort((a, b) => a.id - b.id)
              const placement = priorLabels
                .map(previous => labelPlacementFor(targets, component, cell, previous))
                .find((candidate, index) => candidate?.id === priorLabels[index]?.id)
                ?? labelPlacementFor(targets, component, cell)
              if (placement) nextLabels.set(placement.id, placement.corner)
            }
            faces = nextFaces
            labels = nextLabels
            for (const block of targets) {
              const size = sizes.get(block.id) ?? 1
              const labelCorner = labels.get(block.id)
              const outline = componentOutlineColor(size)
              block.el.style.setProperty('--magnetic-block-color', colors.get(block.id) ?? componentColor(size))
              if (outline) block.el.style.setProperty('--magnetic-block-outline', outline)
              else block.el.style.removeProperty('--magnetic-block-outline')
              block.el.style.setProperty('--magnetic-block-size', `${cell}px`)
              const face = block.el.querySelector('.magnetic-block-face')!
              const faceVariant = faceById.get(block.id)
              face.classList.toggle('magnetic-block-face--visible', faceVariant !== undefined)
              if (faceVariant) face.setAttribute('data-magnetic-face', faceVariant)
              else face.removeAttribute('data-magnetic-face')
              block.el.querySelector('.magnetic-block-count')!.textContent = labelCorner ? formatNumber.format(size) : ''
              block.el.classList.toggle('magnetic-block--has-count', labelCorner !== undefined)
              if (labelCorner) block.el.setAttribute('data-magnetic-label-corner', labelCorner)
              else block.el.removeAttribute('data-magnetic-label-corner')
              block.el.setAttribute('aria-label', tf('magneticBlocksGroup', language, formatNumber.format(size)))
            }
          }

          const paintBlock = (block: MountedBlock): void => {
            block.el.style.transform = `translate3d(${block.x - cell / 2}px, ${block.y - cell / 2}px, 0)`
          }
          const render = (): void => {
            blocks.forEach(paintBlock)
            colorBlocks()
          }

          const changeCamera = (next: MagneticCamera): void => {
            if (next.x === camera.x && next.y === camera.y && next.scale === camera.scale) return
            // Keep shapes held by other fingers under those fingers, even during a pinch.
            for (const drag of drags.values()) {
              if (drag.grabbedId === null) continue
              const x = (camera.x + drag.lastX * camera.scale - next.x) / next.scale
              const y = (camera.y + drag.lastY * camera.scale - next.y) / next.scale
              for (const block of blocks) if (drag.offsets.has(block.id)) {
                block.x += x - drag.lastX
                block.y += y - drag.lastY
                paintBlock(block)
              }
              drag.lastX = x
              drag.lastY = y
            }
            lastTap = undefined
            camera = next
            paintCamera()
          }

          const showSnap = (ids: readonly number[]): void => {
            if (doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
            const selected = new Set(ids)
            const group = blocks.filter(block => selected.has(block.id))
            for (const block of group) block.el.classList.remove('magnetic-block--snap')
            void world.offsetWidth
            const timer = window.setTimeout(() => {
              snapTimers.delete(timer)
              for (const block of group) if (block.snapTimer === timer) block.el.classList.remove('magnetic-block--snap')
            }, 420)
            for (const block of group) {
              block.snapTimer = timer
              block.el.classList.add('magnetic-block--snap')
            }
            snapTimers.add(timer)
          }

          const addBlock = (x: number, y: number): void => {
            const block: MountedBlock = { id: nextId, x, y, el: createBlockElement(doc, nextId) }
            nextId++
            blocks.push(block)
            world.appendChild(block.el)
          }

          const randomPosition = (): { x: number; y: number } | undefined => {
            const width = previousBounds.width / camera.scale
            const height = previousBounds.height / camera.scale
            if (width < cell || height < cell) return undefined
            const left = -camera.x / camera.scale + cell / 2
            const top = -camera.y / camera.scale + cell / 2
            const isOpen = (x: number, y: number): boolean =>
              blocks.every(block => Math.abs(x - block.x) >= cell || Math.abs(y - block.y) >= cell)
            for (let attempt = 0; attempt < 160; attempt++) {
              const x = left + Math.random() * (width - cell)
              const y = top + Math.random() * (height - cell)
              if (isOpen(x, y)) return { x, y }
            }
            // Each existing block can cover at most four points on a cell-spaced
            // lattice. Stop at the first vacancy instead of allocating the full grid.
            const columns = Math.floor(width / cell)
            const rows = Math.floor(height / cell)
            const total = columns * rows
            const start = Math.floor(Math.random() * total)
            for (let i = 0; i < Math.min(total, 4 * blocks.length + 1); i++) {
              const index = (start + i) % total
              const x = left + (index % columns) * (width - cell) / Math.max(1, columns - 1)
              const y = top + Math.floor(index / columns) * (height - cell) / Math.max(1, rows - 1)
              if (isOpen(x, y)) return { x, y }
            }
            return undefined
          }

          const spawn = (amount: number): void => {
            if (previousBounds.width <= 0 || previousBounds.height <= 0) return
            for (let i = 0; i < amount; i++) {
              let point = randomPosition()
              while (!point) {
                // The visible area is full. Reveal more space around the same
                // centre, even for builds larger than the manual zoom range.
                const { x, y } = middle()
                changeCamera({ x: x + (camera.x - x) * .8, y: y + (camera.y - y) * .8, scale: camera.scale * .8 })
                point = randomPosition()
              }
              addBlock(point.x, point.y)
            }
            const added = blocks.slice(-amount)
            added.forEach(paintBlock)
            colorBlocks(added)
          }

          const removeNewestBlock = (): void => {
            const block = blocks.at(-1)
            if (!block) return
            for (const drag of drags.values()) if (drag.ids.includes(block.id)) cancelDrag(drag.pointerId)
            bonds = removeBondsFor(bonds, block.id)
            block.el.remove()
            blocks = blocks.filter(candidate => candidate.id !== block.id)
            render()
          }

          const componentFor = (id: number): number[] =>
            componentsFor(blocks, bonds).find(component => component.includes(id)) ?? [id]

          const blockIdAt = (target: EventTarget | null): number | null | undefined => {
            if (!(target instanceof Element) || !board.contains(target)) return undefined
            const block = target.closest('[data-magnetic-id]')
            return block ? Number(block.getAttribute('data-magnetic-id')) : null
          }

          const arrange = (ids: readonly number[]): void => {
            if ([...drags.values()].some(drag => drag.ids.some(id => ids.includes(id)))) return
            const next = arrangeNextRectangle(blocks, bonds, ids, cell)
            if (!next) return
            for (const point of next.positions) {
              const block = blocks.find(block => block.id === point.id)!
              block.x = point.x
              block.y = point.y
            }
            bonds = [...next.bonds]
            render()
            showSnap(ids)
          }

          const announceGroup = (ids: readonly number[]): void => {
            if (board.getAttribute('data-magnetic-muted') === 'true') return
            const rectangle = rectangleForGroup(blocks.filter(block => ids.includes(block.id)), cell) ?? null
            try { warmAudio() } catch { /* Narration can still be attempted. */ }
            Queue.offerUnsafe(queue, TappedGroup({ count: ids.length, rectangle }))
          }

          const tap = (id: number, event: Pick<PointerEvent, 'clientX' | 'clientY' | 'timeStamp'>): void => {
            const ids = componentFor(id)
            const key = [...ids].sort((a, b) => a - b).join(',')
            const { clientX: x, clientY: y, timeStamp: time } = event
            if (lastTap?.key === key && time >= lastTap.time && time - lastTap.time <= DOUBLE_TAP_MS &&
              Math.hypot(x - lastTap.x, y - lastTap.y) <= Math.max(24, cell * camera.scale)) {
              lastTap = undefined
              arrange(ids)
            } else {
              lastTap = { key, x, y, time }
              announceGroup(ids)
            }
          }

          const onBlockClick = (event: MouseEvent): void => {
            // Native pointer and touch releases are handled by the drag stream.
            if (event.detail !== 0) return
            const id = blockIdAt(event.target)
            if (typeof id === 'number' && blocks.some(block => block.id === id)) announceGroup(componentFor(id))
          }

          const onBlockKey = (event: KeyboardEvent): void => {
            if (event.key !== 'Enter' || !event.shiftKey || event.repeat) return
            const id = blockIdAt(event.target)
            if (typeof id !== 'number' || !blocks.some(block => block.id === id)) return
            event.preventDefault()
            arrange(componentFor(id))
          }

          const offsetsFor = (ids: readonly number[], x: number, y: number): Map<number, { x: number; y: number }> =>
            new Map(ids.flatMap(id => {
              const block = blocks.find(candidate => candidate.id === id)
              return block ? [[id, { x: block.x - x, y: block.y - y }] as const] : []
            }))

          const moveDraggedBlocks = (drag: DragState, point: { x: number; y: number }): void => {
            if (drag.grabbedId === null) return
            const grabbed = blocks.find(block => block.id === drag.grabbedId)
            const grabbedOffset = drag.offsets.get(drag.grabbedId)
            if (!grabbed || !grabbedOffset) return
            const desiredX = point.x + grabbedOffset.x
            const desiredY = point.y + grabbedOffset.y
            const rawDx = desiredX - grabbed.x
            const rawDy = desiredY - grabbed.y
            for (const block of blocks) {
              if (!drag.offsets.has(block.id)) continue
              block.x += rawDx
              block.y += rawDy
              paintBlock(block)
            }
          }

          const startDrag = (event: Pick<PointerEvent, 'pointerId' | 'pointerType' | 'button' | 'target' | 'clientX' | 'clientY' | 'timeStamp'>, fromPointer = true): boolean => {
            if (drags.has(event.pointerId) || event.button !== 0) return false
            const id = blockIdAt(event.target)
            if (id === undefined || ![event.clientX, event.clientY, event.timeStamp].every(Number.isFinite)) return false
            if (id !== null && !blocks.some(block => block.id === id)) return false
            const point = id === null ? { x: event.clientX, y: event.clientY } : worldPoint(event)
            const ids = id === null ? [] : componentFor(id)
            const active = [...drags.values()]
            if (id === null ? active.filter(drag => drag.grabbedId === null).length >= 2 : active.some(drag => drag.offsets.has(id))) return false
            let captured = false
            if (event.pointerType !== 'touch') {
              try { board.setPointerCapture(event.pointerId); captured = true } catch { /* Document listeners keep the drag active. */ }
            }
            drags.set(event.pointerId, {
              pointerId: event.pointerId,
              captured,
              touchPointer: event.pointerType === 'touch',
              fromPointer,
              paired: fromPointer,
              grabbedId: id,
              ids,
              offsets: offsetsFor(ids, point.x, point.y),
              lastX: point.x,
              lastY: point.y,
              lastTime: event.timeStamp,
              startClientX: event.clientX,
              startClientY: event.clientY,
              startedAt: event.timeStamp,
              moved: false,
              brokeApart: false,
            })
            if (id === null) board.classList.add('magnetic-blocks-board--panning')
            for (const draggedId of ids) blocks.find(block => block.id === draggedId)?.el.classList.add('magnetic-block--dragging')
            return true
          }

          const moveDrag = (event: Pick<PointerEvent, 'pointerId' | 'clientX' | 'clientY' | 'timeStamp'>): boolean => {
            const drag = drags.get(event.pointerId)
            if (!drag) return false
            if (event.timeStamp < drag.lastTime || ![event.clientX, event.clientY, event.timeStamp].every(Number.isFinite)) return true
            if (drag.grabbedId === null) {
              const dx = event.clientX - drag.lastX
              const dy = event.clientY - drag.lastY
              const other = [...drags.values()].find(item => item !== drag && item.grabbedId === null)
              if (other) {
                const distance = (x: number, y: number) => Math.max(20, Math.hypot(x - other.lastX, y - other.lastY))
                const ratio = distance(event.clientX, event.clientY) / distance(drag.lastX, drag.lastY)
                const focus = localPoint((drag.lastX + other.lastX) / 2, (drag.lastY + other.lastY) / 2)
                changeCamera(zoomAt(camera, ratio, focus, { x: focus.x + dx / 2, y: focus.y + dy / 2 }))
              } else changeCamera({ ...camera, x: camera.x + dx, y: camera.y + dy })
              drag.lastX = event.clientX
              drag.lastY = event.clientY
              drag.lastTime = event.timeStamp
              return true
            }
            if (!drag.moved && Math.hypot(event.clientX - drag.startClientX, event.clientY - drag.startClientY) <= TAP_SLOP) return true
            drag.moved = true
            lastTap = undefined
            const point = worldPoint(event)
            const elapsed = event.timeStamp - drag.lastTime
            const speed = elapsed > 12 ? Math.hypot(point.x - drag.lastX, point.y - drag.lastY) * camera.scale * 1000 / elapsed : 0
            if (speed > breakSpeed && drag.ids.length > 1 && !drag.brokeApart) {
              const split = splitComponentAtBestBond(blocks, bonds, drag.grabbedId, point.x - drag.lastX, point.y - drag.lastY)
              if (split) {
                const equation = splitEquation(drag.ids.length, split.draggedIds.length)
                bonds = split.bonds
                for (const id of drag.ids) blocks.find(block => block.id === id)?.el.classList.remove('magnetic-block--dragging')
                drag.ids = split.draggedIds
                drag.offsets = offsetsFor(drag.ids, point.x, point.y)
                drag.brokeApart = true
                for (const id of drag.ids) blocks.find(block => block.id === id)?.el.classList.add('magnetic-block--dragging')
                colorBlocks()
                if (!muted) {
                  playMagnetClick('release')
                  const options = speechOptions()
                  speakNow(arithmeticExpressionForSpeech(equation, options.lang ?? 'en'), options)
                }
              }
            }
            moveDraggedBlocks(drag, point)
            drag.lastX = point.x
            drag.lastY = point.y
            drag.lastTime = event.timeStamp
            return true
          }

          const endDrag = (event: Pick<PointerEvent, 'pointerId' | 'clientX' | 'clientY' | 'timeStamp' | 'type'>): boolean => {
            const drag = drags.get(event.pointerId)
            if (!drag) return false
            if (event.type !== 'pointerup') {
              cancelDrag(event.pointerId)
              lastTap = undefined
              return true
            }
            if (![event.clientX, event.clientY, event.timeStamp].every(Number.isFinite) || event.timeStamp < drag.startedAt) {
              cancelDrag(event.pointerId)
              return true
            }
            if (drag.grabbedId === null) {
              moveDrag(event)
              cancelDrag(event.pointerId)
              return true
            }
            if (!drag.moved && Math.hypot(event.clientX - drag.startClientX, event.clientY - drag.startClientY) <= TAP_SLOP) {
              cancelDrag(event.pointerId)
              if (event.timeStamp - drag.startedAt <= 500) tap(drag.grabbedId, event)
              return true
            }
            lastTap = undefined
            if (event.timeStamp >= drag.lastTime) moveDraggedBlocks(drag, worldPoint(event))
            cancelDrag(event.pointerId)
            const heldIds = new Set([...drags.values()].flatMap(other => other.ids))
            // Held shapes remain collision obstacles, but cannot be snap targets.
            const snapped = snapTogether(blocks, bonds, drag.ids, cell, cell * SNAP_DISTANCE_FACTOR, undefined, drag.grabbedId, heldIds)
            bonds = snapped.bonds
            const joins = snapped.joins.length
            const equation = joins > 0 ? joinEquation(snapped.summands) : undefined
            if (joins > 0) showSnap(snapped.ids)
            render()
            if (!muted && event.type === 'pointerup') {
              warmAudio()
              if (joins > 0) playMagnetClick('join', joins)
              if (equation) {
                const options = speechOptions()
                const language = options.lang ?? 'en'
                speakNow(arithmeticExpressionForSpeech(equation, language), options)
              }
            }
            return true
          }

          const sameStart = (drag: DragState, touch: Pick<Touch, 'clientX' | 'clientY'>, time: number): boolean =>
            Math.hypot(drag.startClientX - touch.clientX, drag.startClientY - touch.clientY) <= 1 && Math.abs(drag.startedAt - time) <= 40
          const onPointerDown = (event: PointerEvent): void => {
            if (event.button !== 0) return
            if (event.pointerType === 'touch') {
              const blockId = blockIdAt(event.target)
              const native = [...drags.values()].find(drag => !drag.fromPointer && !drag.paired && drag.grabbedId === blockId && sameStart(drag, event, event.timeStamp))
              if (native) {
                native.paired = true
                adoptedPointers.set(event.pointerId, native.pointerId)
                event.preventDefault()
                return
              }
            }
            if (startDrag(event)) event.preventDefault()
          }
          const onPointerMove = (event: PointerEvent): void => {
            if (!adoptedPointers.has(event.pointerId) && ![...nativeTouches.values()].includes(event.pointerId) && moveDrag(event)) event.preventDefault()
          }
          const finishDrag = (event: PointerEvent): void => {
            const owner = adoptedPointers.get(event.pointerId) ?? ([...nativeTouches.values()].includes(event.pointerId) ? event.pointerId : undefined)
            if (owner !== undefined) {
              if (event.type === 'pointercancel') endDrag({ pointerId: owner, clientX: event.clientX, clientY: event.clientY, timeStamp: event.timeStamp, type: event.type })
              else if (event.type === 'pointerup') adoptedPointers.delete(event.pointerId)
              event.preventDefault()
              return
            }
            if (endDrag(event)) event.preventDefault()
          }
          const eachTouch = (event: TouchEvent, action: (touch: Touch) => boolean): void => {
            let handled = false
            for (let index = 0; index < event.changedTouches.length; index++) {
              const touch = typeof event.changedTouches.item === 'function' ? event.changedTouches.item(index) : event.changedTouches[index]
              if (touch && action(touch)) handled = true
            }
            if (handled) event.preventDefault()
          }
          const touchStart = (event: TouchEvent): void => eachTouch(event, touch => {
            if (nativeTouches.has(touch.identifier)) return false
            const blockId = blockIdAt(touch.target)
            if (blockId === undefined) return false
            const pointer = [...drags.values()].find(drag => drag.touchPointer && drag.fromPointer && ![...nativeTouches.values()].includes(drag.pointerId)
              && drag.grabbedId === blockId && sameStart(drag, touch, event.timeStamp))
            if (pointer) {
              nativeTouches.set(touch.identifier, pointer.pointerId)
              adoptedPointers.set(pointer.pointerId, pointer.pointerId)
              return true
            }
            const id = nextTouchId++
            if (!startDrag({ pointerId: id, pointerType: 'touch', button: 0, target: touch.target, clientX: touch.clientX, clientY: touch.clientY, timeStamp: event.timeStamp }, false)) return false
            nativeTouches.set(touch.identifier, id)
            return true
          })
          const touchMove = (event: TouchEvent): void => eachTouch(event, touch => {
            const id = nativeTouches.get(touch.identifier)
            return id !== undefined && moveDrag({ pointerId: id, clientX: touch.clientX, clientY: touch.clientY, timeStamp: event.timeStamp })
          })
          const touchEnd = (event: TouchEvent): void => eachTouch(event, touch => {
            const id = nativeTouches.get(touch.identifier)
            return id !== undefined && endDrag({ pointerId: id, clientX: touch.clientX, clientY: touch.clientY, timeStamp: event.timeStamp, type: event.type === 'touchend' ? 'pointerup' : 'pointercancel' })
          })

          const cancelDrags = (): void => {
            for (const pointerId of drags.keys()) cancelDrag(pointerId)
            lastTap = undefined
          }
          const onVisibility = (): void => { if (doc.hidden) cancelDrags() }

          const onWheel = (event: WheelEvent): void => {
            if (!event.deltaY || ![event.deltaY, event.clientX, event.clientY].every(Number.isFinite)) return
            event.preventDefault()
            const pixels = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? previousBounds.height : 1)
            changeCamera(zoomAt(camera, Math.exp(-clamp(pixels, -120, 120) * .002), localPoint(event.clientX, event.clientY)))
          }

          const cleanup = (): void => {
            cancelDrags()
            for (const timer of snapTimers) window.clearTimeout(timer)
            snapTimers.clear()
            world.remove()
            grid.layer.remove()
          }

          let initialSpawned = false
          const onResize = (): void => {
            const area = bounds()
            if (area.width <= 0 || area.height <= 0) return
            if (!initialSpawned) {
              previousBounds = area
              origin = middle()
              cell = boardCellSize(area)
              initialSpawned = true
              paintCamera()
              spawn(INITIAL_BLOCKS)
            } else if (area.width !== previousBounds.width || area.height !== previousBounds.height) {
              cancelDrags()
              camera = { ...camera, x: camera.x + (area.width - previousBounds.width) / 2, y: camera.y + (area.height - previousBounds.height) / 2 }
              previousBounds = area
              paintCamera()
            }
          }

          let spawnedFor = Number(board.getAttribute('data-magnetic-spawn-id')) || 0
          let removedFor = Number(board.getAttribute('data-magnetic-remove-id')) || 0
          let centeredFor = Number(board.getAttribute('data-magnetic-center-id')) || 0
          let zoomSteps = Number(board.getAttribute('data-magnetic-zoom-steps')) || 0
          const onBoardRequest = (): void => {
            const nextSpawnId = Number(board.getAttribute('data-magnetic-spawn-id')) || 0
            const nextRemoveId = Number(board.getAttribute('data-magnetic-remove-id')) || 0
            const nextCenterId = Number(board.getAttribute('data-magnetic-center-id')) || 0
            const nextZoomSteps = Number(board.getAttribute('data-magnetic-zoom-steps'))
            breakSpeed = readBreakSpeed()
            muted = board.getAttribute('data-magnetic-muted') === 'true'
            if (nextSpawnId !== spawnedFor) {
              spawnedFor = nextSpawnId
              spawn(3 + Math.floor(Math.random() * 4))
            }
            if (nextRemoveId !== removedFor) {
              removedFor = nextRemoveId
              removeNewestBlock()
            }
            if (nextCenterId !== centeredFor) {
              centeredFor = nextCenterId
              cancelDrags()
              const { x, y } = middle()
              camera = blocks.length ? centerMagneticView(blocks, cell, previousBounds) : { x: x - origin.x, y: y - origin.y, scale: 1 }
              paintCamera()
            }
            if (Number.isSafeInteger(nextZoomSteps) && nextZoomSteps !== zoomSteps) {
              changeCamera(zoomAt(camera, 1.25 ** clamp(nextZoomSteps - zoomSteps, -100, 100), middle()))
              zoomSteps = nextZoomSteps
            }
            const nextLanguage = normalizeLanguage(board.getAttribute('data-magnetic-language') ?? 'en')
            if (nextLanguage !== language) {
              language = nextLanguage
              formatNumber = new Intl.NumberFormat(language)
              paintCamera()
              colorBlocks()
            }
          }
          const resizeObserver = new ResizeObserver(onResize)
          const spawnObserver = new MutationObserver(onBoardRequest)
          resizeObserver.observe(board)
          spawnObserver.observe(board, { attributes: true, attributeFilter: ['data-magnetic-spawn-id', 'data-magnetic-remove-id', 'data-magnetic-center-id', 'data-magnetic-zoom-steps', 'data-magnetic-break-speed', 'data-magnetic-muted', 'data-magnetic-language'] })
          board.addEventListener('wheel', onWheel, { passive: false })
          board.addEventListener('pointerdown', onPointerDown)
          board.addEventListener('click', onBlockClick)
          board.addEventListener('keydown', onBlockKey)
          doc.addEventListener('pointermove', onPointerMove, { capture: true })
          doc.addEventListener('pointerup', finishDrag, { capture: true })
          doc.addEventListener('pointercancel', finishDrag, { capture: true })
          board.addEventListener('lostpointercapture', finishDrag)
          board.addEventListener('touchstart', touchStart, { passive: false })
          doc.addEventListener('touchmove', touchMove, { capture: true, passive: false })
          doc.addEventListener('touchend', touchEnd, { capture: true, passive: false })
          doc.addEventListener('touchcancel', touchEnd, { capture: true, passive: false })
          doc.addEventListener('visibilitychange', onVisibility)
          doc.defaultView?.addEventListener('blur', cancelDrags)
          onResize()

          return { doc, resizeObserver, spawnObserver, onWheel, onPointerDown, onBlockClick, onBlockKey, onPointerMove, finishDrag, touchStart, touchMove, touchEnd, onVisibility, cancelDrags, cleanup }
        }),
        ({ doc, resizeObserver, spawnObserver, onWheel, onPointerDown, onBlockClick, onBlockKey, onPointerMove, finishDrag, touchStart, touchMove, touchEnd, onVisibility, cancelDrags, cleanup }) => Effect.sync(() => {
          resizeObserver.disconnect()
          spawnObserver.disconnect()
          board.removeEventListener('wheel', onWheel)
          board.removeEventListener('pointerdown', onPointerDown)
          board.removeEventListener('click', onBlockClick)
          board.removeEventListener('keydown', onBlockKey)
          doc.removeEventListener('pointermove', onPointerMove, { capture: true })
          doc.removeEventListener('pointerup', finishDrag, { capture: true })
          doc.removeEventListener('pointercancel', finishDrag, { capture: true })
          board.removeEventListener('lostpointercapture', finishDrag)
          board.removeEventListener('touchstart', touchStart)
          doc.removeEventListener('touchmove', touchMove, { capture: true })
          doc.removeEventListener('touchend', touchEnd, { capture: true })
          doc.removeEventListener('touchcancel', touchEnd, { capture: true })
          doc.removeEventListener('visibilitychange', onVisibility)
          doc.defaultView?.removeEventListener('blur', cancelDrags)
          cleanup()
        }),
      )
      return yield* Effect.never
    }),
  )

export const view = (model: Model, language: string, muted: boolean, speech: SpeechOptions) => {
  const h = html<Message>()

  const icon = (path: string) => h.svg([
    h.ViewBox('0 0 28 28'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [h.path([h.D(path), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2.4'),
    h.StrokeLinecap('round'), h.StrokeLinejoin('round')], [])])
  const cameraButton = (label: string, path: string, message: Message) => h.button([
    h.Class('btn btn-secondary magnetic-blocks-camera'), h.Type('button'), h.AriaLabel(label),
    h.Attribute('data-magnetic-camera', message._tag === 'MagneticBlocksZoomView' ? message.direction : 'center'),
    h.Attribute('title', label), h.OnClick(message),
  ], [icon(path)])
  const lens = 'M18.5 18.5 25 25M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M8 12h8'
  const spawn = t('magneticBlocksSpawn', language)
  const remove = t('magneticBlocksRemove', language)
  return h.div(
    [h.Class('page magnetic-blocks-page')],
    [
      h.div([h.Class('card magnetic-blocks-card')], [
        h.div([h.Class('magnetic-blocks-heading')], [
          h.h1([h.Class('title')], [t('magneticBlocksTitle', language)]),
          h.div([h.Class('magnetic-blocks-actions'), h.Role('group'), h.AriaLabel(t('magneticBlocksTitle', language))], [
            h.button([
              h.Class('btn btn-primary magnetic-blocks-spawn'),
              h.Type('button'), h.AriaLabel(spawn), h.Attribute('title', spawn), h.OnClick(SpawnBlocks()),
            ], [icon('M2 15h10v10H2zM2 3h10v10H2zM14 15h10v10H14zM17 8h9M21.5 3.5v9'), h.span([], [spawn])]),
            h.button([
              h.Class('btn btn-secondary magnetic-blocks-remove'), h.Type('button'), h.AriaLabel(remove),
              h.Attribute('title', remove), h.OnClick(RemoveBlock()),
            ], [icon('M2 12h13v13H2zM16 7h10'), h.span([], [remove])]),
            cameraButton(t('magneticBlocksZoomOut', language), lens, ZoomView({ direction: 'out' })),
            cameraButton(t('magneticBlocksCenter', language), 'M4 10V4h6M18 4h6v6M24 18v6h-6M10 24H4v-6M10 10h8v8h-8z', CenterView()),
            cameraButton(t('magneticBlocksZoomIn', language), lens + 'M12 8v8', ZoomView({ direction: 'in' })),
          ]),
        ]),
        h.div([
          h.Class('magnetic-blocks-board'),
          h.Attribute('data-magnetic-spawn-id', model.spawnId.toString()),
          h.Attribute('data-magnetic-remove-id', model.removeId.toString()),
          h.Attribute('data-magnetic-center-id', model.centerId.toString()),
          h.Attribute('data-magnetic-zoom-steps', model.zoomSteps.toString()),
          h.Attribute('data-multitouch-owned', 'true'),
          h.Attribute('data-magnetic-break-speed', model.breakSpeed.toString()),
          h.Attribute('data-magnetic-muted', muted.toString()),
          h.Attribute('data-magnetic-speech-rate', String(speech.rate ?? '')),
          h.Attribute('data-magnetic-speech-pitch', String(speech.pitch ?? '')),
          h.Attribute('data-magnetic-language', speech.lang ?? language),
          h.OnMount({ name: 'magneticBlocks', f: mountMagneticBlocks }),
        ], []),
      ]),
    ],
  )
}
