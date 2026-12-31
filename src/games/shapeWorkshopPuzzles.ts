import {
  classicRecipes, palette, path, polygon, regularVertices, triangleFan, type Point,
  type ShapeNameKey, type WorkshopPiece, type WorkshopPuzzle,
} from './shapeWorkshopDomain'
import { dividedPictures, pictures } from './shapeWorkshopPictures'

const tile = (nameKey: ShapeNameKey, geometry: WorkshopPiece['geometry'], i: number): WorkshopPiece =>
  ({ nameKey, geometry, color: palette[i % palette.length]! })
const center: Point = [120, 100]

// Cut regular polygons from a corner, from the centre or by joining pairs
// of central wedges. At six sides those paired wedges are true rhombi.
const polygons = (['shapePentagon', 'shapeHexagon', 'shapeHeptagon', 'shapeOctagon', 'shapeNonagon', 'shapeDecagon'] as const)
  .flatMap((nameKey, index): WorkshopPuzzle[] => {
    const n = index + 5
    const vertices = regularVertices(...center, 88, n)
    const vertex = (i: number) => vertices[i % n]!
    const base = { nameKey, icon: ['⬟','⬢','⑦','⯃','⑨','⑩'][index]!, silhouette: polygon(...vertices) }
    const paired = (limit: number) => {
      const pieces: WorkshopPiece[] = []
      for (let i = 0; i < n;) {
        const pair = i < limit && i + 1 < n
        pieces.push(pair
          ? tile(n === 6 ? 'shapeRhombus' : 'shapeKite', polygon(center, vertex(i), vertex(i+1), vertex(i+2)), pieces.length)
          : tile('shapeTriangle', polygon(center, vertex(i), vertex(i+1)), pieces.length))
        i += pair ? 2 : 1
      }
      return pieces
    }
    return [
      { ...base, id: 'corner-' + n, pieces: Array.from({ length: n - 2 }, (_, i) =>
        tile('shapeTriangle', polygon(vertex(0), vertex(i+1), vertex(i+2)), i)) },
      { ...base, id: 'wedge-' + n, pieces: paired(2) },
      ...n === 6 ? [] : [{ ...base, id: 'kites-' + n, pieces: paired(n) }],
      ...[7, 9, 10].includes(n) ? [{ ...base, id: 'rays-' + n, pieces: triangleFan(vertices, center) }] : [],
    ]
  })

const stars = ([5, 6, 8] as const).flatMap((n, i): WorkshopPuzzle[] => {
  const points = regularVertices(...center, 91, n)
  const inside = regularVertices(...center, 46, n, -Math.PI / 2 + Math.PI / n)
  const silhouette = polygon(...points.flatMap((p, j) => [p, inside[j]!]))
  const nameKey = (['shapeStar', 'shapeSixPointStar', 'shapeEightPointStar'] as const)[i]!
  const core = (['shapePentagon', 'shapeHexagon', 'shapeOctagon'] as const)[i]!
  const tips = (kites: boolean) => points.map((p, j) => tile(kites ? 'shapeKite' : 'shapeTriangle',
    polygon(inside[(j+n-1) % n]!, p, inside[j]!, ...kites ? [center] : []), j))
  return [
    { id: 'star-' + n, icon: '★', nameKey, silhouette, pieces: [tile(core, polygon(...inside), n), ...tips(false)] },
    { id: 'star-kites-' + n, icon: '★', nameKey, silhouette, pieces: tips(true) },
  ]
})

const circles = [3, 4, 5, 6, 8, 10].map((n): WorkshopPuzzle => {
  const vertices = regularVertices(...center, 84, n)
  const bounds = { x: 36, y: 16, width: 168, height: 168 }
  const area = Math.PI * 84 ** 2
  return {
    id: 'slices-' + n, nameKey: 'shapeCircle', icon: '●',
    silhouette: path('M 36 100 A84 84 0 1 1 204 100 A84 84 0 1 1 36 100 Z', bounds, area),
    pieces: vertices.map(([x,y], i) => {
      const [u,v] = vertices[(i+1) % n]!
      // Include the extrema of the arc for a tight, unclipped piece preview.
      const points: Point[] = [center, [x,y], [u,v]]
      for (let k = 0; k <= 4; k++) {
        const t = n * k / 4
        if (i < t && t < i + 1) points.push(regularVertices(...center, 84, 4)[k]!)
      }
      const xs = points.map(p => p[0]), ys = points.map(p => p[1])
      const left = Math.min(...xs), top = Math.min(...ys)
      return tile('shapeSector', path('M 120 100 L' + x + ' ' + y + ' A84 84 0 0 1 ' + u + ' ' + v + ' Z',
        { x: left, y: top, width: Math.max(...xs) - left, height: Math.max(...ys) - top }, area / n), i)
    }),
  }
})

