import { t, type StringKey } from '../i18n'
import { BUBBLE3D_COLORS } from './bubbles3dCreation'
import type { Bubble3dShape } from './bubbles3dShapes'

export const BUBBLE_SHAPE_KEYS: Readonly<Record<string, StringKey>> = {
  circle: 'shapeCircle',
  star: 'shapeStar',
  heart: 'shapeHeart',
  triangle: 'shapeTriangle',
  oval: 'shapeOval',
  semicircle: 'shapeSemicircle',
  donut: 'shapeDonut',
  rectangle: 'shapeRectangle',
  diamond: 'shapeDiamond',
  trapezoid: 'shapeTrapezoid',
  square: 'shapeSquare',
  pentagon: 'shapePentagon',
  hexagon: 'shapeHexagon',
  heptagon: 'shapeHeptagon',
  octagon: 'shapeOctagon',
}

export const BUBBLE3D_SHAPE_KEYS = {
  sphere: 'bubbles3dShapeSphere', cube: 'bubbles3dShapeCube', cuboid: 'bubbles3dShapeCuboid', roundedCube: 'bubbles3dShapeRoundedCube',
  tetrahedron: 'bubbles3dShapeTetrahedron', octahedron: 'bubbles3dShapeOctahedron', dodecahedron: 'bubbles3dShapeDodecahedron', icosahedron: 'bubbles3dShapeIcosahedron',
  cone: 'bubbles3dShapeCone', cylinder: 'bubbles3dShapeCylinder', triangularPrism: 'bubbles3dShapeTriangularPrism', pentagonalPrism: 'bubbles3dShapePentagonalPrism',
  hexagonalPrism: 'bubbles3dShapeHexagonalPrism', pyramid: 'bubbles3dShapePyramid', triangularBipyramid: 'bubbles3dShapeTriangularBipyramid', capsule: 'bubbles3dShapeCapsule',
  torus: 'bubbles3dShapeTorus', torusKnot: 'bubbles3dShapeTorusKnot', star: 'bubbles3dShapeStar', heart: 'bubbles3dShapeHeart',
  crescent: 'bubbles3dShapeCrescent', gear: 'bubbles3dShapeGear', cross: 'bubbles3dShapeCross', diamond: 'bubbles3dShapeDiamond',
  hemisphere: 'bubbles3dShapeHemisphere', ellipsoid: 'bubbles3dShapeEllipsoid', egg: 'bubbles3dShapeEgg',
  frustum: 'bubbles3dShapeFrustum', hexagonalBipyramid: 'bubbles3dShapeHexagonalBipyramid',
} as const satisfies Readonly<Record<Bubble3dShape, StringKey>>

// Build-time vocabulary for complete, naturally spoken colour and shape phrases.
export const bubbleVocabulary = (language: 'en' | 'zh') => {
  const label = (key: StringKey) => t(key, language).toLowerCase()
  return {
    colors: BUBBLE3D_COLORS.map(({ key }) => label(key)),
    shapes: [...new Set([...Object.values(BUBBLE_SHAPE_KEYS), ...Object.values(BUBBLE3D_SHAPE_KEYS)].map(label))],
  }
}
