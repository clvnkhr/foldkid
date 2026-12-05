import { html, type Html } from 'foldkit/html'

const h = html()

const shape = (d: string, fill: string) => h.path([h.D(d), h.Fill(fill)], [])
const line = (d: string, stroke: string, width: number) => h.path([
  h.D(d), h.Fill('none'), h.Stroke(stroke), h.StrokeWidth(String(width)),
  h.StrokeLinecap('round'), h.StrokeLinejoin('round'),
], [])
const oval = (x: number, y: number, rx: number, ry: number, fill: string) => h.ellipse([
  h.Cx(String(x)), h.Cy(String(y)), h.Attribute('rx', String(rx)), h.Attribute('ry', String(ry)), h.Fill(fill),
], [])
const at = (x: number, y: number, scale: number, children: ReadonlyArray<Html>) => h.g([
  h.Attribute('transform', `translate(${x} ${y}) scale(${scale})`),
], children)

const cloud = (x: number, y: number, scale: number) => at(x, y, scale, [
  shape('M-55 11c-7-11 7-20 21-17 0-11 22-20 36-5 15-3 27 4 26 12 14-3 28 1 31 8 2 9-15 11-23 11h-72q-15 0-19-9Z', '#fff8df'),
  line('M-40 14q35 5 79 0', '#e9e9ce', 2),
])

const grasses = (x: number, y: number, scale: number, color: string) => at(x, y, scale, [
  shape('M-29 0q12-26 22-30l2 22Q-2-44 8-50L5-15q11-18 32-22Q19-19 15 0Z', color),
  line('M-17-5q4-14 9-18M8-4q8-17 18-24', '#fff6d443', 2),
])

const flowers = (x: number, y: number, scale: number) => at(x, y, scale, [
  line('M0 0q-10-16-10-43M0 0q7-18 13-28M0 0q-4-13-23-15', '#4e836a', 3.5),
  shape('M-9-22q-18 2-19-10 12-2 19 10Zm18 2q9-12 20-7-6 10-20 7Z', '#719c73'),
  oval(-10, -44, 10, 9, '#f4c470'), oval(13, -27, 8, 7, '#f8e8ae'), oval(-24, -16, 6, 6, '#eaa17f'),
  oval(-9, -45, 3, 3, '#9b644d'), oval(13, -28, 2.5, 2.5, '#b57d4d'),
])

const pebbleTones = [
  ['#c58d72', '#ebba95', '#f7d2a1'], ['#789d9a', '#b2c7ae', '#dbdfbb'], ['#858ca4', '#aeb5c8', '#d6d8df'],
] as const
type PebbleTone = 0 | 1 | 2

const pebble = (x: number, y: number, scale: number, tone: PebbleTone) => {
  const [dark, mid, light] = pebbleTones[tone]
  return at(x, y, scale, [
    shape('M-15 1q-1-9 8-13c8-4 21-1 24 7q6 12-13 13-15 1-19-7Z', dark),
    shape('M-13-1q-1-6 7-10c8-3 18-1 21 5q3 7-10 8-15 1-18-3Z', mid),
    line('M-6-8q6-3 13 0', light, 1.8),
  ])
}

const skyColors = ['#c2e2d4', '#d5ead7', '#e8ecd0', '#d8ead4', '#f3e6b8'] as const

