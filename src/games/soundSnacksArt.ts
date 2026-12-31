import type { html } from 'foldkit/html'
import type { Message } from './soundSnacks'
import { pictures, type Mode, type Word } from './soundSnacksDomain'

type Art = ReturnType<typeof html<Message>>

// The dots show which part of the sound sequence to listen for, even
// when the child has hidden all of the printed words.
export const positionIcon = (h: Art, mode: Mode) => {
  const first = mode === 'first'
  const rhyme = mode === 'rhyme'
  return h.svg([h.ViewBox('0 0 54 34'), h.Width('51'), h.Height('34'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    ...[10, 27, 44].map((x, i) => {
      const active = i === 0 ? first : i === 1 ? rhyme : !first
      return h.circle([h.Cx(String(x)), h.Cy('15'), h.R(active ? '7.7' : '5'),
        h.Fill(active ? '#c52148' : '#585168')], [])
    }),
    h.path([h.D(first ? 'M4 28h12' : rhyme ? 'M21 28h29' : 'M38 28h12'),
      h.Stroke('#c52148'), h.StrokeWidth('3.7'), h.StrokeLinecap('round')], []),
  ])
}

export const picture = (h: Art, word: Word) => {
  const i = pictures.indexOf(word)
  const sheet = Math.floor(i / 16)
  // A few of the painted subjects touch a neighbouring 192px cell.
  const x = word === 'pen' ? -5 : word === 'tap' ? -4 : word === 'pan' ? -3 : 0
  const y = word === 'milk' || word === 'train' || word === 'rain' ? 5 : 0
  return h.span([
    h.Class('snack-picture'), h.AriaHidden(true), h.Style({
      backgroundImage: 'url(' + import.meta.env.BASE_URL + 'sound-snacks/words-' + sheet + '.webp)',
      backgroundPosition: (i % 4 + x / 192) * 100 / 3 + '% ' + (Math.floor(i % 16 / 4) + y / 192) * 100 / 3 + '%',
    }),
  ], [])
}

const coats = [
  ['#9bf8ed', '#36d5cb', '#1288a7', '#21658a'],
  ['#ffdca3', '#ffa746', '#ec5e34', '#ab3c45'],
  ['#ffc6ea', '#fa7cb2', '#cc4992', '#753a86'],
  ['#e0cfff', '#ac87ff', '#7c55cd', '#463694'],
  ['#dcff8d', '#9ed64c', '#44ab71', '#166879'],
  ['#b3e9ff', '#79b4ff', '#4e77e1', '#44438f'],
] as const

// The speech bubble, tongue and mouth are separate from the felt body, so a
// child can pull either end of a match and watch the puppet talk and chew.
export const puppetArt = (h: Art, position: number, round: number, stars: readonly boolean[], miss: boolean) => {
  const full = stars.every(Boolean)
  const kind = (position + round * 2) % coats.length
  const [light, base, shade, edge] = coats[kind]!
  const prefix = 'puppet-' + position
  const gradient = (name: string, colors: string[]) => h.linearGradient([
    h.Id(prefix + name), h.Attribute('x1', '.35'), h.Attribute('x2', '.65'), h.Attribute('y1','0'), h.Attribute('y2','1'),
  ], colors.map((color, i) => h.stop([h.Attribute('offset', String(i / (colors.length - 1))), h.Attribute('stop-color', color)], [])))
  const paint = (name: string) => 'url(#' + prefix + name + ')'
  const oval = (x: number, y: number, a: number, b: number, fill: string) => h.ellipse([
    h.Cx(String(x)), h.Cy(String(y)), h.Attribute('rx', String(a)), h.Attribute('ry', String(b)), h.Fill(fill),
  ], [])
  const shape = (d: string, color: string) => h.path([h.D(d), h.Fill(color)], [])
  const line = (d: string, color: string, width: number) => h.path([
    h.D(d), h.Fill('none'), h.Stroke(color), h.StrokeWidth(String(width)), h.StrokeLinecap('round'),
  ], [])
  const eye = (x: number, left: boolean) => h.g([h.Class('snack-eye')], [
    oval(x, 89, 28, 32, '#3524513b'),
    oval(x, 86, 27, 31, paint('eye')),
    ...(full ? [line('M' + (x - 12) + ' 90q12-21 24 0', '#372136', 6)] : [
      oval(x + (left ? 3 : -3), 91, 15, 19, '#392039'),
      oval(x + (left ? 3 : -3), 87, 13, 15, '#1f172c'),
      oval(x - (left ? 1 : 6), 81, 6, 6, '#fff'),
      oval(x + (left ? 10 : 4), 96, 2.8, 2.8, '#fff'),
    ]),
    ...(miss ? [line(left ? 'M62 55q12 2 22-7' : 'M154 48q11 9 21 7', edge, 5)] : []),
  ])
  const ear = (mirror: boolean) => h.g([h.Attribute('transform', mirror ? 'translate(240 0) scale(-1 1)' : '')],
    kind % 3 === 0 ? [
      shape('M42 86Q17 57 31 17Q35 6 42 18Q56 37 80 39L94 77Z', paint('horn')),
      line('M31 39q10 5 25-6M33 55q9 2 24-6', '#fba347', 6),
    ] : kind % 3 === 1 ? [
      shape('M77 65Q72 25 31 23Q8 25 23 63Q30 81 54 86Z', paint('fur')),
      shape('M55 66Q50 44 33 41Q29 57 42 70Z', '#b2385566'),
    ] : [
      line('M71 59Q69 26 51 22', shade, 9), oval(48, 20, 16, 16, paint('horn')),
      oval(43, 15, 5, 5, '#fffad4'),
    ])
  const tufts = [
    'M77 51Q75 32 85 21Q91 35 107 32Q104 13 123 6Q122 19 138 21Q159 26 157 48Z',
    'M78 41Q99 7 143 12L134 21Q157 19 168 36L138 60Z',
    'M79 45Q69 28 93 21Q102 1 124 17Q160 11 157 49Z',
  ]
  return h.svg([h.ViewBox('0 0 240 215'), h.Attribute('focusable', 'false'), h.AriaHidden(true), h.Class('snack-body')], [
    h.defs([], [gradient('fur', [light, base, base, shade]), gradient('horn', ['#fff8a8','#ffc65a','#ed7644']),
      gradient('eye', ['#fff','#fffef1','#ded3e6']), gradient('inside', ['#411633','#6f2047'])]),
    ear(false), ear(true), shape(tufts[kind % 3]!, base),
    shape('M26 210Q20 197 29 174Q6 168 16 139Q1 125 21 106Q11 86 35 75Q32 46 71 43Q91 20 116 35Q150 18 172 44Q205 45 206 78Q231 87 220 110Q238 128 221 141Q231 164 213 178Q220 201 211 210Z', paint('fur')),
    shape('M41 182Q14 105 69 64Q49 97 75 107L120 135L180 100Q194 89 184 69Q225 108 200 180Q179 206 120 206T41 182Z', '#fff2'),
    line('M51 74Q53 65 61 60M181 52L189 59M26 120L29 110', '#ffffff65', 5),
    oval(44,127,16,10,'#ff648b99'), oval(196,127,16,10,'#ff648b99'),
    ...[34,42,50,190,198,206].map((x,i) => oval(x, i%3===1 ? 124 : 129, 2.5, 2.5, '#fff7b17a')),
    eye(82,true), eye(158,false),
    h.g([h.Class('snack-mouth')], [
      shape('M52 138C51 117 77 128 120 128S188 117 188 138C187 177 157 195 120 195S53 175 52 138Z', edge),
      shape('M56 139C54 119 77 132 120 132S186 119 184 139C183 171 153 191 120 191S58 171 56 139Z', paint('inside')),
      shape('M73 129L95 131Q94 153 81 147Q73 146 73 129ZM151 131L169 129Q170 146 159 146Q151 146 151 131Z','#fffdf3'),
      shape('M76 178Q81 157 120 164Q156 157 164 178Q144 192 120 191Q94 191 76 178Z', '#fb6a85'),
      line('M90 173Q99 167 110 170','#ffb6b1',5),
    ]),
    ...[33,207].map(x => h.g([h.Attribute('transform','translate(' + x + ' 199)')], [
      oval(0,0,30,16,shade), oval(0,-3,30,15,paint('fur')),
      ...[-15,0,15].map(cx => oval(cx,0,10,13,paint('fur'))),
    ])),
    h.rect([h.Attribute('x', '84'), h.Attribute('y', '184'), h.Width('72'), h.Height('30'),
      h.Attribute('rx', '15'), h.Fill('#39254d'), h.Stroke('#f8cb86'), h.StrokeWidth('2')], []),
    ...stars.map((gold, i) => h.path([h.D('M0-12 3-4 12-3 5 2 7 11 0 6-7 11-5 2-12-3-3-4Z'),
      h.Attribute('transform', 'translate(' + (stars.length === 1 ? 120 : 105 + i * 30) + ' 199)'),
      h.Fill(gold ? '#ffe04b' : '#877294')], [])),
  ])
}
