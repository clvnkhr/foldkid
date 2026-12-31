export type Point = readonly [x: number, y: number]
export interface Bounds { readonly x: number; readonly y: number; readonly width: number; readonly height: number }
export interface PolygonGeometry { readonly kind: 'polygon'; readonly points: readonly Point[] }
export interface PathGeometry { readonly kind: 'path'; readonly d: string; readonly bounds: Bounds; readonly area: number }
export type Geometry = PolygonGeometry | PathGeometry
export interface ScreenRect { readonly left: number; readonly top: number; readonly width: number; readonly height: number }

export type ShapeNameKey =
  | 'shapeHeptagon' | 'shapeNonagon' | 'shapeDecagon' | 'shapeParallelogram' | 'shapeKite'
  | 'shapeStar' | 'shapeSixPointStar' | 'shapeEightPointStar' | 'shapeCapsule' | 'shapeHeart'
  | 'shapeCross' | 'shapeChevron' | 'shapeArrow' | 'shapeLightning' | 'shapeArch' | 'shapeSector'
  | 'workshopHouse' | 'workshopTree' | 'workshopRocket' | 'workshopCastle' | 'workshopBoat' | 'workshopFish'
  | 'workshopCrown' | 'workshopCat' | 'workshopButterfly' | 'workshopMushroom' | 'workshopIceCream'
  | 'workshopPencil' | 'workshopTulip' | 'workshopFox' | 'workshopRobot' | 'workshopBird' | 'workshopCup'
  | 'shapeCircle'
  | 'shapeTriangle'
  | 'shapeSquare'
  | 'shapeRectangle'
  | 'shapePentagon'
  | 'shapeHexagon'
  | 'shapeOctagon'
  | 'shapeDiamond'
  | 'shapeRhombus'
  | 'shapeTrapezoid'
  | 'shapeSemicircle'

export interface WorkshopPiece {
  readonly geometry: Geometry
  readonly nameKey: ShapeNameKey
  readonly color: string
}

export interface WorkshopPuzzle {
  readonly id: string
  readonly nameKey: ShapeNameKey
  readonly icon: string
  readonly silhouette: Geometry
  readonly pieces: readonly WorkshopPiece[]
}

export const polygon = (...points: Point[]): PolygonGeometry => ({ kind: 'polygon', points })
export const path = (d: string, bounds: Bounds, area: number): PathGeometry => ({ kind: 'path', d, bounds, area })
const point = (x: number, y: number): Point => [x, y]
export const palette = ['#f97316', '#3b82f6', '#22c55e', '#eab308', '#a855f7', '#ec4899'] as const
const equilateralHeight = (side: number): number => side * Math.sqrt(3) / 2
export const regularVertices = (centerX: number, centerY: number, radius: number, sides: number, rotation = -Math.PI / 2): readonly Point[] =>
  Array.from({ length: sides }, (_, index) => point(
    centerX + radius * Math.cos(rotation + index * Math.PI * 2 / sides),
    centerY + radius * Math.sin(rotation + index * Math.PI * 2 / sides),
  ))
export const triangleFan = (vertices: readonly Point[], center: Point, colorOffset = 0): readonly WorkshopPiece[] =>
  vertices.map((vertex, index) => ({
    geometry: polygon(center, vertex, vertices[(index + 1) % vertices.length]!),
    nameKey: 'shapeTriangle',
    color: palette[(index + colorOffset) % palette.length]!,
  }))

const square = polygon(point(50, 30), point(190, 30), point(190, 170), point(50, 170))
const circleBounds: Bounds = { x: 50, y: 30, width: 140, height: 140 }
const circleArea = Math.PI * 70 * 70
const circle = path('M 50 100 A 70 70 0 0 1 190 100 A 70 70 0 0 1 50 100 Z', circleBounds, circleArea)
const upperSemicircle = path('M 50 100 A 70 70 0 0 1 190 100 L 50 100 Z', { x: 50, y: 30, width: 140, height: 70 }, circleArea / 2)
const lowerSemicircle = path('M 50 100 A 70 70 0 0 0 190 100 L 50 100 Z', { x: 50, y: 100, width: 140, height: 70 }, circleArea / 2)

const rhombusHalfHeight = equilateralHeight(100)
const rhombusTop = point(120, 100 - rhombusHalfHeight)
const rhombusLeft = point(70, 100)
const rhombusRight = point(170, 100)
const rhombusBottom = point(120, 100 + rhombusHalfHeight)

