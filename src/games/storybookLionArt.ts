import { html, type Html } from 'foldkit/html'

const h = html<never>()
const ink = '#49322e'
const gold = '#eab260'
const darkGold = '#c57a46'

const path = (d: string, fill: string) => h.path([h.D(d), h.Fill(fill)], [])
const line = (d: string, stroke: string, width: number) => h.path([
  h.D(d), h.Fill('none'), h.Stroke(stroke), h.StrokeWidth(String(width)),
  h.StrokeLinecap('round'), h.Attribute('stroke-linejoin', 'round'),
], [])
const circle = (x: number, y: number, r: number, fill: string) =>
  h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R(String(r)), h.Fill(fill)], [])
const ellipse = (x: number, y: number, rx: number, ry: number, fill: string) => h.ellipse([
  h.Cx(String(x)), h.Cy(String(y)), h.Attribute('rx', String(rx)), h.Attribute('ry', String(ry)), h.Fill(fill),
], [])
const group = (x: number, y: number, scale: number, children: ReadonlyArray<Html>, mirror = false) =>
  h.g([h.Attribute('transform', `translate(${x} ${y}) scale(${mirror ? -scale : scale} ${scale})`)], children)

const acacia = (x: number, y: number, scale: number, foliage: string) => group(x, y, scale, [
  path('M103 174q-12-33-9-83L58 65l32 9 10 10 12-48 4 5-10 48 46-34 5 5-48 42q-1 43 11 72Z', '#9a7358'),
  path('M21 78c-27 0-24-25-4-30 3-15 20-22 35-20C62 8 93 5 112 16c20-11 50-2 55 16 20-9 43 4 40 17 25 5 24 29 0 29Z', foliage),
  line('M26 59q9-8 20-8m15-13q12-9 28-8m32 1q14 2 23 10m23 12q16-6 28 4', '#babc82', 3),
])

const tuft = (x: number, y: number, scale: number, fill: string) => group(x, y, scale, [
  path('M19 30C13 18 9 15 0 12c3 10 7 16 14 18ZM25 30C20 18 21 9 26 0c2 9 3 18 3 30ZM31 30c5-11 13-16 22-17-3 9-9 15-17 17Z', fill),
])

const flowers = (x: number, y: number, scale: number) => group(x, y, scale, [
  line('M14 31V10m0 16q-4-7-10-7m22 12 6-12', '#637b54', 2),
  circle(14, 8, 7, '#ed9869'), circle(14, 8, 2.5, '#fff2ba'),
  circle(32, 17, 5.5, '#f4c673'), circle(32, 17, 2, '#fff2ba'),
])

const background = (twilight: boolean, treesOnRight: boolean) => h.g([], [
  path('M0 0h640v400H0Z', twilight ? '#f6ce99' : '#fbebcc'),
  circle(twilight ? 518 : 530, twilight ? 119 : 73, twilight ? 53 : 39, twilight ? '#f9e6ad' : '#fae0a3'),
  path('M0 72h99c9-8 22-7 29-1 7-16 31-17 40-3 12-4 24 4 26 12H0ZM412 115c3-9 17-14 26-8 6-9 27-10 35 1 10-4 24 1 29 7Z', twilight ? '#fae4be' : '#fff6e4'),
  path('M0 203q67-53 140-42c102 14 143 67 234 34 86-30 169-58 266-6v211H0Z', twilight ? '#cca484' : '#dbca9a'),
  path('M0 226c119-29 165 15 252 3 107-17 178-33 258-2 58 22 84 17 130 4v169H0Z', twilight ? '#9f9a70' : '#aeb183'),
  acacia(treesOnRight ? 439 : -35, treesOnRight ? 117 : 80, treesOnRight ? 0.86 : 1.05, twilight ? '#788769' : '#829267'),
  acacia(treesOnRight ? 64 : 523, 153, 0.48, '#a0a17a'),
  path('M0 264q112-23 215-5c97 14 177 22 274 0q76-19 151 4v137H0Z', twilight ? '#c9a36f' : '#dbbc83'),
  path('M0 339q102-25 224-2t209-1q108-26 207-6v70H0Z', twilight ? '#d5b586' : '#e7cb97'),
  line('M21 309h18m-11 7h27m104 62h23m248-66h17m-11 8h15m124 28h23m-62 21h11', twilight ? '#b3916f' : '#c6a676', 2),
  tuft(29, 246, 0.7, '#8c9367'), tuft(103, 278, 0.56, '#a0996a'),
  tuft(573, 257, 0.74, '#989773'), tuft(549, 340, 0.64, '#9b9a6d'),
  flowers(31, 359, 0.98), flowers(577, 359, 0.92),
])

