import type { Html } from 'foldkit/html'
import { circle, cloud, ellipse, flower, group, line, place, rect, shape } from './storybookScene'

const ink = '#604d4d'
const wood = '#a67b61'
const cream = '#fff0d1'
const shadow = '#65493630'

type Scene = () => Html
const illustrate = (scenes: readonly [Scene, ...Scene[]]) => (page: number): Html =>
  (scenes[page] ?? scenes[0])()

const eye = (x: number, y: number) => group([ellipse(x, y, 3, 4.4, ink), circle(x + 1, y - 1.6, 1.1, '#fff9e9')])

const oak = group([
  shape('M54 10q-3-42 31-53 18-46 68-33 29-34 70-12 32-18 63 3 43 2 46 41 16 19 4 46-13 35-56 33-33 31-86 11-49 23-91-6-38 5-49-20Z', '#82a181'),
  shape('M64 1q18-38 52-27 17-28 62-21 30-29 78-10-16-23-58-18-40-23-65 5-52-8-68 34-15 16-1 37Z', '#a5b894'),
  shape('M190-5q9 49-2 99-11 50-31 69 31 8 62 3-15-38-10-77 5-25 38-62l-11-10-31 32q1-58-3-60Z', '#a77965'),
  line('M185 151q19-38 20-79m-15-10-3-27m36-68q16-3 29 2m-126 16 12-6', '#c99f7e', 3),
  ...[[120, 0], [144, -26], [275, 6], [245, -14], [151, 26]].map(([x, y]) => ellipse(x!, y!, 12, 5, '#678a73')),
])

const meadow = (sky = '#e9e7cc', dusk = false) => group([
  rect(0, 0, 640, 400, sky),
  circle(494, 87, 44, dusk ? '#f5cd9b' : '#f6dd9f'),
  circle(494, 87, 32, '#f9e6b4'),
  cloud(143, 61, 1.15, '#fff5df'), cloud(400, 125, .64, '#fff5df'), cloud(589, 80, .62, '#fff5df'),
  shape('M0 218q141-133 304-46 181 107 336-5v233H0Z', '#acb996'),
  shape('M0 258q143-67 318-43 169 30 322-23v208H0Z', '#95aa87'),
  shape('M0 297q177-52 338-32 165 21 302-39v174H0Z', '#b9c69c'),
  shape('M0 373q127-33 281-21 144 15 359-35v83H0Z', '#a0b68a'),
  line('M28 297l14-2m30-7 24-5m235 26 24 3m103-65 32-6m59 90 22-5', '#d2d9ad', 3),
])

const windowFrame = (x: number, y: number, outside: string) => place(x, y, 1, group([
  rect(-4, -4, 135, 124, '#b58065', 10),
  rect(2, 2, 123, 112, '#f7e9cc', 6),
  rect(10, 10, 107, 97, outside, 5),
  shape('M10 69q41-29 72-12 20 12 35 3v47H10Z', '#8eaa83'),
  shape('M10 85q36-10 66 6t41-7v23H10Z', '#afc093'),
  circle(88, 34, 13, '#f4db9e'), cloud(36, 34, .24),
  line('M63 11v96M11 58h106', '#f7e9cc', 6), rect(-9, 108, 146, 12, '#bd8d6a', 4),
]))

const room = (wall: string, outside = '#d1ded4') => group([
  rect(0, 0, 640, 400, wall),
  rect(0, 0, 640, 300, '#fdf6de28'),
  windowFrame(461, 43, outside),
  shape('M0 279h640v121H0Z', '#cca887'),
  line('M0 286h640M0 347h640M0 378h640M152 346l-20 31m334-30 21 28', '#ae846d', 2.4),
  shape('M0 279h640v8H0Z', '#ab7f66'),
  line('M0 303h640m-431 75-13 22m339-22 10 22', '#dfbc9a', 2.2),
])

const tabletop = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(0, 114, 176, 22, shadow),
  shape('M-150 4h20l-12 112h-17Zm281 0h20l9 112h-17Z', '#8e6657'),
  rect(-168, 1, 337, 30, '#a77a61', 9), rect(-174, -12, 348, 25, '#d9ac80', 10),
  line('M-152-5q30 5 75-1m175 2 47-2M-154 22h302', '#b88966', 2.5),
]))

const loaf = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(0, 24, 66, 11, shadow),
  shape('M-60 8q-7-35 40-42 77-10 82 33 4 28-20 29l-76-1q-23-2-26-19Z', '#b5714c'),
  shape('M-58 5q-4-31 43-38 67-8 76 29-31 23-119 9Z', '#e3a361'),
  line('M-31-23q-1 6 8 13m13-18q2 9 12 17m12-18q3 10 15 14', '#f4d391', 4),
  line('M-48 16q46 9 91-3', '#d68e56', 3),
]))

const bowl = (x: number, y: number, scale: number, glaze: string, fill = '#e9bf89') => place(x, y, scale, group([
  ellipse(0, 19, 46, 7, shadow),
  shape('M-43-8h86q-3 28-25 33h-36Q-40 17-43-8Z', glaze),
  line('M-28 7q10 9 25 11m5 0h9', '#fff6e0', 2.6),
  ellipse(0, -8, 43, 11, '#f8e6c8'), ellipse(0, -7, 35, 7, fill),
]))

