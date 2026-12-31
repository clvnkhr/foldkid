import { palette, polygon, type Point, type ShapeNameKey, type WorkshopPiece, type WorkshopPuzzle } from './shapeWorkshopDomain'

// Work in the same 240 × 200 space as the board. Give each silhouette its
// own perimeter so the coverage test is independent of its subdivision.
const outline = (...xy: number[]) => polygon(...Array.from({ length: xy.length / 2 }, (_, i): Point =>
  [xy[2 * i]!, xy[2 * i + 1]!]))
const tile = (nameKey: ShapeNameKey, ...xy: number[]) => ({ nameKey, geometry: outline(...xy) })
const triangle = (...xy: number[]) => tile('shapeTriangle', ...xy)
const trapezoid = (...xy: number[]) => tile('shapeTrapezoid', ...xy)
const box = (x: number, y: number, w: number, h: number) =>
  tile(w === h ? 'shapeSquare' : 'shapeRectangle', x,y, x+w,y, x+w,y+h, x,y+h)
const picture = (id: string, nameKey: ShapeNameKey, icon: string, silhouette: ReturnType<typeof outline>,
  ...tiles: ReturnType<typeof tile>[]): WorkshopPuzzle => ({
  id, nameKey, icon, silhouette, pieces: tiles.map((piece, i) => ({ ...piece, color: palette[i % palette.length]! })),
})
const house = outline(120,18, 215,90, 190,90, 190,182, 50,182, 50,90, 25,90)
const tree = outline(120,12, 178,78, 156,78, 204,147, 137,147, 137,188, 103,188, 103,147, 36,147, 84,78, 62,78)
const wings = [
  triangle(108,78, 30,20, 30,102), triangle(108,78, 30,102, 108,112),
  triangle(108,112, 30,102, 53,178), triangle(108,112, 53,178, 108,144),
]
const mirror = (piece: ReturnType<typeof triangle>) => ({
  ...piece, geometry: polygon(...piece.geometry.points.map(([x,y]): Point => [240-x,y])),
})