const smallTriangleHeight = equilateralHeight(80)
const trapezoidTopY = 55
const trapezoidBottomY = trapezoidTopY + smallTriangleHeight
const largeTriangleTop = point(120, 30)
const largeTriangleMiddleY = 30 + smallTriangleHeight
const largeTriangleBottomY = 30 + smallTriangleHeight * 2

const hexSide = 70
const hexHalfWidth = equilateralHeight(hexSide)
const hexCenter = point(120, 100)
const hexVertices = [
  point(120, 30),
  point(120 + hexHalfWidth, 65),
  point(120 + hexHalfWidth, 135),
  point(120, 170),
  point(120 - hexHalfWidth, 135),
  point(120 - hexHalfWidth, 65),
] as const

const wideRectangle = polygon(point(40, 50), point(200, 50), point(200, 150), point(40, 150))
const twoSquareRectangle = polygon(point(30, 55), point(210, 55), point(210, 145), point(30, 145))
const pentagonCenter = point(120, 104)
const pentagonVertices = regularVertices(120, 104, 76, 5)
const octagonCenter = point(120, 100)
const octagonVertices = regularVertices(120, 100, 75, 8, -Math.PI / 8)

const largeRhombusUpperRight = point((rhombusTop[0] + rhombusRight[0]) / 2, (rhombusTop[1] + rhombusRight[1]) / 2)
const largeRhombusLowerRight = point((rhombusRight[0] + rhombusBottom[0]) / 2, (rhombusRight[1] + rhombusBottom[1]) / 2)
const largeRhombusLowerLeft = point((rhombusBottom[0] + rhombusLeft[0]) / 2, (rhombusBottom[1] + rhombusLeft[1]) / 2)
const largeRhombusUpperLeft = point((rhombusLeft[0] + rhombusTop[0]) / 2, (rhombusLeft[1] + rhombusTop[1]) / 2)
const largeRhombusCenter = point(120, 100)

const flatHexSide = 60
const flatHexHalfHeight = equilateralHeight(flatHexSide)
const flatHexTopY = 100 - flatHexHalfHeight
const flatHexBottomY = 100 + flatHexHalfHeight
const flatHexVertices = [
  point(90, flatHexTopY),
  point(150, flatHexTopY),
  point(180, 100),
  point(150, flatHexBottomY),
  point(90, flatHexBottomY),
  point(60, 100),
] as const
const flatHexTopMiddle = point(120, flatHexTopY)
const flatHexBottomMiddle = point(120, flatHexBottomY)

const mosaicOctagonVertices = [
  point(85, 25), point(155, 25), point(195, 65), point(195, 135),
  point(155, 175), point(85, 175), point(45, 135), point(45, 65),
] as const