const steam = (x: number, y: number, scale = 1) => place(x, y, scale, line(
  'M-17-8q-9-13 0-25t1-22m18 44q-7-12 2-24t1-16m18 43q-6-9 1-17', '#fff4dcbd', 3.5,
))

const hen = (pose: 'look' | 'plant' | 'knead' | 'call' = 'look') => group([
  ellipse(-5, 96, 69, 12, shadow),
  line('M-12 58l-7 35m7-4-21 5m58-36 7 35m-1-4 13 5', '#b6844d', 5),
  shape('M-41 65q-32-11-51-54-4-10 5-15 17-7 42 21-16-32-4-41 14-9 36 28 18 1 25 16Z', '#ab604e'),
  line('M-75 6q17 3 30 28m-4-37q8 9 12 22', '#d78261', 3),
  shape('M-52 51q6-40 61-42Q49 0 62 35q2 46-53 54-46 5-61-38Z', '#bf6b53'),
  shape('M-45 48q8-35 64-37 30 0 41 27-13 31-53 34-35 6-52-24Z', '#d98662'),
  shape('M-33 39q23-25 51-7 17 13-2 34-17 9-36 2-19-10-13-29Z', '#ae5849'),
  line('M-26 38q15-12 31-7m-18 19 10-1m-7 12 9-3', '#e6976a', 3),
  group([
    shape('M11 14q2-26 8-37 4-20 24-24 28-5 38 15 9 26-19 43L51 35Z', '#e39269'),
    shape('M33-43q-11-16-2-24 10-8 16 7 3-20 12-17 8 1 8 18 8-12 16-7 5 9-11 25Z', '#aa5147'),
    shape('M76-25q17-2 28 11-16 7-28 2Z', '#e6a658'),
    shape('M80-10q8 1 8 10 0 8-7 5-8-3-7-9Z', '#b55947'),
    eye(62, -27), ellipse(60, -11, 9, 4, '#f2ae8f'),
    line('M77-14l15 1m-62-19q5-5 12-7', '#bd6b53', 2.7),
  ], pose === 'plant' ? 'rotate(26 30 16)' : ''),
  ...(pose === 'knead' ? [
    shape('M-7 40q40-14 78 12 11 12-2 19-44 6-69-14Z', '#c67452'),
    line('M35 47q15 2 24 7', '#e69c72', 3),
  ] : pose === 'call' ? [
    shape('M-9 39q38 1 63-19 11 0 10 9-8 30-62 32Z', '#c67452'),
    line('M33 35l15-8', '#e69c72', 3),
  ] : []),
])

const duck = group([
  ellipse(2, 70, 60, 12, shadow),
  line('M-10 51l-3 18-14 3m34-19 5 16 15 1', '#bb8753', 4),
  shape('M-50 44q-16-14-12-22 12 1 22 6 22-12 36-14l9-24q5-19 24-22 24-2 32 18 7 22-21 33-5 36-35 43-29 7-55-18Z', '#e3c375'),
  shape('M-28 29q25-20 48-1 5 22-24 24-18 1-24-23Z', '#cda55d'),
  line('M-14 27q8-4 17-3m-2 15 6-3', '#ead18e', 2.5),
  shape('M53-15q11-2 31 6-7 12-29 9Z', '#ce8d54'),
  eye(43, -17), ellipse(41, -2, 8, 4, '#f2a482'),
])

const puppy = group([
  ellipse(0, 61, 66, 11, shadow),
  line('M-42 40q-32-28-39-4', '#986351', 8),
  shape('M-39 32q14-22 53-15 45 7 47 26-5 21-27 18l-14-6-38 1q-21 15-31 4-7-10 10-28Z', '#b88263'),
  shape('M9 20Q4-7 22-18 41-27 62-14 73-6 69 10 66 32 38 35 13 31 9 20Z', '#c79472'),
  shape('M19-18Q4-15 8 13q4 10 14 4 11-14 10-30Zm35 0q16-8 24 8 4 19-8 25-10 1-16-33Z', '#9a6555'),
  ellipse(46, 14, 19, 12, '#eed1a6'), ellipse(44, 6, 7, 5, ink),
  eye(34, -3), eye(55, -3), line('M44 12q3 9 12 5m-25 1 6 2', ink, 2.3),
  line('M19 39q6 9 18 7', '#e2aa7e', 3),
])

const wheat = (x: number, y: number, scale: number) => place(x, y, scale, group([
  line('M0 0q-6-31 5-102', '#a8864f', 3),
  shape('M2-94q-15 0-13-22 10 0 15 17 2-23 12-25 8 17-12 30Zm-3 17q-17 1-17-18 14-2 17 16 6-22 17-20 2 18-17 22Zm-2 19q-16-1-16-17 11-2 17 14 4-19 17-20-2 19-18 23Z', '#dab766'),
  shape('M-3-15q-17-21-27-17 9 22 27 17Zm1-15q9-19 25-19-6 19-25 19Z', '#bd9e61'),
]))

const gardenSoil = group([
  shape('M5 312q91-50 249-53 229 2 378 43l-10 48q-110 35-332 41Q90 393 5 358Z', '#ac8063'),
  shape('M5 312q91-50 249-53 229 2 378 43-130 31-294 31Q136 331 5 342Z', '#bf916d'),
  line('M51 343q136 21 293-7m-202 31q80 12 246-7m21-51q88-18 160-13', '#d3a57e', 4),
  ...[[80, 296], [119, 322], [213, 370], [369, 327], [561, 336], [600, 326]].map(([x, y]) => ellipse(x!, y!, 9, 3, '#966952')),
])

