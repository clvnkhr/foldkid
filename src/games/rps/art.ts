import { html } from 'foldkit/html'
import type { Choice, Message } from './main'

const h = html<Message>()
const ink = '#202049'
const line = (d: string, fill: string, width = 0, stroke = ink) =>
  h.path([h.D(d), h.Fill(fill), h.Stroke(stroke), h.StrokeWidth(String(width)),
    h.StrokeLinecap('round'), h.StrokeLinejoin('round')], [])
const dot = (x: number, y: number, r: number, color: string, width = 0) =>
  h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R(String(r)), h.Fill(color), h.Stroke(ink), h.StrokeWidth(String(width))], [])
const icon = (viewBox: string) => [h.ViewBox(viewBox), h.AriaHidden(true), h.Attribute('focusable', 'false')]

// All three gestures share the same cuff, badge and soft blue shadow.
export const glove = (choice: Choice, rival = false) => {
  const white = rival ? '#ffeecf' : '#fff'
  const shadow = rival ? '#f3ae87' : '#bad5fa'
  const trim = rival ? '#ff7669' : '#38d8cd'
  const fingers = choice === 'paper' ? [
    line('M34 93C22 83 12 67 9 58C5 47 15 42 22 51L32 62 23 27C21 16 34 13 37 24L44 46 43 15C43 4 58 4 58 15L60 44 66 20C69 9 82 12 80 24L75 48 86 31C91 22 102 28 98 38L90 65Q87 86 77 93Z', white, 4),
    line('M28 63Q52 53 60 76M44 55Q60 48 76 57', 'none', 3.5, shadow),
    line('M15 56Q25 72 34 76Q57 85 77 77L85 61Q84 80 74 92H36Q23 79 15 56', shadow),
  ] : choice === 'scissors' ? [
    line('M33 93Q17 75 23 56L39 49 24 22C17 8 33 1 40 14L55 43 67 13C72 1 90 7 85 21L71 55Q94 67 76 94Z', white, 4),
    line('M39 19L53 48Q55 53 59 47L70 16 58 43Q55 48 53 43', shadow),
    line('M27 70Q37 87 76 76L73 93H34Z', shadow),
    line('M73 59C79 49 94 56 89 67L85 73C81 81 68 78 70 69Z', white, 3.7),
    line('M58 55C62 44 77 47 76 59L72 69C68 80 55 76 55 66Z', white, 3.7),
    line('M24 72Q16 54 32 49Q39 46 56 54C67 61 58 72 47 68L40 66Q48 70 47 78', white, 3.7),
  ] : [
    line('M34 94Q15 76 17 57Q17 42 33 38L82 44Q100 66 75 94Z', white, 4),
    line('M22 70Q43 85 82 74L75 92H36Z', shadow),
    ...[0, 1, 2, 3].map(i => {
      const x = 21 + i * 18
      const y = [40, 34, 36, 43][i]!
      return h.g([h.Attribute('transform', 'translate(' + x + ' ' + y + ')')], [
        line('M0 0C0-13 19-13 19 0V15C19 29 0 28 0 15Z', white, 3.8),
        line('M4 13Q10 21 15 10V15Q10 26 4 15Z', shadow),
      ])
    }),
    line('M20 71C11 51 25 44 38 48L54 54C66 60 57 72 46 69L38 67Q44 73 42 78', white, 4),
  ]
  return h.svg(icon('0 0 110 120'), [
    ...fingers,
    line('M32 88H77Q83 88 83 96V104Q83 111 75 111H33Q26 111 26 104V96Q26 88 32 88Z', trim, 4),
    line('M34 95H72', 'none', 3, '#ffffff91'),
    dot(55, 100, 11, ink),
    line('M55 91L58 97 64 99 59 103 60 109 55 106 49 109 50 103 46 99 52 97Z', '#ffe05e'),
  ])
}

export const pilot = (rival: boolean, happy: boolean) => h.svg(icon('0 0 120 120'), [
  ...rival ? [
    line('M60 27L66 10', 'none', 5), dot(67, 10, 7, '#ffdb55', 3),
  ] : [
    line('M20 41Q12-3 47 23M75 20Q112-6 100 42', '#fff', 4),
  ],
  dot(60, 65, 48, rival ? '#ff9878' : '#eafaff', 4),
  dot(16, 67, 11, rival ? '#f06570' : '#6af6e5', 4),
  dot(104, 67, 11, rival ? '#f06570' : '#6af6e5', 4),
  line('M18 65C18 14 102 14 102 65S18 116 18 65Z', '#313762', 4),
  rival ? line('M30 56Q34 44 46 43', 'none', 5, '#8998da') :
    line('M25 62L29 42Q32 36 45 50Q60 46 75 50Q91 37 92 44L96 64C107 104 16 104 25 62Z', '#ffda91', 3.5),
  ...[0, 1].flatMap(i => {
    const x = 44 + 32 * i
    const color = rival ? '#8af7ff' : ink
    return [
      happy ? line('M' + (x - 5) + ' 67q5-10 10 0', 'none', 4, color) : dot(x, 65, 5, color),
      dot(x + (i === 0 ? -7 : 7), 75, 4, '#ff948f'),
    ]
  }),
  line(happy ? 'M53 72H67Q66 85 60 85Q54 85 53 72Z' : 'M54 73Q60 80 66 73', happy ? '#ff8993' : 'none', 3, rival ? '#adf6ff' : ink),
])

export const crown = () => h.svg([h.Class('rps-crown'), ...icon('0 0 80 58')], [
  line('M12 45L5 11 24 25 40 5 56 25 75 11 68 45Z', '#ffd448', 4),
  line('M15 35L11 21 24 31 40 12 56 31 69 21 65 35Z', '#fff393'),
  line('M14 43H66Q73 49 66 54H14Q7 49 14 43Z', '#ffae32', 3),
  dot(40, 32, 6, '#fe626f', 2),
])