export const classicRecipes: readonly WorkshopPuzzle[] = [
  {
    id: 'triangles-square', nameKey: 'shapeSquare', icon: '■', silhouette: square,
    pieces: [
      { geometry: polygon(point(50, 30), point(190, 30), point(190, 170)), nameKey: 'shapeTriangle', color: palette[0] },
      { geometry: polygon(point(50, 30), point(190, 170), point(50, 170)), nameKey: 'shapeTriangle', color: palette[1] },
    ],
  },
  {
    id: 'semicircles-circle', nameKey: 'shapeCircle', icon: '●', silhouette: circle,
    pieces: [
      { geometry: upperSemicircle, nameKey: 'shapeSemicircle', color: palette[2] },
      { geometry: lowerSemicircle, nameKey: 'shapeSemicircle', color: palette[4] },
    ],
  },
  {
    id: 'triangles-rhombus', nameKey: 'shapeRhombus', icon: '◆',
    silhouette: polygon(rhombusTop, rhombusRight, rhombusBottom, rhombusLeft),
    pieces: [
      { geometry: polygon(rhombusTop, rhombusLeft, rhombusRight), nameKey: 'shapeTriangle', color: palette[3] },
      { geometry: polygon(rhombusLeft, rhombusRight, rhombusBottom), nameKey: 'shapeTriangle', color: palette[5] },
    ],
  },
  {
    id: 'triangles-trapezoid', nameKey: 'shapeTrapezoid', icon: '⏢',
    silhouette: polygon(point(80, trapezoidTopY), point(160, trapezoidTopY), point(200, trapezoidBottomY), point(40, trapezoidBottomY)),
    pieces: [
      { geometry: polygon(point(40, trapezoidBottomY), point(120, trapezoidBottomY), point(80, trapezoidTopY)), nameKey: 'shapeTriangle', color: palette[0] },
      { geometry: polygon(point(80, trapezoidTopY), point(160, trapezoidTopY), point(120, trapezoidBottomY)), nameKey: 'shapeTriangle', color: palette[1] },
      { geometry: polygon(point(120, trapezoidBottomY), point(200, trapezoidBottomY), point(160, trapezoidTopY)), nameKey: 'shapeTriangle', color: palette[2] },
    ],
  },
  {
    id: 'triangles-large-triangle', nameKey: 'shapeTriangle', icon: '▲',
    silhouette: polygon(largeTriangleTop, point(200, largeTriangleBottomY), point(40, largeTriangleBottomY)),
    pieces: [
      { geometry: polygon(largeTriangleTop, point(80, largeTriangleMiddleY), point(160, largeTriangleMiddleY)), nameKey: 'shapeTriangle', color: palette[0] },
      { geometry: polygon(point(40, largeTriangleBottomY), point(120, largeTriangleBottomY), point(80, largeTriangleMiddleY)), nameKey: 'shapeTriangle', color: palette[1] },
      { geometry: polygon(point(80, largeTriangleMiddleY), point(160, largeTriangleMiddleY), point(120, largeTriangleBottomY)), nameKey: 'shapeTriangle', color: palette[2] },
      { geometry: polygon(point(120, largeTriangleBottomY), point(200, largeTriangleBottomY), point(160, largeTriangleMiddleY)), nameKey: 'shapeTriangle', color: palette[3] },
    ],
  },
  {
    id: 'triangles-hexagon', nameKey: 'shapeHexagon', icon: '⬢', silhouette: polygon(...hexVertices),
    pieces: hexVertices.map((vertex, index) => ({
      geometry: polygon(hexCenter, vertex, hexVertices[(index + 1) % hexVertices.length]!),
      nameKey: 'shapeTriangle' as const,
      color: palette[index]!,
    })),
  },
  {
    id: 'squares-large-square', nameKey: 'shapeSquare', icon: '■', silhouette: square,
    pieces: [
      { geometry: polygon(point(50, 30), point(120, 30), point(120, 100), point(50, 100)), nameKey: 'shapeSquare', color: palette[0] },
      { geometry: polygon(point(120, 30), point(190, 30), point(190, 100), point(120, 100)), nameKey: 'shapeSquare', color: palette[1] },
      { geometry: polygon(point(50, 100), point(120, 100), point(120, 170), point(50, 170)), nameKey: 'shapeSquare', color: palette[2] },
      { geometry: polygon(point(120, 100), point(190, 100), point(190, 170), point(120, 170)), nameKey: 'shapeSquare', color: palette[4] },
    ],
  },
  {
    id: 'squares-rectangle', nameKey: 'shapeRectangle', icon: '▬', silhouette: twoSquareRectangle,
    pieces: [
      { geometry: polygon(point(30, 55), point(120, 55), point(120, 145), point(30, 145)), nameKey: 'shapeSquare', color: palette[2] },
      { geometry: polygon(point(120, 55), point(210, 55), point(210, 145), point(120, 145)), nameKey: 'shapeSquare', color: palette[4] },
    ],
  },
  {
    id: 'rectangles-square', nameKey: 'shapeSquare', icon: '■', silhouette: square,
    pieces: [
      { geometry: polygon(point(50, 30), point(190, 30), point(190, 100), point(50, 100)), nameKey: 'shapeRectangle', color: palette[1] },
      { geometry: polygon(point(50, 100), point(190, 100), point(190, 170), point(50, 170)), nameKey: 'shapeRectangle', color: palette[5] },
    ],
  },
  {
    id: 'triangles-rectangle', nameKey: 'shapeRectangle', icon: '▬', silhouette: wideRectangle,
    pieces: [
      { geometry: polygon(point(40, 50), point(200, 50), point(200, 150)), nameKey: 'shapeTriangle', color: palette[0] },
      { geometry: polygon(point(40, 50), point(200, 150), point(40, 150)), nameKey: 'shapeTriangle', color: palette[3] },
    ],
  },
  {
    id: 'rhombi-hexagon', nameKey: 'shapeHexagon', icon: '⬢', silhouette: polygon(...hexVertices),
    pieces: [
      { geometry: polygon(hexCenter, hexVertices[0], hexVertices[1], hexVertices[2]), nameKey: 'shapeRhombus', color: palette[1] },
      { geometry: polygon(hexCenter, hexVertices[2], hexVertices[3], hexVertices[4]), nameKey: 'shapeRhombus', color: palette[3] },
      { geometry: polygon(hexCenter, hexVertices[4], hexVertices[5], hexVertices[0]), nameKey: 'shapeRhombus', color: palette[5] },
    ],
  },
  {
    id: 'trapezoids-hexagon', nameKey: 'shapeHexagon', icon: '⬢', silhouette: polygon(...hexVertices),
    pieces: [
      { geometry: polygon(hexVertices[0], hexVertices[1], hexVertices[2], hexVertices[3]), nameKey: 'shapeTrapezoid', color: palette[0] },
      { geometry: polygon(hexVertices[3], hexVertices[4], hexVertices[5], hexVertices[0]), nameKey: 'shapeTrapezoid', color: palette[2] },
    ],
  },
  {
    id: 'triangles-pentagon', nameKey: 'shapePentagon', icon: '⬟', silhouette: polygon(...pentagonVertices),
    pieces: triangleFan(pentagonVertices, pentagonCenter, 1),
  },
  {
    id: 'triangles-octagon', nameKey: 'shapeOctagon', icon: '🛑', silhouette: polygon(...octagonVertices),
    pieces: triangleFan(octagonVertices, octagonCenter, 3),
  },
  {
    id: 'trapezoids-square', nameKey: 'shapeSquare', icon: '■', silhouette: square,
    pieces: [
      { geometry: polygon(point(50, 30), point(95, 30), point(145, 170), point(50, 170)), nameKey: 'shapeTrapezoid', color: palette[2] },
      { geometry: polygon(point(95, 30), point(190, 30), point(190, 170), point(145, 170)), nameKey: 'shapeTrapezoid', color: palette[4] },
    ],
  },
  {
    id: 'triangles-square-pinwheel', nameKey: 'shapeSquare', icon: '■', silhouette: square,
    pieces: [
      { geometry: polygon(point(50, 30), point(190, 30), point(120, 100)), nameKey: 'shapeTriangle', color: palette[0] },
      { geometry: polygon(point(190, 30), point(190, 170), point(120, 100)), nameKey: 'shapeTriangle', color: palette[1] },
      { geometry: polygon(point(190, 170), point(50, 170), point(120, 100)), nameKey: 'shapeTriangle', color: palette[2] },
      { geometry: polygon(point(50, 170), point(50, 30), point(120, 100)), nameKey: 'shapeTriangle', color: palette[4] },
    ],
  },
  {
    id: 'rhombi-large-rhombus', nameKey: 'shapeRhombus', icon: '◆',
    silhouette: polygon(rhombusTop, rhombusRight, rhombusBottom, rhombusLeft),
    pieces: [
      { geometry: polygon(rhombusTop, largeRhombusUpperRight, largeRhombusCenter, largeRhombusUpperLeft), nameKey: 'shapeRhombus', color: palette[0] },
      { geometry: polygon(largeRhombusUpperRight, rhombusRight, largeRhombusLowerRight, largeRhombusCenter), nameKey: 'shapeRhombus', color: palette[1] },
      { geometry: polygon(largeRhombusUpperLeft, largeRhombusCenter, largeRhombusLowerLeft, rhombusLeft), nameKey: 'shapeRhombus', color: palette[3] },
      { geometry: polygon(largeRhombusCenter, largeRhombusLowerRight, rhombusBottom, largeRhombusLowerLeft), nameKey: 'shapeRhombus', color: palette[5] },
    ],
  },
  {
    id: 'rectangles-rectangle-mosaic', nameKey: 'shapeRectangle', icon: '▬', silhouette: wideRectangle,
    pieces: [
      { geometry: polygon(point(40, 50), point(120, 50), point(120, 100), point(40, 100)), nameKey: 'shapeRectangle', color: palette[0] },
      { geometry: polygon(point(120, 50), point(200, 50), point(200, 100), point(120, 100)), nameKey: 'shapeRectangle', color: palette[2] },
      { geometry: polygon(point(40, 100), point(120, 100), point(120, 150), point(40, 150)), nameKey: 'shapeRectangle', color: palette[4] },
      { geometry: polygon(point(120, 100), point(200, 100), point(200, 150), point(120, 150)), nameKey: 'shapeRectangle', color: palette[1] },
    ],
  },
  {
    id: 'trapezoids-rectangle', nameKey: 'shapeRectangle', icon: '▬', silhouette: wideRectangle,
    pieces: [
      { geometry: polygon(point(40, 50), point(90, 50), point(150, 150), point(40, 150)), nameKey: 'shapeTrapezoid', color: palette[3] },
      { geometry: polygon(point(90, 50), point(200, 50), point(200, 150), point(150, 150)), nameKey: 'shapeTrapezoid', color: palette[5] },
    ],
  },
  {
    id: 'pentagons-hexagon', nameKey: 'shapeHexagon', icon: '⬢', silhouette: polygon(...flatHexVertices),
    pieces: [
      { geometry: polygon(flatHexTopMiddle, flatHexVertices[1], flatHexVertices[2], flatHexVertices[3], flatHexBottomMiddle), nameKey: 'shapePentagon', color: palette[1] },
      { geometry: polygon(flatHexTopMiddle, flatHexBottomMiddle, flatHexVertices[4], flatHexVertices[5], flatHexVertices[0]), nameKey: 'shapePentagon', color: palette[4] },
    ],
  },
  {
    id: 'triangle-and-trapezoid-triangle', nameKey: 'shapeTriangle', icon: '▲',
    silhouette: polygon(largeTriangleTop, point(200, largeTriangleBottomY), point(40, largeTriangleBottomY)),
    pieces: [
      { geometry: polygon(largeTriangleTop, point(160, largeTriangleMiddleY), point(80, largeTriangleMiddleY)), nameKey: 'shapeTriangle', color: palette[0] },
      { geometry: polygon(point(80, largeTriangleMiddleY), point(160, largeTriangleMiddleY), point(200, largeTriangleBottomY), point(40, largeTriangleBottomY)), nameKey: 'shapeTrapezoid', color: palette[4] },
    ],
  },
  {
    id: 'mixed-octagon-mosaic', nameKey: 'shapeOctagon', icon: '🛑', silhouette: polygon(...mosaicOctagonVertices),
    pieces: [
      { geometry: polygon(point(85, 65), point(155, 65), point(155, 135), point(85, 135)), nameKey: 'shapeSquare', color: palette[4] },
      { geometry: polygon(point(85, 25), point(155, 25), point(155, 65), point(85, 65)), nameKey: 'shapeRectangle', color: palette[0] },
      { geometry: polygon(point(155, 65), point(195, 65), point(195, 135), point(155, 135)), nameKey: 'shapeRectangle', color: palette[1] },
      { geometry: polygon(point(85, 135), point(155, 135), point(155, 175), point(85, 175)), nameKey: 'shapeRectangle', color: palette[2] },
      { geometry: polygon(point(45, 65), point(85, 65), point(85, 135), point(45, 135)), nameKey: 'shapeRectangle', color: palette[3] },
      { geometry: polygon(point(85, 25), point(85, 65), point(45, 65)), nameKey: 'shapeTriangle', color: palette[5] },
      { geometry: polygon(point(155, 25), point(195, 65), point(155, 65)), nameKey: 'shapeTriangle', color: palette[5] },
      { geometry: polygon(point(195, 135), point(155, 175), point(155, 135)), nameKey: 'shapeTriangle', color: palette[5] },
      { geometry: polygon(point(85, 135), point(85, 175), point(45, 135)), nameKey: 'shapeTriangle', color: palette[5] },
    ],
  },
]