const seeds = (x: number, y: number, size: number) => place(x, y, size, group([
  ellipse(-18, 0, 8, 4, '#e5bf79'), ellipse(0, -8, 8, 4.6, '#f4d98d'), ellipse(19, 2, 7.5, 4, '#d7af69'),
  ellipse(-5, 9, 8, 4, '#eed491'), line('M-20 0h5M-2-8h6m12 10h4M-6 9h4', '#aa784c', 1.6),
]))

const oven = (x: number, y: number, size: number) => place(x, y, size, group([
  shape('M-112 100v-135q0-78 110-86 109 6 111 84v137Z', '#b96f56'),
  shape('M-102 91V-35q0-68 101-78 104 7 101 79V91Z', '#ce8b6b'),
  shape('M-77 73V4q0-63 78-71 77 7 77 71v69Z', '#8f564d'),
  shape('M-65 62V5q1-53 66-60 68 4 68 60v57Z', '#533e42'),
  rect(-75, 57, 154, 14, '#e6a779', 5),
  line('M-94-57h38m113 0h34m-88-52v25m-94 63h23m147 0h19m-193 55h21m158 0h21m-195 50h193', '#e8ab83', 3),
  line('M-56 49q44-7 110 0', '#ebad6d', 4),
]))

const littleRedHen = illustrate([
  () => group([
    meadow('#f0e2ca'), place(-91, 103, 1.15, oak), gardenSoil,
    place(263, 185, 1.48, hen('plant')), seeds(423, 317, 1.15),
    place(523, 208, .68, duck, true), place(109, 251, .68, puppy),
    flower(576, 350, 1.55, '#e9af95'), flower(599, 371, 1, '#f9e0a6'),
  ]),
  () => group([
    meadow('#e7e6cc'), gardenSoil,
    ...[[56, 336, 1.06], [101, 303, 1.22], [162, 336, 1.39], [208, 302, .98], [254, 337, 1.23],
      [395, 330, 1.08], [442, 300, .95], [502, 342, 1.28], [563, 302, 1.17], [613, 331, 1.39]]
      .map(([x, y, scale]) => wheat(x!, y!, scale!)),
    place(302, 201, 1.24, hen()),
    shape('M264 336q1-20 45-20t43 20l-8 31h-71Z', '#a87050'),
    line('M270 332q7-62 37-63 30 0 39 63m-65 5 4 21m13-21 1 23m15-23-1 23m17-25-4 23', '#ddaa69', 4),
    wheat(291, 327, .63), wheat(315, 328, .6),
  ]),
  () => group([
    room('#e3cfb5'), place(198, 174, 1.46, hen('knead')), tabletop(337, 288, 1.35),
    shape('M248 276q23-32 77-31 52-6 84 26 11 15-1 23-114 12-162-4-6-6 2-14Z', '#b89073'),
    shape('M272 279q8-27 53-29 40 0 56 23 9 19-49 19-45 1-60-13Z', '#f4dcb0'),
    line('M290 273q24-18 49-13m-4 12q15-4 25-1', '#fff0cd', 4),
    bowl(498, 265, .96, '#829a88', '#fff1d3'), rect(472, 219, 55, 32, '#f5dfb6', 12),
    line('M505 242l30-16', '#b38466', 6), wheat(70, 287, .79), wheat(94, 286, .65),
  ]),
  () => group([
    room('#e9d4bd', '#ead7ad'), oven(166, 177, 1.15), steam(190, 125, .9),
    place(381, 195, 1.39, hen('call'), true), tabletop(271, 308, .86), loaf(272, 290, 1.12),
    place(511, 260, .77, duck, true), place(585, 323, .57, puppy, true),
    line('M265 172q-5 11 1 18m12-25q-4 10 2 17', '#fff0cf', 3.8),
  ]),
  () => group([
    room('#e9d7b4', '#f1e0b8'),
    place(190, 200, 1.22, duck), place(334, 172, 1.29, hen()), place(484, 222, 1.15, puppy, true),
    tabletop(320, 307, 1.48), loaf(315, 285, 1),
    bowl(151, 293, .78, '#789e88'), bowl(467, 295, .76, '#a78aa0'), bowl(393, 313, .58, '#cc8a72'),
    shape('M130 282q14-20 34-10 4 4 3 12Zm317 0q16-17 31-9 5 4 1 11Z', '#e3a363'),
    line('M154 247v-11m-18 15-8-10m320 1 6-9', '#fff3d0', 4),
  ]),
])

