import { Schema as S } from 'effect'
import type { StringKey } from '../i18n'

export const SequenceKind = S.Union([
  S.Literal('counting'),
  S.Literal('evens'),
  S.Literal('pairs'),
  S.Literal('triangles'),
  S.Literal('squares'),
  S.Literal('fives'),
  S.Literal('threes'),
  S.Literal('fours'),
  S.Literal('odds'),
  S.Literal('sixes'),
  S.Literal('sevens'),
  S.Literal('eights'),
  S.Literal('nines'),
  S.Literal('tens'),
  S.Literal('fibonacci'),
  S.Literal('doubling'),
  S.Literal('rectangles'),
  S.Literal('centeredSquares'),
  S.Literal('centeredHexagons'),
])
export type SequenceKind = typeof SequenceKind.Type

export interface UnitCell {
  readonly x: number
  readonly y: number
}

export interface GrowingNumbersPuzzle {
  readonly kind: SequenceKind
  readonly labelKey: StringKey
  readonly terms: readonly [number, number, number, ...number[]]
  readonly candidates: readonly [number, number, number]
}

export const PUZZLES = [
  { kind: 'counting', labelKey: 'sequenceCounting', terms: [1, 2, 3], candidates: [2, 1, 3] },
  { kind: 'evens', labelKey: 'sequenceEvens', terms: [2, 4, 6], candidates: [1, 3, 2] },
  { kind: 'threes', labelKey: 'sequenceThrees', terms: [3, 6, 9], candidates: [2, 4, 3] },
  { kind: 'fours', labelKey: 'sequenceFours', terms: [4, 8, 12], candidates: [4, 3, 5] },
  { kind: 'fives', labelKey: 'sequenceFives', terms: [5, 10, 15], candidates: [6, 5, 4] },
  { kind: 'sixes', labelKey: 'sequenceSixes', terms: [6, 12, 18], candidates: [4, 5, 6] },
  { kind: 'sevens', labelKey: 'sequenceSevens', terms: [7, 14, 21], candidates: [7, 8, 6] },
  { kind: 'eights', labelKey: 'sequenceEights', terms: [8, 16, 24], candidates: [7, 8, 9] },
  { kind: 'nines', labelKey: 'sequenceNines', terms: [9, 18, 27], candidates: [10, 8, 9] },
  { kind: 'tens', labelKey: 'sequenceTens', terms: [10, 20, 30], candidates: [10, 8, 9] },
  { kind: 'odds', labelKey: 'sequenceOdds', terms: [1, 3, 5], candidates: [3, 2, 1] },
  { kind: 'doubling', labelKey: 'sequenceDoubling', terms: [1, 2, 4], candidates: [1, 2, 3] },
  { kind: 'fibonacci', labelKey: 'sequenceFibonacci', terms: [1, 1, 2, 3], candidates: [1, 3, 2] },
  { kind: 'triangles', labelKey: 'sequenceTriangles', terms: [1, 3, 6], candidates: [2, 3, 4] },
  { kind: 'rectangles', labelKey: 'sequenceRectangles', terms: [2, 6, 12], candidates: [4, 8, 6] },
  { kind: 'centeredSquares', labelKey: 'sequenceCenteredSquares', terms: [1, 5, 13], candidates: [4, 8, 12] },
  { kind: 'centeredHexagons', labelKey: 'sequenceCenteredHexagons', terms: [1, 7, 19], candidates: [12, 6, 18] },
  { kind: 'squares', labelKey: 'sequenceSquares', terms: [1, 4, 9], candidates: [3, 5, 4] },
] as const satisfies readonly GrowingNumbersPuzzle[]

/** Returns the zero-based term for every sequence family, with no lesson-length cap. */
export const sequenceTermAt = (kind: SequenceKind, index: number): number => {
  const step = (Number.isFinite(index) ? Math.max(0, Math.trunc(index)) : 0) + 1
  switch (kind) {
    case 'counting': return step
    case 'evens':
    case 'pairs': return step * 2
    case 'triangles': return step * (step + 1) / 2
    case 'squares': return step ** 2
    case 'fives': return step * 5
    case 'threes': return step * 3
    case 'fours': return step * 4
    case 'odds': return step * 2 - 1
    case 'sixes': return step * 6
    case 'sevens': return step * 7
    case 'eights': return step * 8
    case 'nines': return step * 9
    case 'tens': return step * 10
    case 'fibonacci': {
      let a = 0
      let b = 1
      for (let i = 1; i < step && Number.isFinite(b); i++) {
        const next = a + b
        a = b
        b = next
      }
      return b
    }
    case 'doubling': return 2 ** (step - 1)
    case 'rectangles': return step * (step + 1)
    case 'centeredSquares': return step ** 2 + (step - 1) ** 2
    case 'centeredHexagons': return 3 * step * (step - 1) + 1
  }
}