export const polygonArea = (points: readonly Point[]): number => Math.abs(points.reduce((sum, [x, y], index) => {
  const [nextX, nextY] = points[(index + 1) % points.length] ?? [x, y]
  return sum + x * nextY - nextX * y
}, 0)) / 2

export const geometryArea = (geometry: Geometry): number =>
  geometry.kind === 'polygon' ? polygonArea(geometry.points) : geometry.area

export const geometryPath = (geometry: Geometry): string => {
  if (geometry.kind === 'path') return geometry.d
  const [first, ...rest] = geometry.points
  if (!first) return ''
  return `M ${first[0]} ${first[1]} ${rest.map(([x, y]) => `L ${x} ${y}`).join(' ')} Z`
}

export const geometryBounds = (geometry: Geometry): Bounds => {
  if (geometry.kind === 'path') return geometry.bounds
  if (geometry.points.length === 0) return { x: 0, y: 0, width: 0, height: 0 }
  const xs = geometry.points.map(([x]) => x)
  const ys = geometry.points.map(([, y]) => y)
  const x = Math.min(...xs)
  const y = Math.min(...ys)
  return { x, y, width: Math.max(...xs) - x, height: Math.max(...ys) - y }
}

export const puzzlePieceArea = (puzzle: WorkshopPuzzle): number =>
  puzzle.pieces.reduce((sum, piece) => sum + geometryArea(piece.geometry), 0)