const landscape = (page: number) => h.g([], [
  shape('M0 0h640v400H0Z', skyColors[page] ?? skyColors[0]),
  oval(page === 0 ? 493 : 523, 91, 62, 62, '#fff5cc65'),
  oval(page === 0 ? 493 : 523, 91, 37, 37, '#f8cc7d'),
  line(page === 0 ? 'M474 77q7-13 22-14' : 'M504 77q7-13 22-14', '#fff2bb', 3),
  cloud(105 + 9 * page, 74, .76), cloud(363 + 7 * page, 47, .52), cloud(575, 144, .45),
  shape('M0 207q44-89 139-90 54-2 117 66 88-58 156-26 73 42 110 30 69-24 118-69v202H0Z', '#a7c8a8'),
  shape('M0 239q116-81 209-37 57-23 101-12 48 15 93 46 76-69 131-68 58-1 106 42v131H0Z', '#79ad94'),
  shape('M0 268q79-54 184-34 64 15 131-4 118-31 325 33v137H0Z', '#8fba93'),
  shape('M0 305q131-70 279-30 125 34 222 3 65-23 139-7v129H0Z', '#afd09e'),
  shape('M0 350c151-63 243-78 378-54 122 24 189 30 262 11v93H0Z', '#dfbd8f'),
  shape('M0 362c156-58 236-72 377-47 106 19 180 24 263 5v80H0Z', '#efd6a9'),
  line('M12 366q82-34 176-46m255 19q93 10 162-4', '#f8e3b9', 3),
  line('M32 246q21-8 40-13m151 19q34 5 58-1m232-27 56 10', '#c7ddaa', 3),
  grasses(53, 321, .92, '#69966d'), grasses(595, 309, 1, '#7fa878'),
  grasses(610, 390, 1.6, '#7da478'), grasses(425, 283, .39, '#7fab83'),
  flowers(56, 418, 2), flowers(610, 287, .95),
  ...[[120, 369], [162, 350], [481, 372], [501, 359], [547, 348]].map(([x, y]) => oval(x!, y!, 3, 1.9, '#c99d765f')),
])

type Wing = 'tucked' | 'spread' | 'lifted'
type Beak = 'closed' | 'open' | 'pebble'
type CrowPose = {
  readonly wing: Wing
  readonly tilt?: number
  readonly beak?: Beak
  readonly closedEye?: boolean
  readonly flying?: boolean
}

const wingArt = {
  tucked: () => [
    shape('M5-69q0 23-30 33-28 11-49-5 17-4 17-21 2-26 30-26Q-7-90 5-69Z', '#52657e'),
    line('M-53-66q9-14 25-14m-27 35q11 1 19-5m-14 11q8 1 13-4', '#8394a4', 2.5),
    line('M-69-42q25 6 45-16', '#394d67', 3),
  ],
  spread: () => [
    shape('M3-67c-45 6-111-21-129-70-2-7 4-9 12-6-19-26-18-53-8-47 7 6 10 14 31 26-19-22-19-45-10-42 9 6 18 25 38 37C-34-145-21-110 3-85Z', '#475e79'),
    shape('M-7-74q-29-7-50-26c-17-16-25-36-47-45 35 8 45 36 76 46Z', '#788fa3'),
    line('M-104-161q30 18 46 48m-37-31q27 16 41 35m-43-12q12 7 22 17', '#92a6b6', 2.4),
  ],
  lifted: () => [
    shape('M-1-64q-11 20-33 17c-31-2-55-36-59-70-1-7 4-9 10-2l19 20q-17-27-12-35c6-7 18 25 38 36q28 10 37 34Z', '#4d637c'),
    line('M-75-106q12 17 35 23m-20-4q13 17 31 18', '#8b9eaf', 2.5),
  ],
} satisfies Record<Wing, () => ReadonlyArray<Html>>