const turnip = (x: number, y: number, scale: number, loose = false) => place(x, y, scale, group([
  shape('M-10-23q-18-37-61-44 14-41 53-17 24 15 24 58-2-59 24-93 37 22 17 56 47-44 69-8-17 32-67 29L13-18Z', '#78986f'),
  shape('M-69-67q22-31 51-17 22 15 24 56-22-28-75-39Zm78 39q6-45 23-77 28 21 8 47Z', '#9fb681'),
  line('M8-19q-34-41-62-49m65 49q29-33 73-42m-71 35 17-57', '#567e65', 4),
  shape(loose ? 'M-69 4q20-35 70-35 70-1 80 46 10 40-30 65-24 13-34 28-8-17-38-25-72-19-48-79Z'
    : 'M-69 4q20-35 70-35 70-1 80 46 2 22-19 43-73 23-135-12-5-25 4-42Z', '#e7d2b6'),
  shape('M-68 8q10-33 66-39 63-3 82 34-30 48-73 32-47 10-75-27Z', '#b37895'),
  shape('M-57 5q15-28 62-29 53 0 65 26Q45 24 9 18q-44 10-66-13Z', '#cf9fae'),
  line('M-47 7q13-12 29-11M-24 47q-17 2-22-4m60 25 21-9', '#d8aaac', 4.5),
  ...(loose ? [line('M16 105q7 10-3 20m2-11 12-5', '#a77c66', 4)] : []),
]))

const person = (character: 'grandpa' | 'grandma' | 'child' | 'goldie', pose: 'stand' | 'pull' | 'wave' | 'sleep') => {
  const elder = character === 'grandpa' || character === 'grandma'
  const goldie = character === 'goldie'
  const hair = goldie ? '#e5b560' : elder ? '#ede0ce' : '#835d4d'
  const skin = character === 'grandpa' ? '#dfa987' : character === 'child' ? '#c58e70' : '#efbd96'
  const coat = character === 'grandpa' ? '#7d9c83' : character === 'grandma' ? '#9c7d98' : goldie ? '#849eb7' : '#d38d67'
  return group([
    ellipse(0, 107, 51, 9, shadow),
    line(pose === 'pull' ? 'M-16 74l-15 29m31-26 15 26' : 'M-16 75l-4 27m33-27 6 27', '#8b6a62', 11),
    shape(pose === 'pull' ? 'M-30 99q-20-2-21 10h34l3-9Zm44 0q-5 4-1 10h30q1-11-18-11Z'
      : 'M-25 98q-15 0-15 11h33v-9Zm41 0q-2 8 2 11h32q0-9-18-11Z', '#705652'),
    shape('M-39 78q5-48 12-61 16-19 38-13 20 5 30 27l8 47q-55 15-88 0Z', coat),
    shape('M-20 25q9 11 17 10 17-4 21-18l13 8-10 15q-24 18-50-3Z', '#f0ded0'),
    line('M-3 50l-1 27m11-7 14-3', '#f5dec385', 3.5),
    ...(goldie ? [
      shape('M-32-26q-15-27 13-51 29-18 51-3 24 13 19 41 14 20-1 48-13 18-33 12l-55 2q-20 4-20-16 0-25 26-33Z', '#c58e4d'),
      circle(-36, -4, 16, '#e6b562'), circle(36, -4, 18, '#e6b562'), circle(29, -23, 26, '#edc277'),
    ] : character === 'grandma' ? [circle(-28, -62, 25, '#d7bfaf')] : []),
    shape('M-35-35q1-33 34-38 34-9 48 18 8 39-17 60-22 15-47 1-20-10-18-41Z', skin),
    shape(goldie ? 'M-36-26q-11-28 11-43 22-16 43-9 28 8 31 34-22-4-36-19-12 37-49 37Z'
      : 'M-35-34q-7-48 31-46 39-8 49 27l-10 9q-5-17-18-18-22 24-52 28Z', hair),
    ...(character === 'grandpa' ? [
      shape('M-18-8q15 12 34 1 23-7 26-20 3 34-19 45-16 9-25-5Z', '#f1e4cf'),
      line('M11-11q7-5 15-1 5 2 9-1', '#fcf0d8', 5),
    ] : []),
    ...(pose === 'sleep' ? [line('M4-26q6 5 13-1m14 0q6 5 11-2', ink, 2.8)]
      : [eye(10, -29), eye(34, -30)]),
    ellipse(3, -16, 9, 4, '#e99083'), ellipse(37, -17, 7, 4, '#e99083'),
    line('M19-10q5 4 11-1', ink, 2.5),
    ...(character === 'grandma' ? [
      circle(9, -28, 11, '#f9ead650'), circle(34, -29, 10, '#f9ead650'),
      line('M-2-29a11 11 0 1 0 22 0 11 11 0 1 0-22 0m25 0a10 10 0 1 0 20 0 10 10 0 1 0-20 0m-3-1 4-1', '#a87462', 2.5),
    ] : []),
    ...(pose === 'pull' ? [
      line('M19 37q22 4 55-14', coat, 15), ellipse(76, 22, 10, 8, skin), line('M73 17l10-2m-10 12 9-3', '#fff0cf7a', 2),
    ] : pose === 'wave' ? [
      line('M19 38q29 3 38-29', coat, 14), ellipse(60, 4, 10, 12, skin), line('M57-3v-7m7 8 4-6', skin, 4),
    ] : [
      line('M24 34q14 9 28 23', coat, 14), ellipse(55, 57, 10, 8, skin),
    ]),
  ])
}