export const boundsContain = (outer: Bounds, inner: Bounds, tolerance = 1e-8): boolean =>
  inner.x >= outer.x - tolerance && inner.y >= outer.y - tolerance &&
  inner.x + inner.width <= outer.x + outer.width + tolerance &&
  inner.y + inner.height <= outer.y + outer.height + tolerance

const crossProduct = (a: Point, b: Point, c: Point): number =>
  (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])

const pointOnSegment = (candidate: Point, start: Point, end: Point, tolerance: number): boolean =>
  Math.abs(crossProduct(start, end, candidate)) <= tolerance &&
  candidate[0] >= Math.min(start[0], end[0]) - tolerance && candidate[0] <= Math.max(start[0], end[0]) + tolerance &&
  candidate[1] >= Math.min(start[1], end[1]) - tolerance && candidate[1] <= Math.max(start[1], end[1]) + tolerance

const pointInPolygon = (candidate: Point, vertices: readonly Point[], includeBoundary: boolean, tolerance: number): boolean => {
  if (vertices.length < 3) return false
  let inside = false
  for (let index = 0; index < vertices.length; index++) {
    const start = vertices[index]!
    const end = vertices[(index + 1) % vertices.length]!
    if (pointOnSegment(candidate, start, end, tolerance)) return includeBoundary
    const crossesRay = (start[1] > candidate[1]) !== (end[1] > candidate[1]) &&
      candidate[0] < (end[0] - start[0]) * (candidate[1] - start[1]) / (end[1] - start[1]) + start[0]
    if (crossesRay) inside = !inside
  }
  return inside
}