const r = Math.hypot(35, 35)
const half = Math.PI * r * r / 2
const lobe = ' A' + r + ' ' + r + ' 0 0 1 '
const curves: WorkshopPuzzle[] = [
  { id: 'arch', nameKey: 'shapeArch', icon: '∩',
    silhouette: path('M 42 178 L42 100 A78 78 0 0 1 198 100 L198 178 Z',
      { x: 42, y: 22, width: 156, height: 156 }, 156 * 78 + Math.PI * 78 ** 2 / 2),
    pieces: [
      tile('shapeSemicircle', path('M 42 100 A78 78 0 0 1 198 100 Z', { x: 42, y: 22, width: 156, height: 78 }, Math.PI * 78 ** 2 / 2), 1),
      tile('shapeSquare', polygon([42,100], [120,100], [120,178], [42,178]), 2),
      tile('shapeSquare', polygon([120,100], [198,100], [198,178], [120,178]), 3),
    ],
  },
  { id: 'heart', nameKey: 'shapeHeart', icon: '♥',
    silhouette: path('M 50 110' + lobe + '120 40' + lobe + '190 110 L120 180 Z',
      { x: 85-r, y: 75-r, width: 70+r*2, height: 105+r }, 9800 + 2*half),
    pieces: [
      tile('shapeSquare', polygon([50,110], [120,40], [190,110], [120,180]), 5),
      tile('shapeSemicircle', path('M 50 110' + lobe + '120 40 Z',
        { x: 85-r, y: 75-r, width: 35+r, height: 35+r }, half), 0),
      tile('shapeSemicircle', path('M 120 40' + lobe + '190 110 Z',
        { x: 120, y: 75-r, width: 35+r, height: 35+r }, half), 4),
    ],
  },
  { id: 'capsule', nameKey: 'shapeCapsule', icon: '⬭',
    silhouette: path('M 65 45 H175 A55 55 0 0 1 175 155 H65 A55 55 0 0 1 65 45 Z',
      { x: 10, y: 45, width: 220, height: 110 }, 12100 + Math.PI * 55 ** 2),
    pieces: [
      tile('shapeSquare', polygon([65,45],[175,45],[175,155],[65,155]), 2),
      tile('shapeSemicircle', path('M 65 155 A55 55 0 0 1 65 45 Z', { x: 10, y: 45, width: 55, height: 110 }, Math.PI * 55 ** 2 / 2), 4),
      tile('shapeSemicircle', path('M 175 45 A55 55 0 0 1 175 155 Z', { x: 175, y: 45, width: 55, height: 110 }, Math.PI * 55 ** 2 / 2), 0),
    ],
  },
]

export const WORKSHOP_PUZZLES: readonly WorkshopPuzzle[] = [
  ...classicRecipes, ...pictures, ...dividedPictures, ...polygons, ...stars, ...circles, ...curves,
]

// Replaying or going back reconstructs exactly the same tray. The only
// external randomness is the initial seed or an explicit shake of the dice.
const shuffle = <T>(items: readonly T[], seed: number): T[] => {
  const work = items.slice()
  let state = seed >>> 0 || 1
  for (let i = work.length - 1; i > 0; i--) {
    state ^= state << 13
    state ^= state >>> 17
    state ^= state << 5
    const j = Math.floor((state >>> 0) * (i + 1) / 0x100000000)
    const item = work[i]!
    work[i] = work[j]!
    work[j] = item
  }
  return work
}

const shuffled = (seed: number, lap: number) =>
  shuffle(WORKSHOP_PUZZLES, seed + Math.imul(lap, 0x9e3779b9))

export const workshopDeck = (seed: number, lap: number): readonly WorkshopPuzzle[] => {
  if (!seed) return WORKSHOP_PUZZLES
  const order = shuffled(seed, lap)
  const after = shuffled(seed, lap + 1)[0]!.nameKey
  // Keep the opening draw intact. Swap conflicting neighbours with a
  // different family, including the join between two complete decks.
  for (let i = 1; i < order.length; i++) {
    const current = order[i]!
    const fits = (key: ShapeNameKey, position: number) => key !== order[position - 1]?.nameKey &&
      key !== (order[position + 1]?.nameKey ?? after)
    if (current.nameKey !== order[i-1]!.nameKey && (i < order.length - 1 || current.nameKey !== after)) continue
    const j = order.findIndex((other, k) => k > 0 && Math.abs(k-i) > 1 && fits(other.nameKey, i) && fits(current.nameKey, k))
    if (j > 0) {
      order[i] = order[j]!
      order[j] = current
    }
  }
  return order
}
const paints = ['#f67447', '#4487ef', '#21bd93', '#f8b732', '#a169ee', '#ee588c', '#12b4cb', '#86bd3f', '#d058c8', '#695ad9']
export const dealPuzzle = (seed: number, lap: number, index: number): WorkshopPuzzle => {
  const puzzle = workshopDeck(seed, lap)[index]!
  if (!seed) return puzzle
  const salt = seed + Math.imul(lap, 374761393) + Math.imul(index + 1, 668265263)
  const colors = shuffle(paints, salt)
  const tiles = puzzle.pieces.map((piece, i) => ({ ...piece, color: colors[i]! }))
  return { ...puzzle, pieces: shuffle(tiles, salt ^ 0x26cab425) }
}
