import type { html } from 'foldkit/html'
import type { Message } from './numberBus'
import { count, type Bus, type Stop } from './numberBusDomain'

type Art = ReturnType<typeof html<Message>>
const colors = {
  1: ['#fff18a', '#ffc226', '#ee7512'],
  2: ['#97f1df', '#16b4b1', '#126596'],
  3: ['#ffb086', '#ff6450', '#bd3046'],
} as const

export const bead = (h: Art, n: string, filled: boolean) =>
  h.svg([h.ViewBox('0 0 64 64'), h.Width('100%'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.rect([h.Attribute('y', '29'), h.Width('64'), h.Height('7'), h.Fill('#804b38')], []),
    h.rect([h.Attribute('y', '29'), h.Width('64'), h.Height('3'), h.Fill('#d48d4f')], []),
    h.circle([h.Cx('32'), h.Cy('34'), h.R('29'), h.Fill(filled ? '#a65513' : '#506397')], []),
    h.circle([h.Cx('32'), h.Cy('30'), h.R('28'), h.Fill(filled ? '#ffca32' : '#fafaff'),
      h.Stroke(filled ? '#fff6a4' : '#d4e0ff'), h.StrokeWidth('3')], []),
    h.path([h.D('M12 22Q15 11 28 9'), h.Fill('none'), h.Stroke('#fff'), h.StrokeWidth('5'), h.StrokeLinecap('round')], []),
    h.text([h.Attribute('x', '32'), h.Attribute('y', '42'), h.Attribute('text-anchor', 'middle'),
      h.Attribute('font-size', '34'), h.Fill(filled ? '#6d310e' : '#38518c')], [n]),
  ])

export const miniBus = (h: Art, bus: Bus) => {
  const levels = bus === 3 ? [4, 15] : [14]
  const start = bus === 1 ? 8 : 1
  const y = levels[0]!
  return h.svg([h.ViewBox('0 0 54 40'), h.Width('54'), h.Height('40'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.rect([h.Attribute('x', String(start)), h.Attribute('y', String(y - 2)), h.Width(String(52 - start)),
      h.Height(String(34 - y)), h.Attribute('rx', '5'), h.Fill(colors[bus][1]), h.Stroke('#432e41'), h.StrokeWidth('2')], []),
    ...levels.flatMap(top => Array.from({ length: bus === 1 ? 3 : 4 }, (_, i) => h.rect([
      h.Attribute('x', String(40 - 12 * i)), h.Attribute('y', String(top + 1)), h.Width('9'),
      h.Height('8'), h.Attribute('rx', '2'), h.Fill('#fffcef'),
    ], []))),
    ...[start + 10, 42].map(x => h.circle([h.Cx(String(x)), h.Cy('32'), h.R('5'), h.Fill('#d5e7ef'), h.Stroke('#432e41'), h.StrokeWidth('3')], [])),
  ])
}

export const busBody = (h: Art, stop: Stop) => {
  const { bus, columns } = stop
  const rise = bus === 3 ? 130 : 0
  const roof = 10 - rise
  const rect = (x: number, y: number, w: number, height: number, rx: number, fill: string) =>
    h.rect([h.Attribute('x', String(x)), h.Attribute('y', String(y)), h.Width(String(w)),
      h.Height(String(height)), h.Attribute('rx', String(rx)), h.Fill(fill)], [])
  const path = (d: string, color: string) => h.path([h.D(d), h.Fill(color)], [])
  const wheel = (x: number) => h.g([h.Attribute('transform', 'translate(' + x + ' 265)')], [
    h.g([h.Class('bus-wheel')], [
      ...['#2e2639', '#413b52', '#292439', '#bcccd7', '#839baa', '#f8faff'].map((fill, i) =>
        h.circle([h.Cx('0'), h.Cy('0'), h.R(String([66,59,45,39,28,17][i])), h.Fill(fill)], [])),
      ...Array.from({ length: 6 }, (_, i) => h.circle([h.Cx('0'), h.Cy('28'), h.R('4'),
        h.Attribute('transform', 'rotate(' + i * 60 + ')'), h.Fill('#6b7991')], [])),
      h.path([h.D('M-52 0a52 52 0 0 1 35-49'), h.Fill('none'), h.Stroke('#ffffff38'), h.StrokeWidth('6'), h.StrokeLinecap('round')], []),
    ]),
  ])
  return h.svg([h.Class('bus-body'), h.ViewBox('0 ' + -rise + ' 850 ' + (340 + rise)),
    h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.defs([], [
      h.linearGradient([h.Id('bus-paint'), h.Attribute('x2','0'), h.Attribute('y2','1')], colors[bus].map((color, i) =>
        h.stop([h.Attribute('offset', ['0', '.3', '1'][i]!), h.Attribute('stop-color', color)], []))),
      h.linearGradient([h.Id('bus-glass'), h.Attribute('x2','.7'), h.Attribute('y2','1')], [
        h.stop([h.Attribute('offset','0'), h.Attribute('stop-color','#436f8b')], []),
        h.stop([h.Attribute('offset','1'), h.Attribute('stop-color','#9ed8dc')], []),
      ]),
    ]),
    h.ellipse([h.Cx('425'), h.Cy('319'), h.Attribute('rx','404'), h.Attribute('ry','18'), h.Fill('#24374166')], []),
    rect(49, 222, 744, 59, 18, '#333046'),
    rect(13, roof, 811, 260 + rise, 48, 'url(#bus-paint)'),
    rect(33, roof + 11, 767, 10, 6, '#ffffff9c'),
    rect(13, 190, 810, 13, 0, '#fff4cf'),
    rect(13, 208, 810, 5, 0, '#fff4cf'),
    rect(250, 190, 360, 66, 30, '#fff8d7'),
    ...stop.decks.flatMap((row, deck) => {
      const used = count(stop, row)
      const width = 617 / columns
      const height = bus === 3 ? 130 : 140
      const y = roof + 28 + deck * (height + 10)
      return Array.from({ length: columns }, (_, i) => {
        const x = 39 + i * width
        return h.g([], [
          rect(x + 4, y + 3, width - 8, height, 23, '#fff9ce'),
          rect(x + 4, y, width - 8, height, 23, '#46364a'),
          rect(x + 10, y + 6, width - 20, height - 12, 17, 'url(#bus-glass)'),
          i < used ? null : h.circle([h.Cx(String(x + width / 2)), h.Cy(String(y + height / 2)), h.R('38'),
            h.Fill('#ddffff38'), h.Stroke('#fff'), h.StrokeWidth('4'), h.Attribute('stroke-dasharray', '6 5')], []),
        ])
      })
    }),
    rect(671, roof + 31, 132, 135 + rise, 26, '#544456'),
    rect(676, roof + 35, 122, 126 + rise, 22, '#263750'),
    path('M707 151q14-22 29-22t29 22l9 16h-76Z', '#506585'),
    rect(797, 143, 41, 97, 20, 'url(#bus-paint)'),
    rect(820, 178, 19, 34, 8, '#fffddb'),
    rect(805, 222, 42, 26, 8, '#f5ebdf'),
    rect(6, 220, 51, 30, 9, '#f5ebdf'),
    rect(9, 153, 20, 36, 6, '#a22c3c'),
    rect(12, 157, 13, 20, 4, '#ff6559'),
    ...[0,1,2].map(i => rect(39, 212 + 12 * i, 45, 6, 3, '#33162365')),
    ...[166,696].map(x => h.path([h.D('M' + (x - 78) + ' 267a78 78 0 0 1 156 0'), h.Fill('#362836'),
      h.Stroke(colors[bus][0]), h.StrokeLinecap('round'), h.StrokeWidth('9')], [])),
    wheel(166), wheel(696),
  ])
}
