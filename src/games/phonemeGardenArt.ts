import { html, type Html } from 'foldkit/html'

const h = html()
const shape = (d: string, fill: string) => h.path([h.D(d), h.Fill(fill)], [])
const line = (d: string, stroke: string, width: number) => h.path([
  h.D(d), h.Fill('none'), h.Stroke(stroke), h.StrokeWidth(String(width)), h.StrokeLinecap('round'), h.StrokeLinejoin('round'),
], [])
const oval = (x: number, y: number, rx: number, ry: number, fill: string) => h.ellipse([
  h.Cx(String(x)), h.Cy(String(y)), h.Attribute('rx', String(rx)), h.Attribute('ry', String(ry)), h.Fill(fill),
], [])
const group = (transform: string, children: Html[]) => h.g([h.Attribute('transform', transform)], children)
const art = (box: string, children: Html[]) => h.svg([
  h.ViewBox(box), h.AriaHidden(true), h.Attribute('focusable', 'false'),
], children)

const palette = [
  ['#ff6990', '#d63969'], ['#ffca36', '#f88c1b'], ['#8e90ff', '#6263d7'],
  ['#44d6dd', '#0ea2bf'], ['#ff8959', '#e85c35'], ['#da83f1', '#ae4dca'],
] as const

export const bloom = (index: number, small = false) => {
  const [color, rim] = palette[index]!
  const count = [8, 9, 7, 8, 7, 9][index]!
  const petals = Array.from({ length: count }, (_, i) => group(`rotate(${(i + .5) * 360 / count})`, [
    shape('M-12 -31C-33 -45 -33 -84 0 -84S33 -45 12 -31Z', rim),
    shape('M-11 -30C-32 -51 -26 -81 0 -81S32 -51 11 -30Z', color),
    line('M-15 -67q4 -8 13 -8', '#ffffff87', 5),
    shape('M-4 -40Q-4 -68 0 -65T4 -40', '#ffffff38'),
  ]))
  return art(small ? '0 0 180 180' : '0 0 180 230', [
    ...small ? [] : [
      oval(91, 218, 55, 9, '#125f5545'),
      group(index % 2 ? 'translate(180 0) scale(-1 1)' : '', [
        line('M89 213Q99 176 87 128', '#117454', 17),
        line('M88 213Q97 174 86 128', '#51bc63', 9),
        shape('M95 201Q100 157 161 164Q156 215 95 208Z', '#12855b'),
        shape('M95 201Q103 158 160 164Q126 173 95 201Z', '#9ae254'),
        shape('M90 213Q38 216 26 176Q69 166 90 213Z', '#127958'),
        shape('M90 213Q61 186 26 176Q76 165 90 213Z', '#89d64f'),
        line('M83 209Q63 190 44 184M99 203Q119 180 143 171', '#47bd52', 4),
      ]),
    ],
    group('translate(90 90)', [
      ...petals, oval(0, 4, 51, 51, rim), oval(0, 1, 50, 50, '#ffcf6c'),
      oval(0, -2, 49, 48, '#fff7d4'), oval(0, -4, 46, 44, '#fffbee'),
      line('M-35 -23Q-24 -41 -4 -41', '#fff', 6),
    ]),
  ])
}

export const bee = () => art('0 0 100 90', [
  shape('M72 45C91 7 52 4 56 41C36 8 12 28 44 47Z', '#9ddaf9'),
  shape('M71 45C88 8 55 12 58 43C37 14 19 30 45 45Z', '#e9fcff'),
  shape('M21 50 1 51 18 63Z', '#47304a'),
  oval(44, 56, 34, 24, '#63363a'),
  oval(45, 54, 32, 22, '#ffc62d'),
  shape('M27 34Q16 56 28 74L40 77Q28 55 40 31Z', '#593240'),
  oval(66, 50, 28, 28, '#663338'),
  oval(67, 49, 25, 25, '#ffa727'),
  oval(67, 46, 24, 22, '#ffdc50'),
  line('M57 25Q49 16 41 17M72 23Q73 13 80 10', '#5a3344', 3),
  oval(40, 17, 4, 4, '#5a3344'), oval(80, 10, 4, 4, '#5a3344'),
  ...[58, 79].flatMap(x => [oval(x, 45, 4, 6, '#38233b'), oval(x + 1, 43, 1.6, 2, '#fff')]),
  oval(53, 54, 5, 3, '#ff8972'), oval(84, 54, 5, 3, '#ff8972'),
  line('M63 54Q69 62 75 54', '#46213a', 3),
])

const paths = {
  sound: 'M3 9h4l5-4v14l-5-4H3ZM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12',
  next: 'm9 5 7 7-7 7',
  previous: 'm15 5-7 7 7 7',
  cycle: 'M4 10a8 8 0 0 1 14-3l2 2m0-6v6h-6M20 14a8 8 0 0 1-14 3l-2-2m0 6v-6h6',
  tick: 'm4 12 5 5L20 6',
}
export const icon = (name: keyof typeof paths) => art('0 0 24 24', [line(paths[name], 'currentColor', 2.6)])
