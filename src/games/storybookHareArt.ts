import { html, type Html } from 'foldkit/html'

const h = html()
const path = (d: string, fill: string) => h.path([h.D(d), h.Fill(fill)], [])
const line = (d: string, stroke: string, width: number) => h.path([
  h.D(d), h.Stroke(stroke), h.StrokeWidth(String(width)), h.StrokeLinecap('round'), h.Fill('none'),
], [])
const circle = (x: number, y: number, radius: number, fill: string) =>
  h.circle([h.Cx(String(x)), h.Cy(String(y)), h.R(String(radius)), h.Fill(fill)], [])
const oval = (x: number, y: number, rx: number, ry: number, fill: string) => h.ellipse([
  h.Cx(String(x)), h.Cy(String(y)), h.Attribute('rx', String(rx)), h.Attribute('ry', String(ry)), h.Fill(fill),
], [])
const at = (transform: string, children: ReadonlyArray<Html>) => h.g([h.Attribute('transform', transform)], children)

const rabbitShade = '#937697'
const rabbitFur = '#b99cc4'
const rabbitLight = '#e1c9df'
const rabbitCream = '#fff0de'
const turtleShade = '#5d8469'
const turtleSkin = '#94b68a'
const turtleLight = '#bbca91'
const ink = '#4d3c4b'

const hareHead = (sleeping: boolean) => [
  path('M92 53C78 34 70 9 71-14c0-15 11-21 20-9 13 17 17 45 18 65l11 3Z', rabbitShade),
  path('M110 43c0-27 8-60 23-71 12-8 20 2 15 18-7 24-15 41-24 61Z', rabbitFur),
  path('M118 42c4-24 9-47 20-58 5-3 5 1 4 8-6 21-13 40-20 52Z', '#d68eac'),
  path('M88 49c10-10 33-12 44-3 7 6 8 13 13 18 6 8 19 9 20 20 1 13-14 22-29 22-15 1-36-4-45-15-10-12-13-29-3-42Z', rabbitFur),
  path('M88 73c10 10 28 10 42 7 10-2 18-10 26-7 7 3 10 10 8 16-5 15-28 18-47 14-14-3-24-9-29-18Z', rabbitCream),
  oval(125, 77, 10, 5.5, '#de9aaf'),
  path('M158 75q7-2 9 3 0 5-6 6-4-2-5-5Z', ink),
  line('M161 83q-1 13-14 10', ink, 2.6),
  ...(sleeping ? [line('M130 66q6 5 11-1', ink, 2.9)] : [oval(136, 64, 4.3, 6.7, ink), circle(137, 62, 1.3, '#fffaf2')]),
  line('M95 52q8-6 15-5m-9 19 3-2', rabbitLight, 2.4),
  line('M126 87l-12 3m14 1-10 5', '#af859d', 1.4),
]

const hare = (pose: 'sit' | 'run' | 'sleep' | 'cheer') => {
  if (pose === 'sleep') return [
    oval(104, 169, 83, 13, '#73977355'),
    path('M22 149c-17 3-28-10-22-25 4-10 21-11 30-1Z', rabbitCream),
    path('M18 135c6-32 37-48 71-44 33 4 65 24 68 46 4 24-30 31-71 31-43 0-75-9-68-33Z', rabbitFur),
    path('M26 134c13 17 55 23 82 18l43-6c-8 20-37 24-67 23-36 0-62-7-58-35Z', rabbitShade),
    path('M55 158q-12-27 15-41c19-10 31-6 34 8-4 9-10 12-15 22l17 3q12 8-1 15H68Z', rabbitLight),
    line('M65 106q14-4 29 1m-49 11-5 4', '#ead5e8', 2.8),
    at('translate(44 51) rotate(36 112 69) scale(.88)', hareHead(true)),
  ]
  const moving = pose === 'run'
  return [
    ...(moving ? [] : [oval(80, 171, 71, 13, '#77947560')]),
    at(moving ? 'rotate(-15 90 103)' : '', [
      path('M33 131c-17 10-34 1-31-12 2-12 17-15 28-9Z', rabbitCream),
      ...(moving ? [
        path('M63 141q-16 26-49 25-12-2-3-13l32-25Z', rabbitShade),
        path('M81 151q18 6 39 19c13 8 27-2 16-10l-41-28Z', rabbitLight),
      ] : [path('M104 147q13 3 24 16c7 12-15 14-31 9l-15-12Z', rabbitShade)]),
      path('M35 103c17-18 49-24 66-19 23 7 28 27 22 49-5 22-19 39-52 38-28 0-52-20-49-41 1-12 6-20 13-27Z', rabbitFur),
      path('M92 100c17 4 29 13 29 27 0 18-11 30-27 33-10-7-17-25-14-39 2-9 7-16 12-21Z', rabbitCream),
      path(moving ? 'M55 128c-16-8-31 4-36 14l-13 20c-4 9 5 14 13 9 20-14 26-6 39-20 6-6 4-19-3-23Z'
        : 'M56 128c-12-7-30 0-35 15-5 14-1 29 13 31h54c15 0 20-14 8-18-9-3-22-4-28-7-3-9-5-17-12-21Z', rabbitLight),
      line('M44 112q14-9 28-7m-7 56 7 4m2-6 8 5', '#ae8cb1', 2.5),
      ...hareHead(false),
      path(pose === 'cheer' ? 'M98 116c9-11 16-20 20-29 3-6 10-4 10 2l-4 11c7-3 12 3 6 9l-22 21c-7 4-15-6-10-14Z'
        : moving ? 'M101 111c6-8 12-4 19 0 8 3 12 7 22 5 12-2 16 8 8 15-10 7-29 2-43-5-9-3-11-10-6-15Z'
        : 'M103 111c11 1 10 11 17 19 3 4 14 5 12 13-2 11-17 6-23 1-12-9-19-33-6-33Z', rabbitShade),
    ]),
  ]
}

