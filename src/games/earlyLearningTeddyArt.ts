import type { html } from 'foldkit/html'
import type { Message } from './earlyLearning'

type Art = ReturnType<typeof html<Message>>
type Feeling = 'happy' | 'sad' | 'angry' | 'surprised' | 'sleepy'

const eyes = {
  happy: 'M72 70q5-8 10 0m36 0q5-8 10 0',
  sad: 'M73 68v3m54-3v3',
  angry: 'M75 68v3m50-3v3',
  surprised: 'M75 66v3m50-3v3',
  sleepy: 'M72 69q5 6 10 0m36 0q5 6 10 0',
} satisfies Record<Feeling, string>

const mouth = {
  happy: 'M91 96q9 9 18 0',
  sad: 'M93 100q7-8 14 0',
  angry: 'M94 99q8-4 14-1',
  surprised: 'M95 98a5 6 0 1 0 10 0 5 6 0 1 0-10 0',
  sleepy: 'M95 96q5 4 10 0',
} satisfies Record<Feeling, string>

const circle = (h: Art, x: number, y: number, radius: number, fill: string) =>
  h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R(String(radius)), h.Fill(fill)], [])

const shape = (h: Art, d: string, fill: string) => h.path([h.D(d), h.Fill(fill)], [])

const line = (h: Art, d: string, stroke: string, width = 2) => h.path([
  h.D(d), h.Fill('none'), h.Stroke(stroke), h.StrokeWidth(String(width)), h.StrokeLinecap('round'),
], [])

const decoration = (h: Art, viewBox: string) => [
  h.ViewBox(viewBox), h.AriaHidden(true), h.Attribute('focusable', 'false'),
]

const face = (h: Art, feeling: Feeling, puppet = false) => {
  const outline = puppet ? '#bd775d' : '#bc7658'
  return h.g([], [
    circle(h, 60, 40, 20, outline), circle(h, 140, 40, 20, outline),
    circle(h, 60, 40, 12, '#f0a58c'), circle(h, 140, 40, 12, '#f0a58c'),
    shape(h, 'M48 73c0-29 22-47 52-47s52 18 52 47c0 27-19 42-52 42S48 100 48 73Z', outline),
    shape(h, 'M50 70c0-27 21-45 50-45s50 18 50 45c0 26-19 40-50 40S50 96 50 70Z', puppet ? '#ffc38f' : '#e8a276'),
    line(h, 'M63 52q10-13 24-15', '#f9c084', 2),
    line(h, 'M115 39q10 2 18 10M55 76l2 6m-2-13v2', '#d18865', 1.25),
    shape(h, 'M74 92c0-11 11-18 26-18s26 7 26 18c0 10-11 16-26 16s-26-6-26-16Z', '#ffe1bc'),
    circle(h, 64, 84, 6, '#ef927f'), circle(h, 136, 84, 6, '#ef927f'),
    line(h, eyes[feeling], '#553938', feeling === 'happy' || feeling === 'sleepy' ? 3.3 : 6),
    ...(feeling === 'surprised' ? [line(h, 'M70 58q6-5 11 0m38 0q6-5 11 0', '#89544c', 2)] : []),
    ...(feeling === 'sad' ? [shape(h, 'M130 72q9 10 6 14c-2 4-8 2-8-2 0-3 2-7 2-12Z', '#79cfe1'),
      line(h, 'M70 60l10-4m40 0 10 4', '#89544c', 2)] : []),
    ...(feeling === 'angry' ? [line(h, 'M70 59l12 5m36 0 12-5', '#553938', 3)] : []),
    shape(h, 'M94 83q6-4 12 0c4 3-2 8-6 8s-10-5-6-8Z', '#694140'),
    line(h, 'M98 84h3', '#aa6d5f', 1.2),
    line(h, mouth[feeling], '#694140', 2.8),
  ])
}

