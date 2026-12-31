import { html } from 'foldkit/html'
import type { Message, Model } from './dotShapes'
import { geometryPath, type Point, type WorkshopPuzzle } from './shapeWorkshopDomain'
import { chartAt, toSky } from './dotStars'
import { t } from '../i18n'

const h = html<Message>()
const svg = (view: string) => [h.ViewBox(view), h.AriaHidden(true), h.Attribute('focusable', 'false')]
const path = (d: string, fill: string, stroke = 'none', width = 0) =>
  h.path([h.D(d), h.Fill(fill), h.Stroke(stroke), h.StrokeWidth(String(width)), h.StrokeLinecap('round'), h.StrokeLinejoin('round')], [])
const circle = (x: number, y: number, radius: number, fill: string) =>
  h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R(String(radius)), h.Fill(fill)], [])
const star = 'M24 3L31 16 46 19 35 30 37 44 24 37 11 44 13 30 2 19 17 16Z'

export const actionIcon = (symbol: 'undo' | 'clear' | 'restart') => h.svg(svg('0 0 48 48'), [
  path({
    undo: 'M17 7L6 18 17 29M8 18H28A13 13 0 0 1 28 44H22',
    clear: 'M11 11L37 37M11 37L37 11',
    restart: 'M7 8V21H20M8 20A17 17 0 1 1 11 35',
  }[symbol], 'none', 'currentColor', 5),
])

export const toolIcon = (sky: boolean) => h.svg(svg('0 0 48 48'), sky ? [
  path('M32 5L36 13 44 16 35 19 32 27 29 19 20 16 29 13Z', '#ffdb55', '#ac5a1c', 1.2),
  path('M21 5C-8 14 6 53 33 42Q43 38 44 27C29 39 8 22 21 5Z', '#8b80ed', '#473998', 2),
  circle(17,31,3,'#dbd6ff'),
] : [
  path('M8 34L19 9 40 31Z', '#3ccacb40', '#3970b8', 3),
  circle(8,34,6,'#f96678'), circle(19,9,6,'#7c5eee'), circle(40,31,6,'#08b090'),
])