const soupPot = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(0, 36, 69, 9, shadow),
  line('M-48-3q-28-14-27 5 0 18 25 13m98-18q28-14 27 5 0 18-25 13', '#698776', 7),
  shape('M-55-12H55Q57 34 36 40h-72q-21-6-19-52Z', '#7b9b86'),
  ellipse(0, -10, 57, 14, '#f8e9c8'), ellipse(0, -8, 48, 8, '#dc9d69'),
  circle(-12, -8, 5, '#efd0a2'), circle(14, -7, 6, '#f1d6ae'), ellipse(32, -10, 7, 2.5, '#8ca16c'),
  line('M-34 19q5 14 19 15m19-2h15', '#aac4a7', 4),
  steam(-22, -10, 1.3), line('M26-7l37-41', '#a88363', 7),
]))

const enormousTurnip = illustrate([
  () => group([
    meadow('#eadecb'), place(-58, 109, .93, oak), gardenSoil,
    group([place(254, 225, 1.38, person('grandpa', 'pull'))], 'rotate(24 254 297)'),
    seeds(377, 316, 1), line('M381 267q-8 8-10 18m31-17-12 12', '#ede1b7', 3),
    rect(30, 289, 63, 48, '#819b8c', 14), line('M86 305q29-20 46 3m-56-17q-4-32-27-15l-12 15', '#819b8c', 8),
    flower(569, 352, 1.26, '#e4ab92'), flower(593, 371, .97, '#f5dc9c'),
  ]),
  () => group([
    meadow('#dfe4cf'), gardenSoil,
    turnip(454, 251, 1.32), shape('M351 320q100-25 201 6l-22 44H384Z', '#af8062'),
    line('M368 326q28-4 57-6m56 9q30-8 66 0', '#d3a37b', 4),
    group([place(305, 235, 1.12, person('grandpa', 'pull'))], 'rotate(-12 305 331)'),
    line('M213 225l-18 3m22-21-13-2', '#fff2ce', 4),
  ]),
  () => group([
    meadow('#e5e5ca'), gardenSoil,
    turnip(512, 251, 1.2), shape('M422 319q88-21 183 2l-8 39-167 16Z', '#af8062'),
    line('M448 320q36-5 71-5m21 5 34-2', '#d3a37b', 4),
    group([place(244, 236, 1.06, person('grandma', 'pull'))], 'rotate(-17 244 340)'),
    group([place(362, 230, 1.12, person('grandpa', 'pull'))], 'rotate(-13 362 340)'),
    line('M126 247l-20-5m36-15-19-9m288 48 10-2', '#fff2ce', 4),
  ]),
  () => group([
    meadow('#f1e3c5', true), gardenSoil,
    ellipse(524, 329, 59, 21, '#8e654f'), ellipse(520, 326, 45, 15, '#936852'),
    ...[[451, 290], [537, 298], [575, 318], [502, 287]].map(([x, y]) => ellipse(x!, y!, 9, 4, '#bf916d')),
    place(78, 279, .7, puppy),
    group([place(170, 254, .72, person('child', 'pull'))], 'rotate(-23 171 330)'),
    group([place(267, 221, .88, person('grandma', 'pull'))], 'rotate(-15 267 330)'),
    group([place(378, 222, .92, person('grandpa', 'pull'))], 'rotate(-16 376 324)'),
    group([turnip(501, 165, .96, true)], 'rotate(-40 501 165)'),
    line('M525 249l-6 21m28-17 2 15m-78-11-8 14', '#fff1cc', 4.5),
  ]),
  () => group([
    room('#e6cbc0', '#f1deb5'), place(151, 183, .96, person('grandma', 'stand')),
    place(274, 175, 1.07, person('grandpa', 'stand')), place(427, 218, .77, person('child', 'wave'), true),
    place(565, 330, .69, puppy, true), tabletop(317, 296, 1.29),
    soupPot(321, 275, 1.02), bowl(172, 286, .76, '#bf8b9d'), bowl(449, 286, .76, '#87a089'), bowl(395, 311, .62, '#9b8bad'),
  ]),
])

const cottage = (kind: 'straw' | 'sticks' | 'bricks', open = false) => {
  const wall = kind === 'straw' ? '#dbb278' : kind === 'sticks' ? '#b38469' : '#c7806d'
  const roof = kind === 'straw' ? '#e7bf74' : kind === 'sticks' ? '#907367' : '#8d6869'
  const detail = kind === 'straw' ? '#c79b5b' : kind === 'sticks' ? '#8c6657' : '#e4aa89'
  return group([
    ellipse(0, 104, 110, 17, shadow),
    shape('M-83 100V-25l85-47 87 45V100Z', wall),
    ...(kind === 'bricks' ? [
      rect(43, -92, 32, 63, wall, 3), rect(41, -94, 37, 8, '#b36d60', 3),
      line('M-79 0h163m-163 19h163m-163 20h163m-163 20h163m-163 20h163M-66 0v19m13 0v20m-14 0v20m15 0v20m-11 0v19M20 0v19m13 0v20m-12 0v20m14 0v20m-17 0v19m46-98v19m10 0v20m-10 0v20m9 0v20m-14 0v19', detail, 2.8),
    ] : kind === 'sticks' ? [
      line('M-76-22l5 119m8-119-3 119m12-122 4 122m15-123-2 121m13-130 2 130m16-130 1 130m15-128 2 128m13-123 5 123m12-119 2 117m13-114 5 115m10-113 1 113', detail, 4),
      line('M-81 14q10 4 23 0m-17 58 14 2m105-60 29 1m-22 54 19 1', '#d2a485', 2.8),
    ] : [
      line('M-73-18l-2 114m14-114 2 115m12-120-6 128m17-128 5 126m17-131v128m14-128 2 126m16-124-3 125m18-122 4 124m14-119-3 112m15-115 2 117m10-105v103', detail, 3),
    ]),
    shape('M-100-13-4-81 7-82l101 66-8 17L2-58l-91 64Z', roof),
    line('M-88-16q47-31 84-59m10 2 31 20m16 11 40 27', '#ecd3ac74', 4),
    shape('M-63 99V35q0-22 23-24 25 0 25 24v64Z', open ? '#685058' : '#956e62'),
    ...(open ? [
      shape('M-62 16-88 28v66l25 8Z', '#bc8d6f'), line('M-74 54v16', '#dfb180', 3),
    ] : [line('M-51 34v60m12-73v75m12-60v61', '#bc8d72', 2), circle(-24, 57, 4, '#f8d599')]),
    rect(14, 14, 58, 46, '#e9ca9d', 7), rect(19, 19, 48, 36, '#f4ddb2', 4),
    line('M43 20v34m-23-16h46', '#ad816a', 2.5),
    shape('M11 58h64l-2 7H13Z', '#bd8d73'),
    shape('M-74 100h70l8 9h-86Z', '#ae8e76'),
  ])
}