const apparel = (h: Art, item: string) => {
  switch (item) {
    case 'hat': return [
      shape(h, 'M18 57c1-25 13-36 34-36s32 11 34 36l-7 11H24Z', '#ec785d'),
      line(h, 'M51 25c-8 6-11 16-12 28m-9 2h45', '#ffb08a', 3),
      shape(h, 'M16 56h70c14 0 16 14 1 17-21 4-52 4-70 1-15-2-15-18-1-18Z', '#ae534a'),
      line(h, 'M16 62q35 7 71 0', '#fb9578', 3),
    ]
    case 'sunglasses': return [
      line(h, 'M9 40l11 7m62 0 11-7M41 50q9-8 18 0', '#3d434f', 5),
      shape(h, 'M17 41h24q8 0 5 10l-4 11q-2 10-14 10-16 0-19-21-2-10 8-10ZM59 41h24q10 0 8 10-3 21-19 21-12 0-14-10l-4-11q-3-10 5-10Z', '#3a4459'),
      line(h, 'M18 49h18m25 0h18', '#8199ac', 3),
    ]
    case 'umbrella': return [
      line(h, 'M50 13v64q0 8 7 8t7-8', '#70494a', 5),
      shape(h, 'M6 51a44 38 0 0 1 88 0q-15-10-29 0-16-10-30 0Q20 41 6 51Z', '#d35e76'),
      shape(h, 'M7 48q4-32 43-35-15 9-15 35-15-9-28 0Zm58 0q0-26-15-35 39 3 43 35-13-9-28 0Z', '#ed8d9a'),
      line(h, 'M19 33q3-7 12-11', '#ffb7af', 2.8),
    ]
    case 'coat': return [
      shape(h, 'M36 20q14 9 28 0l17 11 14 35-19 8-5-13v23H29V61l-5 13-19-8 14-35Z', '#487d80'),
      shape(h, 'M37 21l13 13 13-13 9 10-10 17-12-11-12 11-10-17Z', '#79b5a9'),
      line(h, 'M50 46v32m-18-9h9m18 0h9', '#9fc9b7'),
      ...[51, 61, 71].map(y => circle(h, 55, y, 2.4, '#ffcf80')),
    ]
    case 'scarf': return [
      shape(h, 'M18 30q18-21 43-7 18 6 19 21L73 83l-18-3 3-30-15 2-6 28-18-4 8-28q-10-4-9-18Z', '#cc5b79'),
      line(h, 'M22 35q24 15 52 2M26 57l12 3m-15 4 12 3m24 0 13 2m-14 6 12 2', '#f59e9f', 3),
      line(h, 'M22 74l-2 7m8-6-1 8m7-7-1 8m26-4-1 8m7-7-1 8m7-7-1 8', '#a44462'),
    ]
    case 'gloves': return [
      shape(h, 'M27 82C16 78 6 57 10 39c2-11 12-13 16 0l3 10 2-24c1-12 18-10 18 4 1 26-4 47-22 53ZM73 82c11-4 21-25 17-43-2-11-12-13-16 0l-3 10-2-24c-1-12-18-10-18 4-1 26 4 47 22 53Z', '#6a85c5'),
      line(h, 'M23 69l14-6m40 6-14-6', '#b3cdf0', 4),
      line(h, 'M34 29q4-6 8-3m24 3q-4-6-8-3', '#b3cdf0', 2),
    ]
    case 'dress': return [
      shape(h, 'M35 20 16 29l-10 20 16 12 8-15v35h40V46l8 15 16-12-10-20-19-9q-15 22-30 0Z', '#8789c2'),
      line(h, 'M35 23q15 20 30 0m-35 53h40', '#c2bbec', 3),
      shape(h, 'M46 46l4-6 4 6 7 2-5 5 1 7-7-3-7 3 1-7-5-5Z', '#f9c77b'),
    ]
    default: return []
  }
}

const outfitPosition: Readonly<Record<string, string>> = {
  hat: 'translate(45 -13) scale(1.08)', sunglasses: 'translate(58 26) scale(.84)',
  umbrella: 'translate(73 -28) scale(1.25)', coat: 'translate(38 88) scale(1.24)',
  scarf: 'translate(49 84) scale(1.02)', gloves: 'translate(11 104) scale(1.78 .76)',
  dress: 'translate(40 88) scale(1.2)',
}

export const garment = (h: Art, item: string) => h.svg(decoration(h, '0 0 100 100'), apparel(h, item))

const feelingOf = (value: string): Feeling => value === 'sad' || value === 'angry' || value === 'surprised' || value === 'sleepy'
  ? value : 'happy'