const tortoise = (walking: boolean, delight = false) => [
  oval(104, 139, 103, 12, '#73977350'),
  path('M34 111q-14 3-30-10-6-3-4 6 5 15 27 17l14-6Z', turtleSkin),
  path('M72 102q-13 28-1 36c7 3 25 2 27-5l-3-24Zm68-6q-21 24-12 36c7 6 25 3 31-3l3-20Z', turtleShade),
  path('M137 101q8-21 24-31c7-15 18-25 34-22 15 2 22 13 21 23-1 15-16 23-34 26-9 2-9 18-24 23Z', turtleSkin),
  path('M165 90c6 0 9 2 19 0 12-3 23-6 30-15-4 12-15 19-31 22-9 4-9 18-23 22l-15-13Z', turtleLight),
  path('M37 104c-4-38 20-70 65-72 35-3 55 19 63 51l4 20c-39 23-90 24-132 1Z', '#648c70'),
  path('M42 100c-2-33 23-62 60-63 33-1 53 18 60 58-34 22-86 26-120 5Z', '#81a877'),
  path('M93 49l27 1 20 22-10 23-33 6-22-19Zm-42 19 28-15-13 29-20 10Zm85-17 21 21-15-1Z', '#a5be80'),
  line('M43 97l23-15m4-27 5 27 22 19m23-51-1-12m21 34 16 2m-26 21 11 13M59 68q6-12 22-18', '#577d65', 2.8),
  line('M85 58q12-9 24-6m-9 8 8-2', '#d3d79b', 2.7),
  path('M36 99q55 23 130-4l4 11c-40 27-96 28-135 5-7-4-6-11 1-12Z', '#516f57'),
  line('M39 106q55 23 124-4', '#afbd84', 4.3),
  path(walking ? 'M63 117q-5 8-14 12c-13 7-7 17 6 16 14-2 27-10 34-22Zm83-4q16 2 25 15c5 8-4 13-16 11-16-4-24-9-26-18Z'
    : 'M59 116q-10 15-4 23c5 7 27 4 29-1l2-15Zm85-1q17 6 19 21c1 7-20 11-28 5-7-5-4-15-5-21Z', turtleSkin),
  line('M51 135l4 3m3-5 4 3m84-6 4 3', turtleShade, 2),
  oval(195, 76, 9, 4, '#e4ac94'),
  ...(delight ? [line('M196 63q5-6 9 0', ink, 3.8)] : [oval(201, 63, 4.2, 5.7, ink), circle(202, 61, 1.2, '#fff9dd')]),
  line('M207 77q-1 8-9 7', ink, 2.5),
  line('M178 62q5-8 13-9', '#d5dfac', 2.5),
]

const flowerColors = ['#fff1bb', '#d0a1be', '#f5b299', '#fff6dd'] as const
const sprig = (x: number, y: number, scale: number, color: string) => at(
  `translate(${x} ${y}) scale(${scale})`,
  [
    line('M1 0q-5-10-2-23m3 18q6-10 13-10', '#62886d', 2.5),
    path('M1-5q-13-1-10-13 8 3 10 13ZM3-3q3-9 12-10-5 10-12 10Z', '#799e6e'),
    path('M-2-20c-11 4-15-7-6-8-3-8 6-10 8-3 7-6 13 2 6 7 7 7-4 11-8 4Z', color),
    circle(-1, -26, 2.8, '#c88258'),
  ],
)
const flowers = (points: ReadonlyArray<readonly [number, number, number]>) =>
  points.map(([x, y, scale], index) => sprig(x, y, scale, flowerColors[index % flowerColors.length]!))