export const pictures: readonly WorkshopPuzzle[] = [
  picture('cottage', 'workshopHouse', '🏠', house,
    triangle(120,18, 215,90, 25,90), box(50,90,140,92)),
  picture('front-door', 'workshopHouse', '🏠', house,
    triangle(120,18, 120,90, 25,90), triangle(120,18, 215,90, 120,90),
    box(50,90,47,92), box(143,90,47,92), box(97,90,46,25), box(97,115,46,67)),
  picture('fir', 'workshopTree', '🌲', tree,
    triangle(120,12, 178,78, 62,78), trapezoid(84,78, 156,78, 204,147, 36,147), box(103,147,34,41)),
  picture('fir-branches', 'workshopTree', '🌲', tree,
    triangle(120,12, 120,78, 62,78), triangle(120,12, 178,78, 120,78),
    triangle(36,147, 84,78, 84,147), box(84,78,72,69), triangle(156,78, 204,147, 156,147), box(103,147,34,41)),
  picture('launch', 'workshopRocket', '🚀',
    outline(120,9, 155,58, 155,102, 191,160, 155,148, 143,148, 120,191, 97,148, 85,148, 49,160, 85,102, 85,58),
    triangle(120,9, 155,58, 85,58), box(85,58,70,90), triangle(85,102, 85,148, 49,160),
    triangle(155,102, 191,160, 155,148), triangle(97,148, 143,148, 120,191)),
  picture('towers', 'workshopCastle', '🏰',
    outline(22,177, 22,75, 12,75, 48,27, 84,75, 74,75, 74,101, 94,101, 94,60, 81,60, 120,12,
      159,60, 146,60, 146,101, 166,101, 166,75, 156,75, 192,27, 228,75, 218,75, 218,177),
    box(22,75,52,102), box(166,75,52,102), triangle(12,75, 48,27, 84,75),
    triangle(156,75, 192,27, 228,75), box(74,101,92,76), box(94,60,52,41), triangle(81,60, 120,12, 159,60)),
  picture('sail', 'workshopBoat', '⛵',
    outline(16,126, 34,126, 112,17, 112,47, 189,126, 224,126, 187,174, 53,174),
    triangle(34,126, 112,17, 112,126), triangle(112,47, 189,126, 112,126), trapezoid(16,126, 224,126, 187,174, 53,174)),
  picture('reef', 'workshopFish', '🐠',
    outline(16,44, 72,82, 117,36, 168,36, 226,100, 168,164, 117,164, 72,118, 16,156),
    trapezoid(16,44, 72,82, 72,118, 16,156), trapezoid(72,82, 117,36, 117,164, 72,118),
    box(117,36,51,128), triangle(168,36, 226,100, 168,164)),
  picture('royal', 'workshopCrown', '👑',
    outline(21,44, 76,95, 120,22, 164,95, 219,44, 193,170, 47,170),
    triangle(21,44, 76,95, 21+26*51/126,95), triangle(76,95, 120,22, 164,95),
    triangle(164,95, 219,44, 219-26*51/126,95), trapezoid(21+26*51/126,95, 219-26*51/126,95, 193,170, 47,170)),
  picture('kitten', 'workshopCat', '🐱',
    outline(37,18, 92,60, 148,60, 203,18, 203,132, 155,177, 85,177, 37,132),
    triangle(37,18, 92,60, 37,60), triangle(148,60, 203,18, 203,60),
    box(37,60,166,72), trapezoid(37,132, 203,132, 155,177, 85,177)),
  picture('wings', 'workshopButterfly', '🦋',
    outline(30,20, 108,78, 108,45, 132,45, 132,78, 210,20, 210,102, 187,178, 132,144,
      132,165, 108,165, 108,144, 53,178, 30,102),
    ...wings, ...wings.map(mirror), box(108,45,24,120)),
  picture('toadstool', 'workshopMushroom', '🍄',
    outline(31,112, 31,85, 91,23, 149,23, 209,85, 209,112, 142,112, 161,181, 79,181, 98,112),
    trapezoid(31,85, 91,23, 149,23, 209,85), box(31,85,178,27), trapezoid(98,112, 142,112, 161,181, 79,181)),
  picture('cone', 'workshopIceCream', '🍦',
    outline(57,68, 82,16, 158,16, 183,68, 183,86, 171,86, 120,190, 69,86, 57,86),
    trapezoid(57,68, 82,16, 158,16, 183,68), box(57,68,126,18), triangle(69,86, 171,86, 120,190)),
  picture('pencil', 'workshopPencil', '✏️',
    outline(20,63, 168,63, 226,100, 168,137, 20,137),
    box(20,63,31,74), box(51,63,117,37), box(51,100,117,37), triangle(168,63, 226,100, 168,137)),
  picture('bloom', 'workshopTulip', '🌷',
    outline(53,22, 91,59, 120,15, 149,59, 187,22, 174,101, 132,122, 132,146, 184,126,
      132,180, 108,180, 56,126, 108,146, 108,122, 66,101),
    triangle(53,22, 91,59, 66,101), trapezoid(91,59, 149,59, 174,101, 66,101),
    triangle(91,59, 120,15, 149,59), triangle(149,59, 187,22, 174,101),
    trapezoid(66,101, 174,101, 132,122, 108,122), box(108,122,24,58),
    triangle(108,146, 108,180, 56,126), triangle(132,146, 184,126, 132,180)),
  picture('fox', 'workshopFox', '🦊',
    outline(23,15, 87,58, 153,58, 217,15, 193,119, 120,185, 47,119),
    triangle(23,15, 87,58, 47,119), triangle(153,58, 217,15, 193,119), triangle(47,119, 87,58, 120,185),
    triangle(120,185, 153,58, 193,119), triangle(87,58, 153,58, 120,185)),
  picture('robot', 'workshopRobot', '🤖',
    outline(60,23, 108,23, 108,6, 132,6, 132,23, 180,23, 180,43, 208,43, 208,87, 180,87, 180,105, 155,105,
      155,143, 193,143, 193,181, 47,181, 47,143, 85,143, 85,105, 60,105, 60,87, 32,87, 32,43, 60,43),
    box(60,23,120,82), box(108,6,24,17), box(180,43,28,44), box(32,43,28,44), box(85,105,70,38), box(47,143,146,38)),
  picture('songbird', 'workshopBird', '🐦',
    outline(15,58, 74,88, 135,88, 135,37, 186,37, 186,49, 226,68, 186,78, 186,112, 132,168, 76,168, 36,112),
    triangle(15,58, 74,88, 36,112), trapezoid(74,88, 186,88, 186,112, 36,112), box(135,37,51,51),
    triangle(186,49, 226,68, 186,78), trapezoid(36,112, 186,112, 132,168, 76,168)),
  picture('goblet', 'workshopCup', '🏆',
    outline(40,19, 200,19, 166,105, 134,105, 134,148, 158,148, 183,181, 57,181, 82,148, 106,148, 106,105, 74,105),
    trapezoid(40,19, 200,19, 166,105, 74,105), box(106,105,28,43), trapezoid(82,148, 158,148, 183,181, 57,181)),
  picture('right-arrow', 'shapeArrow', '➜',
    outline(15,67, 134,67, 134,21, 229,100, 134,179, 134,133, 15,133),
    box(15,67,119,66), triangle(134,21, 229,100, 134,179)),
  picture('plus', 'shapeCross', '✚',
    outline(90,10, 150,10, 150,70, 210,70, 210,130, 150,130, 150,190, 90,190, 90,130, 30,130, 30,70, 90,70),
    box(90,10,60,60), box(90,70,60,60), box(90,130,60,60), box(30,70,60,60), box(150,70,60,60)),
  picture('chevron', 'shapeChevron', '❯', outline(50,18, 126,18, 202,100, 126,182, 50,182, 126,100),
    tile('shapeParallelogram', 50,18, 126,18, 202,100, 126,100),
    tile('shapeParallelogram', 126,100, 202,100, 126,182, 50,182)),
  picture('slanted', 'shapeParallelogram', '▰', outline(20,160, 80,40, 220,40, 160,160),
    triangle(20,160, 80,40, 80,160), box(80,40,80,120), triangle(160,40, 220,40, 160,160)),
  picture('kite', 'shapeKite', '🪁', outline(120,8, 196,70, 120,192, 44,70),
    triangle(120,8, 196,70, 120,70), triangle(120,70, 196,70, 120,192),
    triangle(120,192, 44,70, 120,70), triangle(120,70, 44,70, 120,8)),
  picture('bolt', 'shapeLightning', 'ϟ', outline(110,12, 186,12, 130,84, 180,84, 68,190, 102,113, 51,113),
    trapezoid(110,12, 186,12, 130,84, 51+59*29/101,84), triangle(180,84, 68,190, 102,113),
    tile('shapeTrapezoid', 51+59*29/101,84, 180,84, 102,113, 51,113)),
]

// Split a different four-sided tile in each picture along its diagonal. A
// familiar outline can now be rebuilt from a different set of ingredients.
export const dividedPictures = pictures.flatMap((puzzle, index) => {
  const at = puzzle.pieces.findIndex(p => p.geometry.kind === 'polygon' && p.geometry.points.length === 4)
  if (at < 0 || puzzle.pieces.length >= 9) return []
  const quad = puzzle.pieces[at]!.geometry
  if (quad.kind !== 'polygon') return []
  const corner = index % 2
  const cuts = [0, 2].map((offset): WorkshopPiece => {
    const i = offset + corner
    return { nameKey: 'shapeTriangle', color: palette[(at + offset) % palette.length]!,
      geometry: polygon(quad.points[i]!, quad.points[(i + 1) % 4]!, quad.points[(i + 2) % 4]!) }
  })
  return [{ ...puzzle, id: puzzle.id + '-cut', pieces: [
    ...puzzle.pieces.slice(0, at), ...cuts, ...puzzle.pieces.slice(at + 1),
  ] }]
})