const segmentsProperlyCross = (a: Point, b: Point, c: Point, d: Point, tolerance: number): boolean => {
  const abC = crossProduct(a, b, c)
  const abD = crossProduct(a, b, d)
  const cdA = crossProduct(c, d, a)
  const cdB = crossProduct(c, d, b)
  return abC * abD < -tolerance && cdA * cdB < -tolerance
}

const polygonCenter = (vertices: readonly Point[]): Point => {
  const [x, y] = vertices.reduce(([sumX, sumY], [vertexX, vertexY]) => [sumX + vertexX, sumY + vertexY], [0, 0])
  return point(x / vertices.length, y / vertices.length)
}

const polygonsOverlap = (left: PolygonGeometry, right: PolygonGeometry, tolerance: number): boolean => {
  for (let leftIndex = 0; leftIndex < left.points.length; leftIndex++) {
    const leftStart = left.points[leftIndex]!
    const leftEnd = left.points[(leftIndex + 1) % left.points.length]!
    for (let rightIndex = 0; rightIndex < right.points.length; rightIndex++) {
      const rightStart = right.points[rightIndex]!
      const rightEnd = right.points[(rightIndex + 1) % right.points.length]!
      if (segmentsProperlyCross(leftStart, leftEnd, rightStart, rightEnd, tolerance)) return true
    }
  }
  return pointInPolygon(polygonCenter(left.points), right.points, false, tolerance) ||
    pointInPolygon(polygonCenter(right.points), left.points, false, tolerance)
}

export const puzzleHasExactCoverage = (puzzle: WorkshopPuzzle, tolerance = 1e-8): boolean => {
  const silhouette = puzzle.silhouette
  const silhouetteBounds = geometryBounds(silhouette)
  if (Math.abs(puzzlePieceArea(puzzle) - geometryArea(silhouette)) > tolerance ||
    puzzle.pieces.some(piece => !boundsContain(silhouetteBounds, geometryBounds(piece.geometry), tolerance))) return false

  if (silhouette.kind === 'path' || puzzle.pieces.some(piece => piece.geometry.kind === 'path')) return true
  const polygons = puzzle.pieces.map(piece => piece.geometry as PolygonGeometry)
  if (polygons.some(piece => piece.points.some((vertex, index) => {
    const next = piece.points[(index + 1) % piece.points.length]!
    const midpoint = point((vertex[0] + next[0]) / 2, (vertex[1] + next[1]) / 2)
    return !pointInPolygon(vertex, silhouette.points, true, tolerance) ||
      !pointInPolygon(midpoint, silhouette.points, true, tolerance)
  }))) return false

  return polygons.every((left, leftIndex) =>
    polygons.slice(leftIndex + 1).every(right => !polygonsOverlap(left, right, tolerance)))
}