const cloud = (x: number, y: number, scale: number) => at(`translate(${x} ${y}) scale(${scale})`, [
  path('M0 23Q-2 9 16 11 20 0 34 1q10 0 17 11 16-6 24 3 12 13-11 15H15Q1 29 0 23Z', '#fff5e6'),
])
const meadow = (evening = false) => [
  path('M0 0h640v400H0Z', evening ? '#eee1d8' : '#dfe9d6'),
  circle(evening ? 454 : 503, 76, 45, evening ? '#f4d9a1' : '#f9f0c7'),
  circle(evening ? 454 : 503, 76, 33, evening ? '#ffdf9e' : '#fff5d1'),
  cloud(231, 45, 1.3), cloud(46, 73, .68), cloud(545, 113, .72),
  path('M0 191q93-118 228-29 110 70 202-13 130-85 210-10v261H0Z', '#b5c6a1'),
  path('M0 194q93-44 219 22 84 36 218-33 118-61 203 4v213H0Z', '#9bb693'),
  path('M0 257q128-74 322-22 136 31 318-18v183H0Z', '#c1d3a1'),
  line('M12 221q48-21 100-17m445-29q44-16 73-10m-263 66q30 2 70-8', '#dce6bc', 2.5),
  path('M0 369q94-16 206 0 161 20 278-8 107-32 156-2v41H0Z', '#afc692'),
]

const racePath = (d: string) => [
  path(d, '#e7cca0'),
  line('M54 344l12-4m58-18 18-3m89 17 19 3m61 10 12-2m51-23 11-2m152-22 15-4m44-26 12-5', '#f9e7b8', 3),
]
const tree = (transform: string) => at(transform, [
  path('M55 235q29-52 24-110l-17-40 16-10 18 33 31-46 18 11-34 64q-2 54 17 101-36 8-73-3Z', '#a37768'),
  path('M78 230q19-52 13-100l4-7q9 66-7 110Z', '#c09173'),
  line('M113 175q-2 24 7 51m-41-67-5 25', '#765e61', 2.9),
  path('M19 130c-40-9-37-49-7-64C1 39 19 13 54 16 72-8 110-8 131 8c31-14 68 2 71 26 33 4 49 35 26 61 3 23-18 35-42 32-22 26-59 23-83 7-33 15-67 5-84-4Z', '#648d73'),
  path('M18 95C-2 75 18 50 40 51 40 22 73 9 94 23c20-19 57-16 69 8 31-7 59 15 54 40-4 23-24 25-44 25-19 23-57 24-71 9-27 11-63 9-84-10Z', '#85a883'),
  path('M26 69q36-28 68-12 33-21 76-3-34-5-69 14-33-11-75 1Z', '#aac194'),
  line('M48 87q11-9 25-8m27 11 9-2m44-19 15 4m-33 32 13 1', '#c5d5a4', 3),
])
const pennant = (transform: string) => at(transform, [
  line('M0 2q57 37 117 22', '#806450', 2.5),
  path('M10 9l31 13-25 27Zm37 14 28 5-16 30Zm34 5 25-3-8 27Z', '#cc8a95'),
  path('M47 23l28 5-16 30Z', '#f4cb79'),
  path('M81 28l25-3-8 27Z', '#a18cb8'),
])
const ribbon = [
  path('M0 14l68 14-6 8 5 8-67-13Z', '#fff2d5'),
  path('M0 14l14 3v8L0 22Zm14 11 14 3v9l-14-3Zm14-5 14 3v8l-14-3Zm14 11 14 3v8l-14-3Zm14-5 12 2-6 8-6-2Z', '#9e7592'),
]

const invitation = () => [
  ...meadow(),
  ...racePath('M0 308q117-38 297-35 173 3 343-60v36q-178 109-353 94Q104 327 0 382Z'),
  tree('translate(-82 58) scale(.88)'),
  line('M269 248v-77m99 52v-78', '#98765d', 5),
  pennant('translate(268 167) rotate(-22) scale(.87)'),
  at('translate(114 129) scale(1.1)', hare('sit')),
  at('translate(560 178) scale(-1.04 1.04)', tortoise(false)),
  ...flowers([[36, 366, 1.05], [53, 382, .96], [280, 369, 1.16], [591, 351, 1.38], [623, 369, .94]]),
]