const pigHead = (smile = true) => group([
  shape('M-33-10q-13-27-8-43 20-6 40 24 17-9 34 0 19-21 35-17-1 28-12 39Z', '#ce8797'),
  shape('M-31-21q-8-17-5-23 11 1 23 17Zm68-2q11-16 23-19-2 14-10 21Z', '#ecacad'),
  shape('M-37-8Q-26-42 11-38q42 2 54 34 8 29-38 38-46 8-65-22-8-10 1-20Z', '#e6a7a8'),
  ellipse(48, 6, 20, 14, '#f1bcba'), ellipse(45, 7, 3, 4.4, '#a86678'), ellipse(54, 7, 3, 4.4, '#a86678'),
  ellipse(-2, 6, 11, 5, '#e89196'), eye(13, -12), eye(38, -12),
  line(smile ? 'M22 17q6 7 14 4' : 'M19 22q8-6 15-1', '#905b6b', 2.8),
  line('M-21-16q9-11 20-11', '#f1c2bb', 3),
])

const pig = (color: string, run = false) => group([
  ellipse(0, 94, 61, 9, shadow),
  line('M-40 55q-27-7-22-20 7-9 14 0', '#c67c93', 4),
  line(run ? 'M-12 73-37 91m44-13 26 12' : 'M-15 75l-6 19m37-19 5 19', '#c98594', 10),
  shape('M-36 56q4-31 32-33 29-5 47 24l9 28q-29 19-77 8-16-5-11-27Z', color),
  shape('M-19 38q9 7 21 7 15 0 24-8l8 8-9 10q-24 12-49-7Z', '#efe2bd'),
  line('M17 62q18 8 36-8', '#e6aaa9', 9),
  place(0, -2, 1, pigHead(!run)),
])

const wolf = (puff: boolean) => group([
  ellipse(3, 95, 76, 11, shadow),
  shape('M-34 57q-22-28-57-15 4 26 28 37l29-6Z', '#7e8294'),
  shape('M-90 42q17-6 29 0-6 21-19 22-8-11-10-22Z', '#a4a4ad'),
  line('M-22 70l-19 24m38-17 18 17', '#696d83', 13),
  shape('M-49 60q11-36 46-43 37-4 48 24l-1 26q-20 22-63 20-25 1-30-27Z', '#8d91a4'),
  shape('M1 24q29-9 44 16l1 23q-9 17-32 13-17-18-13-52Z', '#b1aeb3'),
  shape('M-35-20q-7-39 4-56 27 12 40 38 16-22 37-22 6 26-12 45Z', '#737787'),
  shape('M-30-28q-4-21 0-35 14 7 25 26Zm40-6q12-16 29-18 0 18-12 26Z', '#b39a9d'),
  shape('M-39-11q9-29 48-28 32-1 46 27 13 7 37 13 16 6 11 17-19 23-63 24-55 0-75-23-8-11-4-30Z', '#8f93a4'),
  shape('M-21 14q18 9 39 0 20-13 52-13l28 8q9 10-6 19-23 15-60 12-31-1-53-26Z', '#c2bac0'),
  eye(37, -16), ellipse(35, 0, 11, 4, '#c38d98'), ellipse(94, 8, 10, 8, '#535468'),
  ...(puff ? [ellipse(81, 23, 6, 5, '#535468'), line('M37 12q8 2 11 8', '#a78997', 2.7)]
    : [line('M94 15q-10 15-22 14', '#535468', 3)]),
  line('M-26-10q7-10 18-14m-6 20 5-3', '#b5b4c1', 3.5),
])

const gust = (x: number, y: number, size: number) => place(x, y, size, group([
  line('M0 5q39-21 72-6 24 10 37-4 10-15-7-22m-89 40q27-10 65 1 54 17 76-11m-96 27q27 9 49 5', '#fff7df', 4.5),
  shape('M79-12q10-18 26-16-6 19-26 16Zm50 37q16-8 29 4-16 10-29-4Zm-72 4q4-13 16-14 1 13-16 14Z', '#d49f66'),
]))