const rowCells = (length: number, y = 0): UnitCell[] =>
  Array.from({ length: Math.max(0, length) }, (_, x) => ({ x, y }))

const normalizedCells = (cells: readonly UnitCell[]): UnitCell[] => {
  if (cells.length === 0) return []
  const minX = Math.min(...cells.map(cell => cell.x))
  const minY = Math.min(...cells.map(cell => cell.y))
  return cells.map(cell => ({ x: cell.x - minX, y: cell.y - minY }))
}

const stackedGroups = (count: number, groupSize: number): UnitCell[] =>
  Array.from({ length: count }, (_, index) => ({
    x: Math.floor(index / groupSize),
    y: index % groupSize,
  }))

const tiledPairs = (count: number): UnitCell[] =>
  Array.from({ length: count }, (_, index) => {
    const group = Math.floor(index / 4)
    const withinGroup = index % 4
    return { x: group * 2 + withinGroup % 2, y: Math.floor(withinGroup / 2) }
  })

export const triangleCells = (order: number): UnitCell[] =>
  Array.from({ length: Math.max(0, order) }, (_, y) => rowCells(y + 1, y)).flat()

export const squareCells = (order: number): UnitCell[] =>
  Array.from({ length: Math.max(0, order) }, (_, y) => rowCells(order, y)).flat()

export const rectangleCells = (order: number): UnitCell[] =>
  Array.from({ length: Math.max(0, order) }, (_, y) => rowCells(order + 1, y)).flat()

export const oddCells = (total: number): UnitCell[] => {
  const count = Math.max(0, Math.floor(total))
  const left = -Math.floor(count / 2)
  return Array.from({ length: count }, (_, index) => ({ x: left + index, y: 0 }))
}

export const doublingCells = (total: number): UnitCell[] => {
  const count = Math.max(0, Math.floor(total))
  if (count === 0) return []
  const width = 2 ** Math.ceil(Math.log2(count) / 2)
  const height = Math.ceil(count / width)
  return Array.from({ length: height }, (_, y) => rowCells(Math.min(width, count - y * width), y)).flat()
}

export const centeredSquareCells = (order: number): UnitCell[] => {
  const radius = Math.max(0, Math.floor(order) - 1)
  const cells: UnitCell[] = []
  for (let y = -radius; y <= radius; y++) {
    for (let x = -radius; x <= radius; x++) {
      if (Math.abs(x) + Math.abs(y) <= radius) cells.push({ x, y })
    }
  }
  return cells
}

const HEX_ROW_HEIGHT = Math.sqrt(3) / 2

export const centeredHexagonCells = (order: number): UnitCell[] => {
  const radius = Math.max(0, Math.floor(order) - 1)
  const cells: UnitCell[] = []
  for (let axialY = -radius; axialY <= radius; axialY++) {
    for (let axialX = -radius; axialX <= radius; axialX++) {
      if (Math.max(Math.abs(axialX), Math.abs(axialY), Math.abs(-axialX - axialY)) <= radius) {
        cells.push({ x: axialX + axialY / 2, y: axialY * HEX_ROW_HEIGHT })
      }
    }
  }
  return cells
}

const triangularOrder = (total: number): number => {
  const order = (Math.sqrt(8 * total + 1) - 1) / 2
  return Number.isInteger(order) ? order : 0
}

const rectangularOrder = (total: number): number => {
  const order = (Math.sqrt(4 * total + 1) - 1) / 2
  return Number.isInteger(order) ? order : 0
}

const centeredSquareOrder = (total: number): number => {
  const order = (1 + Math.sqrt(2 * total - 1)) / 2
  return Number.isInteger(order) ? order : 0
}