type LionPose = 'sleeping' | 'reaching' | 'sitting' | 'walking'

const lion = (x: number, y: number, scale: number, pose: LionPose, mirror = false) => {
  const resting = pose === 'sleeping'
  const head = group(resting ? 207 : 203, resting ? 111 : 70, resting ? 0.93 : 1, [
    path('M-69-15c-8-13-1-29 12-36 0-17 19-29 34-26 7-15 31-20 46-8 19-8 39 4 41 21 18 3 29 21 23 38 13 12 11 32-2 42 6 17-7 33-23 35-6 16-22 24-38 17-11 15-33 16-44 4-18 6-38-2-41-20-17-5-27-23-18-39-8-9-7-21 0-29Z', '#a96240'),
    path('M-62-20q-3-16 13-23c0-16 15-26 29-22 8-15 28-15 40-5 17-10 33-2 36 17 16-1 24 17 18 29 14 11 13 25 1 34 5 13-5 29-20 29-3 15-19 24-34 15-10 14-26 14-39 3-15 5-31-2-32-16-17-5-24-18-16-32-11-9-8-22 4-29Z', '#c07a49'),
    line('M-44-41q-12 3-12 13m-5 49q2 9 11 12m30 13q-9 5-16 0m68 3q12-1 17-10m20-22q5-3 7-9', '#d7985c', 2.5),
    circle(-31, -45, 18, darkGold), circle(42, -41, 17, darkGold),
    circle(-32, -45, 11, '#f3a88b'), circle(43, -41, 10.5, '#f4ad8d'),
    path('M-47-1c0-29 22-43 53-41 33-1 53 17 53 43 1 26-24 45-54 45s-53-18-52-46Z', darkGold),
    path('M-45-4c0-28 21-40 50-41 31 0 51 16 51 40 1 25-22 42-50 42-29 0-52-17-51-41Z', gold),
    line('M-31-25q12-11 25-9m36 1q9 3 14 10', '#f5cb87', 2.4),
    ellipse(8, 12, 30, 21, '#f9dcab'),
    ellipse(-29, 7, 7.5, 4.8, '#df9a76'), ellipse(46, 8, 6.5, 4.5, '#df9a76'),
    ...(resting ? [line('M-23-7q6 6 12 0m38 0q6 6 12 0', ink, 3.2)] : [
      ellipse(-16, -8, 4.8, 6.8, ink), ellipse(35, -8, 4.8, 6.8, ink),
      circle(-14.5, -10, 1.35, '#fff4dc'), circle(36.5, -10, 1.35, '#fff4dc'),
    ]),
    path('M0 4q9-4 18 0c7 4-3 11-9 11S-6 8 0 4Z', '#69423a'),
    line('M4 5h5', '#a97662', 1.4),
    line('M9 14v4m0 0q-7 8-13 1m13-1q7 8 13 1', '#69423a', 2.4),
    circle(-11, 12, 1.15, '#a87667'), circle(-15, 17, 1.15, '#a87667'),
    circle(28, 12, 1.15, '#a87667'), circle(32, 17, 1.15, '#a87667'),
  ])
  return group(x, y, scale, [
    ellipse(144, 172, 153, 16, '#96715235'),
    line(resting ? 'M103 132C49 161 9 160 13 133c1-8 8-13 17-13' : 'M103 133C52 153 14 139 14 110c0-13 10-21 21-18', darkGold, 9),
    path(resting ? 'M23 120q5-14 25-8-6 17-21 16Z' : 'M28 92q5-15 26-10-3 16-22 17Z', '#a96240'),
    path(resting
      ? 'M65 126c4-36 50-58 91-46 48 15 78 22 85 45 24-2 38 13 35 24-4 21-120 24-174 17-27-3-42-14-37-40Z'
      : 'M61 126c5-33 23-50 68-48 55 2 94 12 116 29l-10 40-97 16-47-1c-22-2-36-16-30-36Z', darkGold),
    path(resting
      ? 'M72 124c8-33 47-49 88-37 47 14 69 19 76 42 20-2 32 8 32 19-9 13-127 18-168 11-20-2-33-10-28-35Z'
      : 'M67 121c6-27 26-41 61-38 54 3 92 10 113 27l-10 30-98 17-43-3c-18-1-28-14-23-33Z', gold),
    line(resting ? 'M132 97c-35-1-55 19-43 40 8 13 30 16 55 12' : 'M118 103c-31-1-46 22-36 37q13 14 40 8', darkGold, 2.8),
    line('M82 114q14-23 45-23', '#f5cb87', 3),
    ...(resting ? [] : [
      path(pose === 'walking' ? 'M89 132q24 2 26 23l-11 21q-2 4-7 4H78q-9-3-4-9l17-9Zm53-7q19 2 23 25l12 18q8 10-3 12h-17q-7-1-9-7l-19-37Z' : 'M104 127c22 0 41 16 43 32 15-1 23 6 20 13H93q-13-8-4-14h13Z', darkGold),
      path(pose === 'reaching'
        ? 'M202 111q23 2 30 23l31 2q21 3 16 13l-59 3-34-25Z'
        : 'M197 109q21 2 28 17l12 31q20-2 28 8 3 9-8 10h-41q-13-11-33-54Z', gold),
      line(pose === 'reaching' ? 'M271 144v5m-9-5v6' : 'M253 166v7m-10-7v7', darkGold, 2),
    ]),
    head,
    ...(resting ? [line('M251 148v6m9-6v5', darkGold, 2)] : []),
  ], mirror)
}