const threeLittlePigs = illustrate([
  () => group([
    meadow('#e4e2ce'), place(-136, 65, .95, oak),
    place(104, 171, .85, cottage('straw')), place(320, 151, .89, cottage('sticks')), place(534, 162, .85, cottage('bricks')),
    place(121, 278, .68, pig('#b28a78')), place(337, 262, .72, pig('#849e8b')), place(543, 271, .7, pig('#8e87aa')),
    flower(38, 347, 1.25, '#e5af91'), flower(252, 363, .96, '#f2d5a0'), flower(602, 352, 1.24, '#eb9b8c'),
  ]),
  () => group([
    meadow('#eee3cd'), place(545, 159, 1, cottage('bricks', true)),
    place(94, 232, 1.19, wolf(true)), gust(215, 231, 1.46),
    group([place(385, 250, .72, pig('#849e8b', true))], 'rotate(-12 386 288)'),
    group([place(463, 270, .68, pig('#b28a78', true))], 'rotate(-16 465 304)'),
    line('M179 143l45-28m31 22 41-47m33 53 18-22m-111 47 30-13m-51-60 21-20', '#d0a264', 5),
    line('M297 117l24-14m15 62 61-50m-150 16-24-28m130 105 30-17', '#a3785f', 9),
    ellipse(279, 332, 37, 5, '#dbc3a3'), line('M171 354h49m117-54 27-8', '#eee1b5', 4),
  ]),
  () => group([
    meadow('#e5e6d3'), place(376, 185, 1.63, cottage('bricks')),
    rect(405, 217, 78, 55, '#f6d9a7', 4),
    place(413, 245, .25, pigHead()), place(436, 241, .27, pigHead()), place(458, 247, .23, pigHead()),
    rect(404, 268, 80, 7, '#bd8d73', 3),
    place(108, 242, 1.17, wolf(true)), gust(227, 246, .91),
    flower(574, 359, 1.39, '#ebaf9d'), flower(598, 370, .92, '#eed6a4'),
  ]),
  () => group([
    meadow('#f2e4ca', true), place(114, 167, 1.09, cottage('bricks', true)),
    place(103, 239, .51, pig('#8e87aa')),
    shape('M0 370q187-74 388-35 142 33 252-28v44q-110 46-266 25Q198 350 74 400H0Z', '#ddc69e'),
    line('M384 349l22-3m-71-14h20m205 24 14-4', '#f0dfba', 3),
    place(432, 231, 1.21, wolf(false)), gust(545, 262, .60),
  ]),
  () => group([
    room('#e3c9b4', '#e6d3b1'), oven(111, 187, .87), place(217, 185, .98, pig('#b28a78')),
    place(344, 171, 1.09, pig('#8e87aa')), place(487, 204, .93, pig('#849e8b'), true), tabletop(343, 291, 1.49),
    soupPot(339, 270, .99), bowl(177, 297, .72, '#8aa58c'), bowl(489, 298, .72, '#a08ba3'),
    bowl(407, 311, .6, '#bf8d88'),
  ]),
])

const chair = (x: number, y: number, scale: number, color: string, crack = false) => place(x, y, scale, group([
  ellipse(0, 88, 61, 10, shadow),
  line('M-40 34l-9 50m85-46 9 43', '#8e695d', 11),
  ...(crack ? [line('M-16 43l-11 14m-4 11-10 16m59-42 15 7', wood, 10)] : [
    line('M28 50l14 41m-63-43-12 45', wood, 10),
  ]),
  shape('M-49 33-57-54q-2-19 14-23l79-4q17 4 15 25l-2 89Z', wood),
  shape('M-40 28-48-53q-1-14 11-15l66-3q12 1 12 14v87Z', color),
  line('M-36-50q21-11 58-6m-47 23 43-1m-49 20 48 2', '#fff2d080', 3),
  shape('M-45 24q42-8 91 1l9 21q-2 14-14 14l-90-3q-12-3-7-14Z', color),
  line('M-46 46q44 8 91 2', '#fff0c073', 4),
  ...(crack ? [
    line('M4 32l-11 11 10 5-7 8', '#775b56', 3),
    line('M-29 77l-11-7m53 5 12 5m-79-35-9 5', '#e9c481', 4),
  ] : []),
]))

const bed = (x: number, y: number, scale: number, cover: string, sleeping = false) => place(x, y, scale, group([
  ellipse(-3, 88, 81, 10, shadow),
  shape('M-77 76V1q0-33 66-35Q50-37 53-2v49Z', '#af7e67'),
  shape('M-67 67V2q0-24 55-26 54-2 55 26v38Z', '#c69779'),
  line('M-61-5q30-21 69-13m-49 5v16m23-22V3m24-19V0', '#e2b592', 3),
  rect(-69, 37, 145, 40, cream, 14), rect(-60, 70, 132, 12, wood, 7),
  line('M-57 64v27m126-26v25', wood, 9),
  shape('M-69 21q14-17 50-15 26 0 32 20 0 21-65 17-19 0-17-22Z', '#f7e8c8'),
  line('M-54 21q14-9 38-8', '#fff5df', 3),
  ...(sleeping ? [group([place(-21, 37, .63, person('goldie', 'sleep'))], 'rotate(-54 -39 31)')] : []),
  shape('M-12 31q52-10 82 6l9 25-3 13q-59 3-99-8l5-28Z', cover),
  line('M-16 40q49-6 85 6m-91 15q47 9 100 8', '#fff2d099', 3.4),
  ...[4, 22, 42, 63].map((start, n) => circle(start, n % 2 ? 59 : 51, 3, '#fff6dc')),
]))