const centeredHexagonOrder = (total: number): number => {
  const order = (3 + Math.sqrt(12 * total - 3)) / 6
  return Number.isInteger(order) ? order : 0
}

export const cellsForTotal = (kind: SequenceKind, total: number): UnitCell[] => {
  const count = Math.max(0, Math.floor(total))
  switch (kind) {
    case 'fibonacci':
    case 'counting': return rowCells(count)
    case 'evens': return stackedGroups(count, 2)
    case 'pairs': return stackedGroups(count, 2)
    case 'triangles': return triangleCells(triangularOrder(count))
    case 'squares': return squareCells(Number.isInteger(Math.sqrt(count)) ? Math.sqrt(count) : 0)
    case 'sixes':
    case 'sevens':
    case 'eights':
    case 'nines':
    case 'tens': {
      const width = sequenceTermAt(kind, 0)
      return Array.from({ length: count }, (_, i) => ({ x: i % width, y: Math.floor(i / width) }))
    }
    case 'fives': return Array.from({ length: count }, (_, index) => ({ x: index % 5, y: Math.floor(index / 5) }))
    case 'threes': return stackedGroups(count, 3)
    case 'fours': return tiledPairs(count)
    case 'odds': return oddCells(count)
    case 'doubling': return doublingCells(count)
    case 'rectangles': return rectangleCells(rectangularOrder(count))
    case 'centeredSquares': return centeredSquareCells(centeredSquareOrder(count))
    case 'centeredHexagons': return centeredHexagonCells(centeredHexagonOrder(count))
  }
}

export interface SequenceGrid {
  readonly columns: number
  readonly rows: number
}

/** A constant-node SVG grid for sequence families whose unit shapes fill a rectangle exactly. */
export const sequenceGridForTotal = (kind: SequenceKind, total: number): SequenceGrid | undefined => {
  const count = Number.isFinite(total) ? Math.max(0, Math.floor(total)) : 0
  if (count === 0) return undefined
  switch (kind) {
    case 'counting':
    case 'odds': return { columns: count, rows: 1 }
    case 'evens':
    case 'pairs': return count % 2 === 0 ? { columns: count / 2, rows: 2 } : undefined
    case 'squares': {
      const side = Math.sqrt(count)
      return Number.isInteger(side) ? { columns: side, rows: side } : undefined
    }
    case 'fibonacci':
    case 'sixes':
    case 'sevens':
    case 'eights':
    case 'nines':
    case 'tens': {
      const columns = sequenceTermAt(kind, 0)
      return count % columns === 0 ? { columns, rows: count / columns } : undefined
    }
    case 'fives': return count % 5 === 0 ? { columns: 5, rows: count / 5 } : undefined
    case 'threes': return count % 3 === 0 ? { columns: count / 3, rows: 3 } : undefined
    case 'fours': return count % 4 === 0 ? { columns: count / 2, rows: 2 } : undefined
    case 'doubling': {
      const columns = 2 ** Math.ceil(Math.log2(count) / 2)
      const rows = Math.ceil(count / columns)
      return columns * rows === count ? { columns, rows } : undefined
    }
    case 'rectangles': {
      const order = rectangularOrder(count)
      return order > 0 ? { columns: order + 1, rows: order } : undefined
    }
    case 'triangles':
    case 'centeredSquares':
    case 'centeredHexagons': return undefined
  }
}

export const cellKey = (cell: UnitCell): string => `${cell.x}:${cell.y}`

export const spatiallySortedCells = (cells: readonly UnitCell[]): UnitCell[] =>
  cells
    .map((cell, index) => ({ cell, index }))
    .sort((a, b) => a.cell.y - b.cell.y || a.cell.x - b.cell.x || a.index - b.index)
    .map(({ cell }) => cell)

export const growthCells = (puzzle: GrowingNumbersPuzzle): UnitCell[] => {
  const old = new Set(cellsForTotal(puzzle.kind, previousTotalFor(puzzle)).map(cellKey))
  return cellsForTotal(puzzle.kind, finalTotalFor(puzzle)).filter(cell => !old.has(cellKey(cell)))
}

export const answerFor = (puzzle: GrowingNumbersPuzzle): number =>
  finalTotalFor(puzzle) - previousTotalFor(puzzle)

export const previousTotalFor = (puzzle: GrowingNumbersPuzzle): number =>
  puzzle.terms[puzzle.terms.length - 2]!