const colors = ['#ff8c58','#4dcdcb','#f8d365','#a68af6','#fc80ad','#71b7ff','#a8dc73','#ffbd74','#f1a4ed','#8df1de']
const schemes: Record<string, readonly string[]> = {
  sail: ['#fff1b5','#ffb657','#f47754'], cottage: ['#ff8971','#ffe39a'],
  kitten: ['#f39d55','#f39d55','#ffcf81','#ffe5ac'],
  fox: ['#ff7a4d','#ff7a4d','#fff3dc','#fff3dc','#fe9948'],
  fir: ['#8de9a2','#28be96','#bc794f'], heart: ['#ff6681','#ffa3ae','#ff8cae'],
  launch: ['#ff666f','#c8f1ff','#fb6b75','#fb6b75','#ffbf35'],
  bloom: ['#f679a8','#f7618b','#ffd368','#f679a8','#ff97aa','#89df70','#4ccfa0','#4ccfa0'],
  wings: ['#f877a2','#ffbe6b','#a790ff','#5adad0','#f877a2','#ffbe6b','#a790ff','#5adad0','#8462cc'],
  cone: ['#ffb2d1','#ff85ad','#ffc471'], toadstool: ['#ff766f','#ffae86','#fff4d1'],
}
const faces: Record<string, readonly [number, number, number]> = {
  kitten: [120,103,1.4], fox: [120,97,1.3], 'triangles-large-triangle': [120,120,1.1],
  cottage: [120,125,1.2], 'pencil': [114,94,1], heart: [120,92,1.5], reef: [192,96,.76],
  fir: [120,106,1.15], robot: [120,62,1.3], toadstool: [120,61,1.1], royal: [120,124,1.15],
  kite: [120,80,1.3], cone: [120,46,.83], 'star-5': [120,98,.9], 'star-6': [120,98,.9],
  'star-8': [120,98,.9], 'slices-8': [120,94,1.3], bloom: [120,79,1.1], arch: [120,87,1.4],
}
const detail = (id: string) => {
  const face = faces[id]
  if (face) return h.g([h.Attribute('transform', 'translate(' + face[0] + ' ' + face[1] + ') scale(' + face[2] + ')')], [
    ...[-1,1].flatMap(side => [
      circle(side * 17,0,4.7,'#27244b'), circle(side * 17 - 1,-1.6,1.6,'white'),
      circle(side * 25,7,4.5,'#f469829b'),
    ]),
    path('M-6 6Q0 14 6 6', 'none','#27244b',2.8),
  ])
  if (id === 'sail') return h.g([], [78,120,162].flatMap(x => [circle(x,149,10,'#fff'),circle(x,149,7,'#476cba')]))
  if (id === 'launch') return h.g([], [circle(120,93,24,'#5b629e'),circle(120,93,18,'#4baffb'),
    path('M109 93Q109 85 118 82', 'none','white',4)])
  if (id === 'songbird') return circle(167,59,6,'#262440')
  return null
}
const painted = (puzzle: WorkshopPuzzle) => h.g([h.Class('dot-stars-art')], [
  ...puzzle.pieces.map((piece,i) => h.path([h.D(geometryPath(piece.geometry)),
    h.Fill(schemes[puzzle.id]?.[i] ?? colors[i]!), h.Stroke('#fff6d6'), h.StrokeWidth('1.6'), h.StrokeLinejoin('round'),
    h.Class('dot-stars-pane'), h.Style({ '--order': String(i) })], [])),
  detail(puzzle.id),
  ...Array.from({ length: 12 }, (_, i) => h.g([h.Attribute('transform', 'rotate(' + i * 30 + ' 120 100)')], [
    h.path([h.Class('dot-stars-spark'), h.D('M120 16l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z'), h.Fill(colors[i%colors.length]!)], []),
  ])),
])
const line = (a: Point, b: Point) => 'M' + a.join(' ') + 'L' + b.join(' ')
export const starView = (model: Model, language: string, numbers: Intl.NumberFormat) => {
  const { puzzle, stars } = chartAt(model.picture)
  const count = Math.max(model.lit, ...model.traces.map(t => t.count))
  const done = model.lit === stars.length
  // WebKit keeps dispatching touchend to the original button. Keep it
  // mounted through the last preview, until release commits the picture.
  const active = Math.min(count, stars.length - 1)
  const target = stars[active]!
  const next = stars[count]
  const last = stars[count-1]
  const tail = model.traces.find(trace => trace.count === count)
  return [
    h.svg([h.Class('dot-shapes-lines'), ...svg('-20 -25 280 250')], [
      done ? painted(puzzle) : null,
      ...!done && last && next ? [
        h.path([h.D(line(last, next)), h.Class('dot-stars-guide')], []),
        tail ? path(line(last, toSky(tail.point)), 'none', '#ffed9dc9', 2) : null,
      ] : [],
      ...done ? [] : stars.slice(0, count).map((p,i) => i === 0 ? null : h.path([
        h.Class('dot-stars-thread'), h.D(line(stars[i - 1]!, p)), h.Stroke(colors[(i+1) % colors.length]!),
      ], [])),
      ...done ? [] : stars.map(([x,y], i) => h.g([h.AriaHidden(true)], [
        circle(x,y,i < count ? 6 : 4,i < count ? '#fff99769' : '#b8dbfe4d'),
        circle(x,y,i < count ? 3.4 : 2,i < count ? '#ffea78' : '#d3e4ff'),
      ])),
    ]),
    !done ? h.button([h.Class('dot-stars-next'), h.Type('button'), h.DataAttribute('dot-shapes-id', String(active)),
      h.Style({ left: (target[0] + 20) / 2.8 + '%', top: (target[1] + 25) / 2.5 + '%' }),
      h.AriaLabel(t('dotStarReady', language) + ' ' + numbers.format(active + 1))], [
      h.svg(svg('0 0 48 48'), [path(star, '#ffd84d', '#fff4be', 2.5)]),
      h.span([h.AriaHidden(true)], [numbers.format(active + 1)]),
    ]) : null,
  ]
}