const bear = (coat: string, fur: string, rosy: string, wave = false) => group([
  ellipse(0, 102, 52, 9, shadow),
  circle(-26, 87, 19, fur), circle(26, 87, 19, fur),
  shape('M-44 75q-1-48 14-59 31-24 63 2 13 14 18 58-42 23-95-1Z', coat),
  shape('M-33 33q18 12 33 11 21-2 35-13l8 13q-24 24-72 8Z', '#f2d6b7'),
  line('M-9 51v28m17-24v22', '#f6e1c3', 3),
  circle(-32, -49, 22, fur), circle(34, -51, 22, fur),
  circle(-32, -49, 13, rosy), circle(34, -50, 13, rosy),
  shape('M-49-14q0-47 48-50 52-3 54 47-1 44-52 47-53 0-50-44Z', fur),
  shape('M-27-28q7-24 32-25 18-2 31 11-25-13-50 12Z', '#fff0d635'),
  ellipse(1, 6, 28, 19, '#f1cdab'), ellipse(0, -2, 10, 7, ink),
  ellipse(-35, -8, 10, 5.5, rosy), ellipse(36, -8, 10, 5.5, rosy),
  eye(-18, -20), eye(19, -20), line('M0 5v5m-12-3q5 12 17 3 4 7 12-2', ink, 2.9),
  ...(wave ? [line('M34 42q20-10 27-28', coat, 13), circle(62, 10, 10, fur)]
    : [line('M-36 45q-10 9-9 17m77-18 11 20', coat, 10), circle(-44, 65, 9, fur), circle(42, 66, 9, fur)]),
])

const braidedPath = group([
  shape('M190 400q15-45 128-58 122-20 128-90l47 8q-12 86-128 118l-61 22Z', '#d9bb91'),
  line('M266 381l24-11m155-24 9-8m16-58-3 15', '#efdbb1', 3),
])

const goldilocks = illustrate([
  () => group([
    meadow('#e5e6d3'), place(-106, 118, 1.48, oak), place(425, 83, 1.04, oak), braidedPath,
    place(452, 150, 1.38, cottage('bricks', true)), place(240, 241, 1.12, person('goldie', 'stand')),
    flower(74, 355, 1.4, '#f1c481'), flower(102, 374, 1.2, '#edb29e'), flower(513, 335, 1.3, '#e9a694'),
    flower(572, 370, 1.09, '#f3d898'),
  ]),
  () => group([
    room('#e8d6b9'), place(362, 206, 1.26, person('goldie', 'wave'), true), tabletop(321, 303, 1.4),
    bowl(154, 265, 1.33, '#b88477'), steam(157, 239, 1.12),
    bowl(298, 275, 1.09, '#a38ba5', '#d9bc98'), bowl(430, 284, .85, '#81a28f'),
    line('M318 198l-31-25', '#a37a61', 5), ellipse(285, 170, 8, 5, '#bc9374'),
    ...[[145, 256], [292, 267], [428, 277]].map(([x, y]) => ellipse(x!, y!, 6, 2.6, '#fff0cc')),
  ]),
  () => group([
    room('#e2d0b9'), ellipse(325, 346, 271, 36, '#efe0b9'),
    ellipse(327, 345, 239, 25, '#d4aa9970'),
    chair(153, 223, 1.28, '#c89175'), chair(305, 242, .99, '#a48ca1'),
    place(570, 261, .72, person('goldie', 'stand'), true), chair(443, 279, .72, '#86a08a', true),
    line('M491 270l12-7m-9 21 14 1m-113 49-8 7', '#f3dd9d', 4),
  ]),
  () => group([
    room('#d7cbcf', '#d5d5cd'),
    ellipse(326, 348, 261, 34, '#f0ddb7'), ellipse(323, 346, 234, 23, '#baaaa46b'),
    bed(154, 250, 1.17, '#c58d79'), bed(331, 268, .99, '#ae91af'),
    bed(499, 288, .88, '#84a68e', true),
    shape('M573 206q11-5 11-17 10 8 19 2-1 14-12 20-12 4-18-5Z', '#eedcb9'),
    line('M545 221l4 6m21 8 5 4m25-7 6-5', '#f4e6ca', 3),
  ]),
  () => group([
    meadow('#eee2c8', true), place(-120, 97, 1.32, oak), braidedPath,
    place(449, 145, 1.24, cottage('bricks', true)),
    place(138, 237, 1.08, person('goldie', 'wave')), place(301, 232, 1.01, bear('#8e9f81', '#ab775e', '#d5a08c'), true),
    place(422, 215, 1.14, bear('#ad82a0', '#b98265', '#dfaa8d'), true),
    place(522, 274, .71, bear('#d2a273', '#cb9773', '#e6b597', true), true),
    flower(569, 346, 1.17, '#e6ac98'), flower(588, 376, .96, '#f4d698'), flower(54, 368, 1.21, '#dfaa91'),
  ]),
])

export const folktalesArt = { littleRedHen, enormousTurnip, threeLittlePigs, goldilocks }
