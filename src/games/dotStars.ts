import { BOARD_HEIGHT, BOARD_WIDTH, type DotPoint } from './dotShapesDomain'
import { regularVertices, type Point, type WorkshopPuzzle } from './shapeWorkshopDomain'
import { WORKSHOP_PUZZLES } from './shapeWorkshopPuzzles'

// The outline and the stained glass reward come from the same exact shapes
// as the workshop. Start with a few large corners, then mix in longer trails.
const ids = [
  'triangles-large-triangle', 'kite', 'sail', 'cottage', 'reef', 'kitten',
  'right-arrow', 'cone', 'star-5', 'pencil', 'launch', 'fox', 'triangles-hexagon',
  'toadstool', 'royal', 'fir', 'plus', 'heart', 'songbird', 'goblet', 'chevron',
  'star-6', 'triangles-pentagon', 'bloom', 'wings', 'rays-7', 'bolt', 'towers',
  'star-8', 'mixed-octagon-mosaic', 'robot', 'rays-9', 'rays-10', 'arch', 'capsule', 'slices-8',
]
const arcs: Record<string, readonly Point[]> = {
  'slices-8': regularVertices(120,100,84,8),
  heart: [[120,40], [155,25.5], [190,40], [204.5,75], [190,110], [120,180], [50,110], [35.5,75], [50,40], [85,25.5]],
  arch: [[42,178], [42,100], [65,45], [120,22], [175,45], [198,100], [198,178]],
  capsule: [[65,45], [175,45], [214,61], [230,100], [214,139], [175,155], [65,155], [26,139], [10,100], [26,61]],
}
const makeChart = (id: string) => {
  const puzzle = WORKSHOP_PUZZLES.find(p => p.id === id)!
  const stars = puzzle.silhouette.kind === 'polygon' ? puzzle.silhouette.points :
    arcs[id]!
  return { puzzle, stars }
}
export const charts = ids.map(makeChart)
export const chartAt = (index: number): { puzzle: WorkshopPuzzle, stars: readonly Point[] } =>
  charts[index] ?? charts[0]!

// Pad the 240×200 workshop by 20 on both sides and 25 top and bottom.
// Map the canvas's normalized coordinates into that undistorted space.
export const toSky = (p: DotPoint): Point => [280 * p.x / BOARD_WIDTH - 20, 250 * p.y / BOARD_HEIGHT - 25]
export const atStar = ([x, y]: Point): DotPoint => ({ x: (x + 20) * BOARD_WIDTH / 280, y: (y + 25) * BOARD_HEIGHT / 250 })
const distance = (a: Point, b: Point) => Math.hypot(a[0] - b[0], a[1] - b[1])

export const pickup = (stars: readonly Point[], lit: number, point: DotPoint, button: number | null): number | null => {
  const star = stars[lit]
  if (!star || (button !== null && button !== lit)) return null
  const here = toSky(point)
  if (button === lit || distance(here, star) <= 23) return lit + 1
  return lit && distance(here, stars[lit - 1]!) <= 25 ? lit : null
}

// Project the next star onto the segment between samples. Quick swipes can
// pass a star between frames. Only crossings in trail order count.
export const follow = (stars: readonly Point[], count: number, from: DotPoint, to: DotPoint): number => {
  const a = toSky(from), b = toSky(to)
  const dx = b[0] - a[0], dy = b[1] - a[1]
  const length2 = dx*dx + dy*dy
  if (!length2 || count < 1) return count
  let last = 0
  while (count < stars.length) {
    const target = stars[count]!
    const radius = Math.min(22, .47 * distance(stars[count-1]!, target))
    const progress = Math.min(1, ((target[0] - a[0]) * dx + (target[1] - a[1]) * dy) / length2)
    if (progress <= last || distance(target, [a[0] + progress * dx, a[1] + progress * dy]) > radius) break
    last = progress
    count++
  }
  return count
}