export const finalTotalFor = (puzzle: GrowingNumbersPuzzle): number =>
  puzzle.terms[puzzle.terms.length - 1]!

const compactGridCells = (count: number): UnitCell[] => {
  if (count <= 0) return []
  const width = Math.ceil(Math.sqrt(count))
  return Array.from({ length: count }, (_, index) => ({ x: index % width, y: Math.floor(index / width) }))
}

const rectangleGrowthCells = (amount: number): UnitCell[] => {
  if (amount <= 0 || amount % 2 !== 0) return compactGridCells(amount)
  const order = amount / 2
  return [
    ...rowCells(order + 1, order - 1),
    ...Array.from({ length: order - 1 }, (_, y) => ({ x: order, y })),
  ]
}

const diamondRingCells = (amount: number): UnitCell[] => {
  if (amount <= 0 || amount % 4 !== 0) return compactGridCells(amount)
  const radius = amount / 4
  return normalizedCells(Array.from({ length: radius * 2 + 1 }, (_, yIndex) => {
    const y = yIndex - radius
    const x = radius - Math.abs(y)
    return x === 0 ? [{ x: 0, y }] : [{ x: -x, y }, { x, y }]
  }).flat())
}

const hexagonRingCells = (amount: number): UnitCell[] => {
  if (amount <= 0 || amount % 6 !== 0) return compactGridCells(amount)
  const radius = amount / 6
  const outer = centeredHexagonCells(radius + 1)
  const inner = new Set(centeredHexagonCells(radius).map(cellKey))
  return normalizedCells(outer.filter(cell => !inner.has(cellKey(cell))))
}

export const growthPieceCells = (kind: SequenceKind, amount: number): UnitCell[] => {
  const count = Math.max(0, Math.floor(amount))
  switch (kind) {
    case 'evens': return stackedGroups(count, 2)
    case 'pairs': return stackedGroups(count, 2)
    case 'threes': return stackedGroups(count, 3)
    case 'fours': return Array.from({ length: count }, (_, index) => ({ x: index % 2, y: Math.floor(index / 2) }))
    case 'sixes':
    case 'sevens':
    case 'eights':
    case 'nines':
    case 'tens':
    case 'fives': return rowCells(count)
    case 'fibonacci':
    case 'doubling': return doublingCells(count)
    case 'rectangles': return rectangleGrowthCells(count)
    case 'centeredSquares': return diamondRingCells(count)
    case 'centeredHexagons': return hexagonRingCells(count)
    case 'squares': {
      if (count % 2 !== 1) return compactGridCells(count)
      const order = (count + 1) / 2
      return [...rowCells(order, order - 1), ...Array.from({ length: order - 1 }, (_, y) => ({ x: order - 1, y }))]
    }
    case 'counting':
    case 'triangles':
    case 'odds': return rowCells(count)
  }
}

export const cellBounds = (cells: readonly UnitCell[]): { readonly width: number; readonly height: number } => {
  if (cells.length === 0) return { width: 1, height: 1 }
  const xs = cells.map(cell => cell.x)
  const ys = cells.map(cell => cell.y)
  return {
    width: Math.max(...xs) - Math.min(...xs) + 1,
    height: Math.max(...ys) - Math.min(...ys) + 1,
  }
}

export const figureViewBox = (cells: readonly UnitCell[]): string => {
  const bounds = cellBounds(cells)
  const minX = cells.length === 0 ? 0 : Math.min(...cells.map(cell => cell.x))
  const minY = cells.length === 0 ? 0 : Math.min(...cells.map(cell => cell.y))
  return `${minX * 20} ${minY * 20} ${bounds.width * 20} ${bounds.height * 20}`
}

export const puzzleAt = (index: number): GrowingNumbersPuzzle =>
  PUZZLES[normalizedPuzzleIndex(index)]!

export const normalizedPuzzleIndex = (index: number): number => {
  const safeIndex = Number.isFinite(index) ? Math.trunc(index) : 0
  return ((safeIndex % PUZZLES.length) + PUZZLES.length) % PUZZLES.length
}

export const equationFor = (puzzle: GrowingNumbersPuzzle): string =>
  `${previousTotalFor(puzzle)} + ${answerFor(puzzle)} = ${finalTotalFor(puzzle)}`