const racing = () => [
  ...meadow(),
  ...racePath('M0 302q160 27 334 3 151-21 306-73v53q-154 54-303 76Q149 385 0 359Z'),
  line('M259 198q45-19 80-15m-56 31q21-8 37-10m-9 43 23-8', '#fdf2d3', 4.4),
  oval(459, 307, 91, 13, '#aa8d7650'),
  at('translate(358 122) scale(1.25)', hare('run')),
  at('translate(60 171) scale(1.02)', tortoise(true)),
  ...flowers([[27, 272, .88], [612, 306, 1.12], [303, 392, .9], [403, 390, 1.08], [569, 382, .82]]),
]

const nap = () => [
  ...meadow(),
  ...racePath('M0 317q205 4 379-21 143-20 261-69v53q-108 55-284 73Q160 372 0 363Z'),
  oval(168, 313, 168, 30, '#71987847'),
  tree('translate(12 10) scale(1.33)'),
  at('translate(63 137) scale(1.12)', hare('sleep')),
  at('translate(356 165) scale(1.05)', tortoise(true)),
  ...flowers([[44, 336, .92], [279, 315, .93], [330, 373, 1.23], [521, 373, 1.1], [598, 352, 1.36]]),
]

const finish = () => [
  ...meadow(),
  ...racePath('M0 269q211 3 344 12 158 8 296-12v99q-173-11-297-24Q133 347 0 330Z'),
  line('M238 298l6-134m330 148-23-151', '#957359', 10),
  circle(244, 164, 8, '#f5c986'), circle(551, 161, 8, '#f5c986'),
  pennant('translate(244 166) scale(2.63 1.15) rotate(-9)'),
  at('translate(247 263) rotate(6) scale(1.18)', ribbon),
  at('translate(568 262) rotate(180) scale(.92)', ribbon),
  at('translate(293 129) scale(1.46)', tortoise(true, true)),
  path('M343 124l8-18 7 3-7 19Zm42-20 16 5-2 6-17-4Zm85 1 10-13 7 8-11 12Zm30 52 13-7 4 8-16 7Z', '#b67c9b'),
  path('M312 152l-11-7 4-8 12 9Zm113-58 5-14 9 3-5 14Zm58 37 7-6 7 11-8 4Z', '#db9b57'),
  ...flowers([[51, 371, 1.3], [112, 372, .9], [614, 335, .97], [602, 385, 1.36]]),
]

const picnic = () => [
  ...meadow(true),
  tree('translate(678 31) scale(-.87 .87)'),
  tree('translate(-125 74) scale(.91)'),
  oval(325, 342, 208, 39, '#90a87575'),
  path('M176 295q145-12 298-1l83 67q-186 31-429-1Z', '#c389a6'),
  path('M203 294h14l-52 70-18-2Zm44-2h14l-28 80-17-1Zm50-1h16l-2 85-18-1Zm56 0 15 1 25 84-17 1Zm51 0 16 1 50 78-17 2Zm51 3 14 1 70 68-15 2Z', '#edbaca'),
  path('M159 326q186-11 359 4l12 11q-193-14-380-3Zm-20 22q181 12 404 3l12 10q-230 13-425-1Z', '#f7d9da88'),
  at('translate(114 123) scale(1.17)', hare('cheer')),
  at('translate(557 170) scale(-1.09 1.09)', tortoise(false, true)),
  oval(326, 347, 63, 16, '#9c678e55'),
  oval(326, 339, 59, 16, '#f3debe'),
  oval(326, 337, 50, 12, '#ffebce'),
  path('M291 324c18-10 46 1 62 8-9 7-35 5-61 5-8-1-8-9-1-13Z', '#e38c52'),
  line('M304 324l-2 7m13-7-1 6m15-3-2 5', '#a95f52', 2),
  path('M295 329q-15 0-17-13 9 2 15 9-4-13 4-18 3 8-1 20Z', '#608c72'),
  circle(342, 336, 8, '#aa6995'), circle(354, 333, 7, '#ba7a9d'), circle(358, 341, 6, '#90648a'),
  line('M343 329q5-8 12-8', '#618666', 2.6),
  ...flowers([[49, 347, .98], [75, 360, 1.2], [584, 323, 1.15], [563, 369, .88], [97, 393, .9]]),
]

const scenes = [invitation, racing, nap, finish, picnic]
export const hareTortoiseArt = (page: number): Html => h.g([], (scenes[page] ?? invitation)())