export const teddyPuppet = (h: Art, expression: string) => h.svg(decoration(h, '36 12 128 117'), [
  line(h, 'M101 108v45', '#a67857', 10),
  face(h, feelingOf(expression), true),
])

export const teddyBear = (h: Art, expression: string, outfit: readonly string[]) => h.svg(decoration(h, '0 -25 200 250'), [
  shape(h, 'M35 205c0-8 29-15 65-15s65 7 65 15-29 11-65 11-65-3-65-11Z', '#74454822'),
  shape(h, 'M70 112q-21 0-34 21c-5 10-7 24 5 28 13 4 26-12 30-22m59-27q21 0 34 21c5 10 7 24-5 28-13 4-26-12-30-22', '#ce885f'),
  shape(h, 'M58 156c0-31 16-55 42-55s42 24 42 55c0 25-14 44-42 44s-42-19-42-44Z', '#e4a06d'),
  shape(h, 'M74 153c0-18 12-31 26-31s26 13 26 31c0 16-11 30-26 30s-26-14-26-30Z', '#f8c798'),
  shape(h, 'M41 188c0-14 11-22 25-22 17 0 25 13 25 25 0 12-11 18-25 18-15 0-25-7-25-21Zm118 0c0-14-11-22-25-22-17 0-25 13-25 25 0 12 11 18 25 18 15 0 25-7 25-21Z', '#c98461'),
  shape(h, 'M49 189q0-13 16-13t18 13q0 13-17 13t-17-13Zm102 0q0-13-16-13t-18 13q0 13 17 13t17-13Z', '#efb487'),
  line(h, 'M95 159l10 10m0-10-10 10', '#c88d68', 1.7),
  face(h, feelingOf(expression)),
  ...outfit.map(item => h.g([
    h.Class('early-teddy-worn'), h.Key(item), h.Attribute('data-garment', item), h.Attribute('transform', outfitPosition[item] ?? ''),
  ], apparel(h, item))),
])

export const teddyWindow = (h: Art, weather: string) => h.svg(decoration(h, '0 0 110 110'), [
  shape(h, 'M0 0h110v110H0Z', weather === 'snow' ? '#c7deea' : weather === 'rain' ? '#809bb4' : weather === 'night' ? '#52628d' : '#a8dae3'),
  ...(weather === 'night' ? [shape(h, 'M67 17c-8 20 3 33 20 31-7 10-25 10-31-4-5-11 0-22 11-27Z', '#ffeeae'),
    ...[[23, 25], [85, 16], [45, 40], [93, 62], [30, 56]].map(([x, y]) => circle(h, x!, y!, 2, '#ffe3a1'))] : []),
  ...(weather === 'sun' ? [circle(h, 76, 27, 21, '#fde7a9'), circle(h, 76, 27, 14, '#ffc85a'),
    shape(h, 'M8 35q2-9 12-6 4-11 13-4 10-1 10 7t-11 8H13q-6 0-5-5Z', '#f8f6df')] : []),
  shape(h, 'M0 74q31-23 65 5 28-15 45-11v42H0Z', weather === 'snow' ? '#eef6ed' : weather === 'night' ? '#627e84' : '#9fc999'),
  shape(h, 'M0 87q49-17 79 3 19-10 31-8v28H0Z', weather === 'snow' ? '#d8ecea' : weather === 'night' ? '#4a6a75' : '#70a985'),
  ...(weather === 'rain' ? [h.g([h.Class('early-teddy-rain')], [
    line(h, 'M15 17l-6 13m28-10-6 13m27-13-6 13m31-9-6 13m28-9-6 13M19 47l-6 13m28-10-6 13m27-13-6 13m31-9-6 13m28-9-6 13M18 78l-6 13m35-10-6 13m34-10-6 13m34-9-6 13', '#b7ecf0', 3),
  ])] : []),
  ...(weather === 'snow' ? [h.g([h.Class('early-teddy-snow')],
    [[16, 22], [42, 13], [64, 30], [88, 12], [30, 49], [78, 53], [16, 72], [62, 70], [101, 59]]
      .map(([x, y]) => circle(h, x!, y!, 3, '#fffaf0')))] : []),
  line(h, 'M55 1v108M2 52h106', '#efca9e', 5),
  line(h, 'M0 6h110M4 0v110', '#fff8e42b', 5),
])