const mouse = (x: number, y: number, scale: number, mirror = false, chewing = false) => group(x, y, scale, [
  ellipse(30, 67, 39, 8, '#82685f36'),
  line('M21 53c-15 16-37 6-37-7 0-7 6-10 12-8', '#ad7b7c', 4.5),
  path('M6 49c1-13 14-24 31-25l24 18c10 8 6 23-7 24H26C14 66 6 60 6 49Z', '#827781'),
  path('M10 48c3-12 15-21 27-21l24 16c10 9 1 19-9 19H24c-10 0-16-4-14-14Z', '#aaa0a8'),
  path('M20 48c4-8 14-15 24-15l14 14c4 6-2 13-12 13h-8c-11 0-18-4-18-12Z', '#c5b8b8'),
  circle(61, 19, 12, '#857883'), circle(61, 19, 8.2, '#dda49f'),
  path('M33 28c1-15 15-24 29-17 7 4 9 13 14 16l15 7c7 6-1 15-12 17l-19 5C44 60 30 47 33 28Z', '#827781'),
  path('M36 27c2-14 15-22 26-15 8 5 9 13 13 16l14 7c6 5-5 13-14 15l-13 3c-14 4-28-8-26-26Z', '#b0a6ae'),
  circle(37, 17, 16.5, '#8c7f8b'), circle(38, 17, 13, '#b0a6ae'), circle(38, 18, 9.3, '#dda49f'),
  line('M31 16q1-4 5-6', '#f2c6b8', 1.65),
  ellipse(65, 29, 3.1, 4.4, ink), circle(66, 28, 1, '#fff3da'), ellipse(69, 39, 5.5, 3.1, '#ce9492'),
  circle(90, 36, 3.3, '#a96574'),
  line(chewing ? 'M77 43q5-5 10-1' : 'M75 43q5 4 10-1', ink, 1.6),
  line('M89 42l10 1m-11 2 9 4M28 64h10m15-1h9', '#9b746d', 1.3),
], mirror)