const crow = (x: number, y: number, scale: number, pose: CrowPose) => at(x, y, scale, [
  ...(pose.flying ? [
    shape('M-18-73c-1-21 14-41 59-62 19-8 34-21 44-31 7-6 8 3 5 13-5 28-23 55-52 66Z', '#708398'),
    line('M37-108q26-18 37-35m-27 38q16-8 24-20', '#9cabb5', 2.1),
  ] : []),
  line(pose.flying ? 'M-30-29l-18 15-11-2m12 2-6 6M-8-25l-11 15-11 2m11-2-4 6'
    : 'M-34-34l-2 31-14 2m14-2h10m-11 0-3 5M-3-34L2-3l-13 2M2-3h13M2-3l4 5', '#7a625b', 5),
  shape('M-59-55q-34 4-67 24c-4 3 3 9 15 8l-12 9c-5 7 8 7 25 2l-7 7c-3 7 13 3 25-4 21-11 32-29 42-41Z', '#36495e'),
  line('M-117-21q22-13 43-20m-30 27 24-13', '#607991', 2.5),
  shape('M-69-57c5-23 33-36 54-36 14 0 28 2 37 11 15 16 12 41-9 50-29 14-79 1-82-25Z', '#30445d'),
  shape('M-48-38q34 15 56-1 15-12 17-21C24-19-19-21-48-38Z', '#405871'),
  ...wingArt[pose.wing](),
  h.g([h.Attribute('transform', `rotate(${pose.tilt ?? 0} 8 -80)`)], [
    shape('M1-74c-17-12-20-29-12-42 5-9 13-14 23-15-14-5-8-13 8-6-3-11 5-10 14 5 21 2 33 14 33 34C66-72 24-59 1-74Z', '#30445d'),
    shape('M-7-111q8-22 37-19 22 2 28 16-21-15-51-2Z', '#576f87'),
    shape('M53-112q14-7 44 5l-6 3q-19 9-39 4Z', '#d69c60'),
    shape(pose.beak === 'open' || pose.beak === 'pebble' ? 'M53-98q23-1 38 4-11 13-36 5Z' : 'M52-103q23-1 44-5-10 14-37 13Z', '#b57751'),
    line('M60-108q11-3 23-1', '#f4c38d', 2.5),
    ...(pose.beak === 'pebble' ? [pebble(91, -98, .42, 0)] : []),
    oval(35, -95, 8, 4.5, '#b27a773c'),
    ...(pose.closedEye ? [line('M34-107q5 7 10 0', '#fff1d6', 2.6)] : [
      oval(37, -110, 10.8, 11.4, '#f8f1d5'), oval(40, -110, 5.6, 6.3, '#253548'), oval(42, -112, 2, 2, '#fff9e8'),
    ]),
    line('M29-124q7-4 12-2', '#8d9bab', 2),
  ]),
])

type Water = 'low' | 'rising' | 'full'

// The same glass outline allows children to compare the water levels across pages.
const waterShape = {
  low: 'M-52-49q53-9 107 0l-1 14C49-18 33-10 0-9q-44-2-51-25Z',
  rising: 'M-32-138q31-4 63 0v25c0 22 26 38 25 65C56-15 30-9 0-9q-56-2-56-39c-1-29 24-44 24-64Z',
  full: 'M-32-153q31-3 63 0v40c0 22 26 38 25 65C56-15 30-9 0-9q-56-2-56-39c-1-29 24-44 24-64Z',
} satisfies Record<Water, string>

const pitcher = (x: number, y: number, scale: number, water: Water) => at(x, y, scale, [
  oval(13, -1, 78, 12, '#8b715343'),
  line('M30-125q80-15 54 48-9 17-32 25', '#ae695a', 18),
  line('M35-128q65-10 49 38', '#ebae88', 7),
  shape('M-53-156q5-9 48-10 38-2 48 9l-5 12v30c0 25 29 42 28 68C65-17 47-2 2-2c-44 0-67-18-67-44-1-28 25-45 25-68v-23Z', '#427c7d'),
  shape('M-48-155q-2-4 43-6 43-1 43 7l-5 11v30c0 24 27 40 27 65C59-17 35-7 0-7q-59-1-59-41c0-28 25-43 25-66v-25Z', '#bbdbc1'),
  shape(waterShape[water], '#60b4b9'),
  ...(water === 'low' ? [oval(1, -49, 53, 6, '#a1e0d6'), line('M-32-48q18 6 42 2', '#e8f8e4', 2)] : [
    pebble(-28, -23, .88, 0), pebble(10, -19, 1, 2), pebble(29, -27, .95, 1),
    pebble(-9, -35, .88, 1), pebble(16, -40, .68, 0),
    shape('M-50-26q24 16 59 14 37-2 44-15-7 20-53 20-38-1-50-19Z', '#498e924d'),
    ...(water === 'rising' ? [oval(0, -138, 31, 4.5, '#bbebdc'), line('M-18-137q15 5 28 0m-34-36 3 13', '#d8fcf0', 2)] : []),
  ]),
  shape('M-58-54q-2 36 31 43-23-16-24-39-1-14 7-29-13 14-14 25Z', '#eff9d37d'),
  line('M-24-126v18m-13 24q-10 14-12 22m92-10q7 11 7 21', '#f4fbddaa', 3.5),
  shape('M-52-154q2-12 48-13 49 0 49 13 0 12-44 13-23 0-53-13Z', '#e5a178'),
  shape('M-43-154q7-7 41-8 37 0 38 8 0 8-36 8-28 0-43-8Z', water === 'full' ? '#6ac4c6' : '#3b686e'),
  line('M-45-157q16-7 43-7 25 0 38 4', '#ffe0a2', 2.4),
  line('M-28-146q36 8 64-3', '#b57361', 2.8),
  ...(water === 'full' ? [line('M-24-153q20 5 46-1m-28 5h13', '#e0f9ec', 2)] : []),
])

