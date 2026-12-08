import type { BoardBounds, MagneticBlock, MagneticBond } from './magneticBlocks'

interface Rectangle {
  readonly rows: number
  readonly columns: number
}

export const factorRectangles = (count: number): Rectangle[] => {
  if (!Number.isSafeInteger(count) || count < 1) return []
  const rectangles: Rectangle[] = []
  for (let rows = 1; rows <= count; rows++) {
    if (count % rows === 0) rectangles.push({ rows, columns: count / rows })
  }
  return rectangles.sort((a, b) => Math.abs(a.rows - a.columns) - Math.abs(b.rows - b.columns) || a.rows - b.rows)
}

export const rectangleForGroup = (group: readonly MagneticBlock[], cell: number): Rectangle | undefined => {
  if (group.length < 2 || !Number.isFinite(cell) || cell <= 0) return undefined
  const left = Math.min(...group.map(block => block.x))
  const top = Math.min(...group.map(block => block.y))
  const coordinates = group.map(block => ({ column: (block.x - left) / cell, row: (block.y - top) / cell }))
  if (coordinates.some(({ column, row }) => Math.abs(column - Math.round(column)) > .01 || Math.abs(row - Math.round(row)) > .01)) return undefined
  const rows = Math.round(Math.max(...coordinates.map(point => point.row))) + 1
  const columns = Math.round(Math.max(...coordinates.map(point => point.column))) + 1
  const occupied = new Set(coordinates.map(({ row, column }) => Math.round(row) * columns + Math.round(column)))
  return rows * columns === group.length && occupied.size === group.length ? { rows, columns } : undefined
}

const closestOpenOrigin = (
  rectangle: Rectangle, cell: number, centre: { x: number; y: number }, otherBlocks: readonly MagneticBlock[],
): { x: number; y: number } => {
  const width = rectangle.columns * cell
  const height = rectangle.rows * cell
  const x = centre.x - width / 2
  const y = centre.y - height / 2
  const margin = cell * .55
  const obstacles = otherBlocks.map(block => ({
    left: block.x - margin, right: block.x + margin, top: block.y - margin, bottom: block.y + margin,
  }))
  const open = (x: number, y: number): boolean => obstacles.every(rect =>
    x + width <= rect.left + .001 || x >= rect.right - .001 ||
    y + height <= rect.top + .001 || y >= rect.bottom - .001)
  if (open(x, y)) return { x, y }
  // The closest clear placement is either centered on one axis or against an obstacle's edge.
  const xs = [x, ...obstacles.flatMap(rect => [rect.left - width, rect.right])]
  const ys = [y, ...obstacles.flatMap(rect => [rect.top - height, rect.bottom])]
  let best = { x: Math.max(...obstacles.map(rect => rect.right)), y }
  let nearest = Infinity
  for (const left of xs) for (const top of ys) {
    const distance = (left - x) ** 2 + (top - y) ** 2
    if (distance < nearest && open(left, top)) {
      best = { x: left, y: top }
      nearest = distance
    }
  }
  return best
}

interface Arrangement {
  readonly positions: readonly MagneticBlock[]
  readonly bonds: readonly MagneticBond[]
}

export const arrangeNextRectangle = (
  blocks: readonly MagneticBlock[], bonds: readonly MagneticBond[], ids: readonly number[], cell: number,
): Arrangement | undefined => {
  if (ids.length < 2 || cell <= 0) return undefined
  const selected = new Set(ids)
  const group = blocks.filter(block => selected.has(block.id))
  if (group.length !== ids.length) return undefined
  const others = blocks.filter(block => !selected.has(block.id))
  const choices = factorRectangles(group.length)
  const current = rectangleForGroup(group, cell)
  const last = choices.findIndex(choice => choice.rows === current?.rows && choice.columns === current.columns)
  const target = choices[(last + 1) % choices.length]!
  const centre = {
    x: group.reduce((sum, block) => sum + block.x, 0) / group.length,
    y: group.reduce((sum, block) => sum + block.y, 0) / group.length,
  }
  const origin = closestOpenOrigin(target, cell, centre, others)
  const ordered = [...group].sort((a, b) => a.y - b.y || a.x - b.x || a.id - b.id)
  const aligned = ordered.map(({ id }, index) => ({
    id,
    x: origin.x + (index % target.columns + .5) * cell,
    y: origin.y + (Math.floor(index / target.columns) + .5) * cell,
  }))
  const connected = bonds.filter(bond => !selected.has(bond.a) && !selected.has(bond.b))
  // Use a tree of adjacent bonds so a quick pull can still separate the rectangle.
  for (let index = 1; index < aligned.length; index++) {
    const previous = index % target.columns === 0 ? index - target.columns : index - 1
    connected.push({ a: aligned[previous]!.id, b: aligned[index]!.id })
  }
  return { positions: aligned, bonds: connected }
}

export const centerMagneticView = (blocks: readonly MagneticBlock[], cell: number, area: BoardBounds) => {
  if (blocks.length === 0 || area.width <= 0 || area.height <= 0) return { x: 0, y: 0, scale: 1 }
  const left = Math.min(...blocks.map(block => block.x)) - cell / 2
  const right = Math.max(...blocks.map(block => block.x)) + cell / 2
  const top = Math.min(...blocks.map(block => block.y)) - cell / 2
  const bottom = Math.max(...blocks.map(block => block.y)) + cell / 2
  const inset = Math.min(24, area.width / 12, area.height / 12)
  const scale = Math.min(1, (area.width - 2 * inset) / (right - left), (area.height - 2 * inset) / (bottom - top))
  return { x: area.width / 2 - (left + right) * scale / 2, y: area.height / 2 - (top + bottom) * scale / 2, scale }
}