const net = () => h.g([], [
  line('M93 321q17-94 81-179 76-85 177-38 91 51 148 210', '#705440', 5.8),
  line('M94 318q18-91 80-176 76-85 177-38 91 51 148 210', '#edcf99', 3.3),
  line('M164 155q86-14 248 83l70 38M139 190q95-2 232 73l110 48M115 233q97-4 218 58l57 35M102 274q104 0 190 50M103 316q53-3 93 11M207 114q95 9 196 68m20 144c7-82-36-164-93-227m41 225c9-80-13-163-74-232m18 232c20-81 6-174-47-236m-14 237c22-88 13-173-17-235m-41 235c20-78 28-146 7-218m-55 215q8-101 28-180', '#8f6e55', 4),
  line('M164 154q86-14 248 83l70 38M139 189q95-2 232 73l110 48M115 232q97-4 218 58l57 35M102 273q104 0 190 50M103 315q53-3 93 11M207 113q95 9 196 68m20 144c7-82-36-164-93-227m41 225c9-80-13-163-74-232m18 232c20-81 6-174-47-236m-14 237c22-88 13-173-17-235m-41 235c20-78 28-146 7-218m-55 215q8-101 28-180', '#e8c696', 2.3),
  ...([[140, 191], [202, 198], [245, 212], [312, 237], [370, 263], [423, 286], [145, 276], [193, 286], [254, 309], [320, 285], [366, 310]] as const).map(([x, y]) => circle(x, y, 2.4, '#f5d3a2')),
])

const pages = [
  () => h.g([], [
    background(false, false),
    lion(92, 111, 1.4, 'sleeping'),
    mouse(300, 176, 0.75, true),
    line('M217 200q-6-5-13-4m11 14-17-2', '#bb8c62', 2.1),
    tuft(491, 347, 1.05, '#999965'),
  ]),
  () => h.g([], [
    background(false, true),
    lion(71, 94, 1.45, 'reaching'),
    mouse(567, 257, 0.88, true),
    flowers(507, 311, 0.48),
    line('M480 309q-16 5-33 4', '#c5a46f', 2),
  ]),
  () => h.g([], [
    background(false, false),
    lion(116, 105, 1.23, 'sitting'),
    net(),
    mouse(588, 260, 0.78, true),
    tuft(543, 329, 0.51, '#898d62'),
  ]),
  () => h.g([], [
    background(false, true),
    lion(371, 82, 1.11, 'sitting', true),
    line('M72 273q-12-41 20-66 52-29 147 37m-129-56q51 12 79 50t58 29m-170-1q78-19 111 17t63 22m-186 8q31-3 70 15c35 15 67 1 90-4', '#8f6e55', 6),
    line('M72 271q-12-41 20-66 52-29 147 37m-129-56q51 12 79 50t58 29m-170-1q78-19 111 17t63 22m-186 8q31-3 70 15c35 15 67 1 90-4', '#ebc992', 3.5),
    line('M235 323q18-8 30-24m16 4q22 37 46 44t55 1', '#916c51', 5),
    line('M235 322q18-8 30-24m16 4q22 37 46 44t55 1', '#edc992', 3),
    mouse(405, 243, 1.55, true, true),
    line('M268 293l3-6m3 18 4 4', '#f9e4b7', 2.1),
  ]),
  () => h.g([], [
    background(true, false),
    lion(101, 112, 1.34, 'walking'),
    mouse(477, 251, 0.95),
    flowers(506, 326, 0.75),
    tuft(79, 322, 0.74, '#939668'),
    line('M381 110q7-8 14-1 7-8 15-2m14 34q5-6 11-1 5-6 11-2', '#a98064', 2.5),
  ]),
] as const

export const lionMouseArt = (page: number) => (pages[page] ?? pages[0])()