const ledge = (x: number, y: number, scale: number) => at(x, y, scale, [
  oval(2, 13, 110, 17, '#87694736'),
  shape('M-109 4q5-35 27-57 30-20 99-15 39 0 73 26 25 20 24 48-15 13-80 15h-72q-36-4-71-17Z', '#929f9f'),
  shape('M-103-4q19-26 60-34 71-12 111 7 21 10 33 24 2-21-36-44-55-27-118-11-41 9-50 58Z', '#b9c2ad'),
  line('M-92 0q20-10 41-10m14 1 15-2M66-17l22 13m-21 10 25-5', '#d9d6b7', 3),
])

const pages = [
  () => [
    pitcher(494, 326, .44, 'low'),
    line('M90 154q30 0 51-11m-84 26q17 0 35-6M139 207q15-1 31-10', '#eff5d7', 4),
    crow(299, 253, 1.08, { wing: 'spread', flying: true, beak: 'open' }),
    flowers(536, 395, 1.4), grasses(133, 383, .83, '#9eb282'),
  ],
  () => [
    oval(214, 352, 101, 14, '#9e7d5c33'),
    crow(207, 347, 1.42, { wing: 'tucked', tilt: 31 }),
    pitcher(425, 362, 1.44, 'low'),
    grasses(522, 362, 1.06, '#82a178'), flowers(553, 381, 1.18),
  ],
  () => [
    pitcher(529, 284, .61, 'low'),
    oval(236, 351, 93, 13, '#9e7d5c33'),
    pebble(361, 318, .98, 1), pebble(417, 343, 1.36, 1), pebble(378, 351, 1.15, 0),
    pebble(283, 368, 1.28, 2), pebble(465, 377, 1.18, 2), pebble(364, 381, .94, 1),
    crow(220, 350, 1.5, { wing: 'lifted', tilt: 49, beak: 'pebble' }),
    grasses(98, 370, .74, '#91a981'),
  ],
  () => [
    ledge(194, 342, 1.1),
    pitcher(383, 355, 1.32, 'rising'),
    crow(253, 276, 1.36, { wing: 'lifted', beak: 'open' }),
    pebble(384, 132, .64, 0),
    line('M366 129l-3 9m36-7 4 7m-18-24v5m-21 20-8 3m46-1 8 4', '#f9f5d8', 3.2),
    shape('M369 146q-19-13-23-6-2 5 23 6Zm29-1q18-13 19-7 1 7-19 7Z', '#68abb4'),
    pebble(412, 377, .93, 2), pebble(459, 371, 1.04, 1),
  ],
  () => [
    ledge(181, 324, 1.13),
    pitcher(394, 358, 1.29, 'full'),
    crow(238, 256, 1.5, { wing: 'tucked', tilt: 25, closedEye: true }),
    line('M388 167q8 3 15 0m-10-5 11-1', '#e6f8df', 2.4),
    flowers(471, 371, 1.36), flowers(552, 361, 1.12),
    pebble(396, 381, .78, 1), pebble(442, 380, .91, 0),
  ],
] as const

export const crowPitcherArt = (page: number): Html => h.g([], [landscape(page), ...(pages[page] ?? pages[0])()])