export const teddyBin = (h: Art, kind: string) => {
  const [face, rim, shade] = kind === 'toys' ? ['#70a9a4', '#9acbc1', '#3d7478']
    : kind === 'dishes' ? ['#8987b1', '#b4add2', '#5d5b88'] : ['#d99a77', '#edb996', '#a16b57']
  return h.svg(decoration(h, '0 0 104 76'), [
    shape(h, 'M2 18q0-13 50-13t50 13l-9 46q-2 6-9 6H20q-7 0-9-6Z', shade),
    shape(h, 'M4 23q46 13 96 0L90 62q-1 5-9 5H23q-8 0-9-5Z', face),
    line(h, 'M16 31l6 27m9-21 4 26m11-24 2 25m12-25-2 25m15-27-4 26m17-32-6 27', rim, 2.2),
    line(h, 'M10 34q42 14 84 0M12 43q40 14 80 0M14 52q38 14 76 0', shade, 1.1),
    shape(h, 'M2 18Q2 5 52 5t50 13q0 13-50 13T2 18Zm8 0q0 6 42 6t42-6q0-5-42-5t-42 5Z', rim),
  ])
}

export const teddyFurniture = (h: Art, zone: string) => {
  const furnishing = () => {
    switch (zone) {
      case 'bath': return [
        shape(h, 'M32 32h38l-5 48H39Z', '#c7dfd8'),
        shape(h, 'M9 22h83q-5 27-23 28H34Q15 49 9 22Z', '#90bcb8'),
        shape(h, 'M5 23q0-6 45-6t45 6q0 7-45 7T5 23Z', '#e2eee2'),
        line(h, 'M49 21V11q0-7 7-7t7 7', '#789ca2', 5),
        shape(h, 'M62 15q6 8 2 11t-5-1q-1-3 3-10Z', '#93cdda'),
      ]
      case 'bed': return [
        shape(h, 'M6 18q0-12 19-12t19 12v41H6Zm0 38h89v16H6Z', '#93655f'),
        line(h, 'M12 65v13m77-13v13', '#865854', 7),
        shape(h, 'M10 42q0-9 11-9h55q14 0 17 11l3 14H10Z', '#f4d0b6'),
        shape(h, 'M41 42q14-11 39-6 13 3 15 13v13H41Z', '#ad91bd'),
        line(h, 'M51 45v11m10-13v13m10-14v13m10-10v10', '#d0b4d3'),
      ]
      case 'kitchen': return [
        line(h, 'M23 48l-7 25m61-25 7 25', '#91634e', 7),
        shape(h, 'M6 48q0-6 44-6t44 6q0 7-44 7T6 48Z', '#b88162'),
        shape(h, 'M26 30h45q-5 16-22 16T26 30Z', '#80a9a2'),
        shape(h, 'M26 30q0-6 23-6t22 6q0 6-22 6t-23-6Z', '#eac18a'),
        line(h, 'M40 17q-7-5 0-10m12 10q-7-5 0-10', '#fff2be', 2.5),
      ]
      case 'closet':
      case 'door': return [
        shape(h, 'M20 14q0-9 30-9t30 9v59H20Z', '#aa7663'),
        shape(h, 'M25 15q0-7 25-7t25 7v53H25Z', '#d39775'),
        line(h, 'M50 10v56m-20-42h14m13 0h13m-40 27h14m13 0h13', '#efb68d'),
        circle(h, 45, 42, 2, '#fff1c3'), circle(h, 55, 42, 2, '#fff1c3'),
        line(h, 'M17 73h66', '#8c5e56', 5),
      ]
      default: return [
        shape(h, 'M8 31h84v42q-42 7-84 0Z', '#ba8167'),
        shape(h, 'M6 27h88v15q-44 6-88 0Z', '#e7ab81'),
        line(h, 'M17 50q32 6 66 0m-66 9q32 6 66 0m-66 9q32 6 66 0', '#d89b7b'),
        shape(h, 'M42 39h16v15q-8 4-16 0Z', '#ecc58c'),
        circle(h, 50, 48, 2.2, '#83584e'),
      ]
    }
  }
  return h.svg(decoration(h, '0 0 100 82'), furnishing())
}
