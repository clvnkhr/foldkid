import { html, type Html } from 'foldkit/html'
import { circle, cloud, ellipse, flower, group, line, place as position, rect, shape } from './storybookScene'

const h = html()
const place = (x: number, y: number, scale: number, art: readonly Html[], flip = false) =>
  position(x, y, scale, group(art), flip)
const ink = '#4c3b45'
const cream = '#fff2d9'
const eye = (x: number, y: number) => [ellipse(x, y, 4.5, 6.3, ink), circle(x + 1.3, y - 1.7, 1.5, '#fff9e9')]
const smile = (d: string) => line(d, ink, 2.4)
const softShadow = (x: number, y: number, rx: number, color = '#4a4f502f') => ellipse(x, y, rx, 9, color)
const flowers = (points: ReadonlyArray<readonly [number, number, number]>) => points.map(([x, y, scale], index) =>
  flower(x, y, scale, ['#fff0ba', '#edada4', '#eee1ff'][index % 3]!))
const grasses = (points: ReadonlyArray<readonly [number, number]>, color = '#749570') => points.map(([x, y]) =>
  place(x, y, 1, [shape('M0 0c-8-12-24-12-24-27 16 2 22 16 24 27Zm3 1q-6-26 8-38Q15-15 3 1Zm2 0q9-20 26-16Q25-4 5 1Z', color)]))

const tree = (x: number, y: number, size: number, leaves = '#85a47e') => place(x, y, size, [
  shape('M19 172q17-58 14-85l-15-39 12-5 13 31 21-51 15 3-23 66q-1 47 12 80Z', '#aa775c'),
  line('M39 159q9-34 6-61m13 48 4 21', '#d69673', 3),
  shape('M-7 87Q-27 51-2 36c8-28 32-40 54-28 24-13 53-2 61 20 29 4 37 42 17 59-22 16-43 12-57 4-28 25-61 19-80-4Z', leaves),
  shape('M-8 72q10-41 42-38 9-21 35-16 23 3 31 23 25 4 29 20-27-4-59 12-18-14-42 1-18 7-36-2Z', '#d4e1a057'),
  line('M12 52q14-12 28-9m45-14 11 6m-6 32 16-6', '#fbf5cc7a', 2.5),
])

const garden = (warm: boolean) => [
  rect(0, 0, 640, 400, warm ? '#f2ddc7' : '#dce9dd'),
  circle(warm ? 545 : 108, 78, 38, warm ? '#ffe8ae' : '#fff1c6'),
  cloud(205, 45, 1.15), cloud(506, 111, .72),
  shape('M0 198q104-87 244-41 105 60 205-3 96-62 191-25v271H0Z', warm ? '#c0baa0' : '#b1c7a7'),
  shape('M0 233q135-38 270 4 113 32 219-20 74-36 151-28v211H0Z', warm ? '#b9b986' : '#96b796'),
  shape('M0 282q116-46 249-22 137 18 264-12 69-10 127 10v142H0Z', warm ? '#d4ce9e' : '#ccd6a4'),
  line('M8 285q29-12 52-13m508-4 55-7m-85 32 28-4', '#f4e9be', 3),
  tree(warm ? 15 : 554, 73, warm ? 1.08 : .88, warm ? '#b59870' : '#7fa187'),
  ...flowers([[37, 379, .84], [64, 388, .68], [572, 365, .92], [608, 389, .86]]),
]

const fox = (headDrop: number, earTurn = 0) => [
  shape('M41 119Q9 122 4 92c-17 12-24 38-4 51 14 8 37 1 51-13Z', '#b95c47'),
  shape('M4 92c-12 9-17 20-15 31 9 1 22-4 25-13Q7 103 4 92Z', cream),
  shape('M21 103c9-27 30-42 54-31 24 12 18 45-3 63-16 13-42 11-52 2-5-5-5-18 1-34Z', '#c9684e'),
  shape('M66 80q31 3 24 27-4 17-25 27c-11-14-10-35 1-54Z', '#f9d8aa'),
  shape('M73 111q16-4 19 16l9 7q13 14-5 14H71q-14 0-11-11l5-16Z', '#a75446'),
  shape('M42 111q-20 1-23 18-1 17 28 18h20q11-6 4-13l-17-3q0-13-12-20Z', '#e58a5f'),
  line('M30 105q7-12 20-17m-16 51 11 2m37-4 14 3', '#efad76', 2.5),
  group([
    shape('M44 43Q42 20 48 6q3-5 7-1 13 12 26 31l20 1q12-22 24-30 5-3 7 2 7 19 2 42 3 16 29 26-1 17-27 26-38 15-69-5-26-19-23-55Z', '#e3895f'),
    shape('M50 17q12 10 20 22l-18 6Zm76 2q6 14 2 25l-17-3Z', '#f3b4a0'),
    shape('M51 74q18-12 37 6 13 8 37-1 14-9 25-8l11 9q-10 22-50 26-39 6-60-32Z', cream),
    line('M74 58q12-12 26-9m-34 16-4 3', '#ffb980', 3),
    ellipse(112, 79, 11, 5.8, '#e79b89'), ...eye(118, 63),
    pathNose(155, 78), smile('M148 88q-7 11-18 8'),
  ], `translate(0 ${headDrop}) rotate(${earTurn} 86 80)`),
]

const pathNose = (x: number, y: number) => shape(`M${x - 8} ${y - 4}q12-4 17 2-1 8-8 9-8-4-9-7Z`, ink)

const stork = (bend: 'high' | 'dish' | 'jar', flowerAtBeak = false) => {
  const headY = bend === 'high' ? 27 : bend === 'dish' ? 64 : 37
  const headX = bend === 'high' ? 77 : 97
  return [
    line('M55 126 51 166l-10 8m37-48 3 35 14 12m-44-7 13 6m17-11 8 10', '#c86b56', 4.4),
    shape('M14 100Q25 84 55 86q20-2 40 12 14 22-12 35-43 21-69-33Z', '#fff5df'),
    shape('M13 99q26-11 45 0 7 12 5 33-40 5-50-33Z', '#7f7b89'),
    line('M24 106q13 9 30 10m-18 5 14 4', '#b7a6af', 3),
    line(`M84 113C116 104 60 78 ${headX} ${headY}`, '#ecdbc8', 26),
    line(`M84 107C112 99 59 72 ${headX} ${headY}`, '#fff8e8', 21),
    ellipse(headX + 7, headY - 2, 24, 19, '#fff8e8'),
    shape(bend === 'high' ? `M${headX + 23} ${headY-6}l49 10-50 10Z` : `M${headX + 22} ${headY-4}l34 29-42-15Z`, '#dc875a'),
    line(bend === 'high' ? `M${headX + 30} ${headY+3}l24 1` : `M${headX + 25} ${headY+4}l18 14`, '#a65b50', 2),
    ...eye(headX + 16, headY - 4), ellipse(headX + 14, headY + 7, 9, 4.7, '#f5beaa'),
    ...(flowerAtBeak ? [line(`M${headX+69} ${headY+6}q-3 9-23 26`, '#748f66', 3), flower(headX + 45, headY + 31, .65, '#eca8a4')] : []),
  ]
}

const table = [
  softShadow(320, 333, 97), line('M248 261l-18 62m163-62 18 62m-179-7 176-4', '#906956', 11),
  shape('M223 232q93-26 193 0l12 30q-103 32-216 0Z', '#b68062'),
  ellipse(319, 234, 109, 20, '#dfb589'),
  shape('M275 216q39-8 79 1l16 51q-38 15-88 9Z', '#e9b2a3'),
  line('M287 226l8 44m22-46 4 49m24-49 11 44', '#fff2ce74', 4),
  line('M223 253q25 7 50 7m99 4 40-9', '#efc998', 3),
]

const dish = (x: number, y: number) => place(x, y, 1, [
  shape('M-39-1q34-10 78 0l-8 11q-26 9-62 0Z', '#85a599'),
  ellipse(0, -1, 39, 8, '#e7e4c2'), ellipse(0, -1, 30, 5, '#dc9a61'),
  line('M-23-2h20m10 1h9', '#f5ca7d', 2),
])
const jar = (x: number, y: number, color: string) => place(x, y, 1, [
  shape('M-13-56c0 11 3 19-7 27-10 7-13 19-5 28 12 10 42 11 52-1 6-9 5-22-5-29-10-7-7-17-7-25Z', color),
  ellipse(1, -56, 15, 5, '#465957'), ellipse(1, -56, 12, 2.8, '#e8ba7f'),
  line('M-11-45q1 13-10 23m0 6q-4 8 4 13m5-7q15 4 29-1', '#f5e2bc9c', 3),
])
const steam = (x: number, y: number) => place(x, y, 1, [line('M-8-3q8-8 0-16t2-16m15 29q7-7 2-14-5-8 2-15', '#fff7daca', 3)])

const foxStorkScenes = [
  () => group([
    ...garden(true), softShadow(147, 316, 86), softShadow(496, 319, 70),
    place(87, 139, 1.25, fox(0)), place(583, 101, 1.28, stork('high', true), true),
    ...table, dish(273, 230), dish(366, 229), jar(319, 229, '#829e90'), steam(273, 218),
  ]),
  () => group([
    ...garden(true), softShadow(156, 327, 90), softShadow(508, 328, 65),
    ...table, dish(269, 230), dish(373, 230),
    place(78, 147, 1.2, fox(-8)), place(565, 118, 1.23, stork('dish'), true),
    circle(374, 226, 3, '#e7ad6c'),
  ]),
  () => group([
    ...garden(false), softShadow(154, 321, 91), softShadow(503, 323, 70),
    ...table,
    line('M86 270l-7 54m102-55 7 52', '#8c6b5b', 9),
    rect(66, 263, 135, 13, '#c2936c', 5), line('M77 267h111', '#e3b888', 3),
    place(72, 87, 1.19, fox(-1, 4)), place(571, 98, 1.3, stork('jar'), true),
    jar(254, 233, '#8d9fb0'), jar(369, 234, '#90b3ac'),
    line('M248 154l7-10m8 15 10-6m-5 16 10 1', '#fff2cb', 3.5),
  ]),
  () => group([
    ...garden(false), ...table,
    place(64, 115, 1.34, fox(0)), place(582, 77, 1.36, stork('high'), true),
    dish(248, 234), jar(395, 238, '#90b3ac'),
    line('M251 209q-12-5-13-13m10-1-7-12m163-9 12-8m-5 13 12-4', '#fff9d8', 3.2),
    flower(321, 226, .75, '#eaaa90'), circle(321, 227, 4, '#dfa55f'),
  ]),
  () => group([
    ...garden(true), ...table, steam(277, 214), steam(357, 172),
    place(79, 144, 1.23, fox(-4)), place(566, 98, 1.25, stork('jar'), true),
    jar(373, 230, '#90b3ac'), dish(268, 235), flower(318, 229, .85, '#f5ae9b'),
    circle(308, 231, 3, '#f8cf99'),
  ]),
]

const biscuit = () => [
  shape('M-13-6q-5-5-10 0-4 4 1 8-4 6 2 9 6 2 10-4l19-1q5 5 10 1 6-3 1-9 3-6-2-9-6-3-10 3Z', '#ad774d'),
  shape('M-12-6q-4-5-9 0-4 3 1 7-4 5 2 7 5 1 9-4l18-1q5 4 10 1 5-3 0-7 3-5-2-7-5-2-9 3Z', '#edbb78'),
  line('M-9-4 5-5m3 3 5-1', '#ffe3a0', 2),
]

const puppy = (tilt: number, carry: boolean, bark = false) => [
  shape('M17 88C-5 90-10 77-8 61q2-12 7-10 5 1 4 8 2 15 21 15Z', '#b48062'),
  shape('M24 75q27-31 65-19 28 10 29 45l-7 19H31q-22-9-7-45Z', '#d5a576'),
  shape('M32 68q17-18 45-15 14 5 11 16-3 24-27 21-32 0-29-22Z', '#ac7458'),
  shape('M27 101q15-8 26 2l-4 24H24q-11-5-3-13Zm69-2q18-9 21 4l5 23q-12 4-25 0l-7-13Z', '#b8926e'),
  shape('M47 110q17-15 29-1l-5 24H53q-14 0-13-7Zm53-7q13-5 18 3l4 24q-12 6-25 0l-5-12Z', '#e4ba86'),
  line('M67 70l-8 4m-10 52 12 2m44-3 10 1', '#ffe1a7', 2.7),
  shape('M82 79q15 0 30 12l-3 10q-19-2-32-15Z', '#6d9c99'), circle(105, 100, 6.3, '#efc36e'),
  group([
    shape('M90 43q-4-17 9-29 13-8 30-4 18 5 23 31l16 11q19 13 5 29-13 10-37 9-26 3-42-15-13-14-4-32Z', '#ebc58f'),
    shape('M93 34Q78 36 71 49q-10 22 7 35 10 4 21-11 8-8 8-24-1-14-14-15Z', '#955e51'),
    line('M78 59q1-12 8-15m-8 27 3 5', '#bb8262', 2.8),
    shape('M134 57q11-11 27-6 15 5 17 16 2 15-24 18-20 3-23-10-2-12 3-18Z', cream),
    ...eye(141, 47), ellipse(134, 64, 8, 4.6, '#dc9c89'), pathNose(170, 57),
    bark ? ellipse(158, 78, 8, 5, '#874d50') : smile('M166 68q-2 11-13 11'),
    ...(carry ? [place(165, 81, .65, biscuit())] : []),
  ], `rotate(${tilt} 120 61)`),
]

const water = () => [
  rect(0, 0, 640, 400, '#dce7d8'), circle(519, 69, 38, '#fff1c3'), cloud(302, 47, 1.05), cloud(62, 58, .65),
  shape('M0 134q119-46 248 7 111 26 215-36 92-44 177 17v278H0Z', '#aac2a1'),
  shape('M0 165q174-28 274 20 100 21 223-20 75-27 143-17v252H0Z', '#81a893'),
  shape('M0 220q146-9 261-27 80-9 146 3 115 22 233-33v237H0Z', '#82b1ba'),
  shape('M0 357q178-16 361 0 147 19 279-18v61H0Z', '#69a0af'),
  line('M38 266q48 6 90 0m394-25 76-12m-49 62 47-5m-459 82 155 3m198 5 69-4', '#d8e8d5b8', 3),
  ellipse(508, 287, 12, 4, '#7e9f70'), ellipse(527, 308, 19, 5, '#799f77'), flower(527, 306, .6, '#f1cfbc'),
]

const bridge = () => [
  shape('M0 182q127-44 252-16l89 55q-148 4-341 38Z', '#b27c62'),
  shape('M0 173q126-42 254-14l86 52q-146 4-340 37Z', '#dbab7a'),
  line('M28 170l39 65m20-80 37 69m13-75 44 65m8-63 52 59m6-51 53 47', '#a36f5b', 4),
  line('M0 199q169-29 248-19M8 221q63-8 134-16m68-16 93 13', '#efd39a', 3),
  shape('M4 252l14 39 17-5v-39Zm289-28 6 37 17-2 3-39Z', '#926e59'),
]

const dogAtBridge = (step: number) => {
  const splash = step === 2
  const reflection = step === 1 || step === 3
  const tilt = step === 0 ? 0 : step === 3 ? 23 : 13
  const dog = place(step === 0 ? 130 : 172, 41, 1.23, puppy(tilt, step <= 1, splash))
  return group([
    ...water(),
    ...(reflection ? [h.g([h.Attribute('opacity', '.56'), h.Attribute('transform', 'translate(0 440) scale(1 -1)')], [dog]),
      line('M199 276q50 4 91 0m33 41 81 0m-143 47 66 1', '#c8e1d7', 3)] : []),
    ...bridge(), dog,
    ...(splash ? [place(362, 254, .68, biscuit()), ellipse(359, 281, 49, 8, '#a2ccd0'),
      line('M306 285q51 16 111 0m-94-8q40 12 72 0m-63-5q-4-16-14-22m39 21v-20m12 20 16-12', '#eff3d7', 4),
      circle(319, 238, 4, '#e7f2d9'), circle(390, 246, 4.5, '#d5ece1')] : []),
    ...grasses([[16, 369], [624, 389]], '#6d9479'),
  ])
}

const dogHome = () => group([
  ...garden(true),
  shape('M450 321V189l77-68 89 67v133Z', '#cb8b70'),
  shape('M430 197q3-12 11-18l82-84 110 87-10 15-96-70-85 72Z', '#95765f'),
  shape('M477 312v-53q1-54 48-54 46 0 47 53v54Z', '#65565c'),
  line('M465 205v98m126-96v89m-14-119 18 13', '#e9a980', 5),
  shape('M0 352q186-58 424-35l46 30q-248 1-470 46Z', '#eacd9c'),
  softShadow(197, 320, 105), place(83, 137, 1.38, puppy(7, false)),
  softShadow(351, 341, 58), ellipse(351, 317, 48, 12, '#637f89'),
  shape('M303 316q49 10 96 0l-11 27q-37 13-76 0Z', '#82a5ab'),
  place(352, 315, .82, biscuit()), line('M315 334q25 8 45 7', '#c4d5c9', 4),
])

const ant = (wave = false, scarf = false) => [
  line('M31 70 10 88l-5 25m43-31-5 19-18 9m39-26 9 18-8 14m10-35 18 14 13-3', '#864f49', 5),
  ellipse(29, 65, 31, 24, '#a55554'), ellipse(30, 56, 21, 13, '#bf6a61'),
  line('M11 58q12-8 24-7m-18 9 7-2', '#e49a79', 3),
  ellipse(63, 71, 25, 19, '#bc655b'),
  line(wave ? 'M80 69q-8-1-4-18l5-14m-13 32-14-9' : 'M81 70q20 1 28 11m-40-5-17 5', '#8f544c', 4),
  ellipse(96, 53, 34, 29, '#d17d68'),
  line('M80 33q-1-16-16-20m33 16q2-19 20-20', '#89534e', 3.2),
  circle(64, 13, 4, '#9d5751'), circle(117, 9, 4, '#9d5751'),
  ...eye(93, 48), ...eye(112, 47), ellipse(109, 60, 10, 5, '#e99b80'), smile('M100 60q8 11 16 0'),
  ...(scarf ? [shape('M69 72q19 10 40 1l-2 10-18 4-8 21-11-4 5-21Z', '#858bb0'), line('M78 78q12 5 24 0m-24 15 8 3', '#c4b7ce', 2)] : []),
]

const dove = (fly = false) => [
  shape('M44 66Q12 63 1 40q-5-8-14-6 1 28 14 52 13 13 39 13Z', '#d1cccf'),
  shape('M29 76q30-36 62-28 18-8 20-27 3-26 24-24 18 1 24 19 5 14-6 28-8 8-10 27-2 36-46 50-62 15-68-45Z', '#fcf2de'),
  shape('M154 17l32 12-31 8Z', '#d48860'), line('M159 28l17 1', '#a26555', 2),
  ...eye(146, 16), ellipse(144, 30, 8, 4, '#f0bcad'),
  shape(fly ? 'M63 76Q40 59 39 29 30 6 25-4c20-9 37 22 46 24-2-25 3-48 15-49 15 9 11 31 14 46 7-14 13-24 24-21 9 17-21 62-30 74Q79 94 63 76Z'
    : 'M52 63q29-16 58 5 10 13-6 28-30 26-75 9 3-22 23-42Z', '#d9d6d4'),
  line(fly ? 'M67 49Q67 36 57 27m28 31q10-19 10-34' : 'M49 80q14 7 27 4m-35 13q22 6 39-1', '#aca9b7', 3),
  ...(fly ? [] : [line('M93 115l3 19 18 3m-18-3-9 5m29-28 1 16 14 1', '#ce8a6a', 3.5)]),
]

const leaf = (autumn = false) => [
  shape('M-64 12q48-61 124-25-29 52-95 39Z', autumn ? '#b97d51' : '#739965'),
  shape('M-63 12q46-53 123-25-51 28-123 25Z', autumn ? '#e0b66d' : '#aad273'),
  line('M-67 18q53 2 112-25M-26 14l-13-14m33 10-7-18m30 13 14 9', autumn ? '#fbe0a4' : '#d3df93', 3),
]

const creek = () => [
  ...garden(false),
  shape('M0 338q129-53 271-103 156-51 369-38v130q-164-34-323 6L86 400H0Z', '#92b9ba'),
  shape('M0 364q132-77 322-109 167-28 318-34v69q-156-13-326 18-171 37-293 92H0Z', '#73a8b4'),
  line('M25 365q57-23 116-44m104-8 63-18m127-50 68-5m-7 20 86-2m-463 87 34-10', '#dceacfae', 3.6),
  ...grasses([[29, 324], [100, 286], [609, 318], [555, 343], [80, 394]]),
]

const rock = (x: number, y: number, scale: number) => place(x, y, scale, [
  shape('M-35 7q2-20 20-24 30-9 49 13 6 7-4 13-30 10-65-2Z', '#99958c'),
  shape('M-34 1q7-20 26-19 26-6 39 12-35 16-65 7Z', '#b6afa0'),
  line('M-19-7l12-2m4 5 13-3', '#e2d3b5', 2.7),
])

const cat = () => [
  line('M24 84Q5 71 0 49Q-5 29 9 24', '#a77461', 12),
  ellipse(53, 84, 54, 27, '#b88470'),
  shape('M41 85q12 20 29 16l26-4q9 7-2 14H49c-14-2-14-15-8-26Z', '#c69a7c'),
  shape('M76 72q-13-15-9-31l6-17 24 16q15-4 29 1l22-17 5 29q14 19 0 34-21 25-60 12-25-11-17-27Z', '#d1a285'),
  shape('M73 35l17 12-14 6Zm73 1 5 17-15-5Z', '#e4a4a1'),
  ellipse(134, 76, 25, 15, '#edd1ac'),
  ...eye(108, 65), ...eye(136, 64), pathNose(131, 74), smile('M131 79q-3 8-10 6m10-6q4 7 10 4'),
  line('M98 77l-13-3m13 7-13 2m67-8 12-4m-10 9 12 1m-58-33 2 7m9-8 2 7', '#9c7264', 2.5),
]

const doveScenes = [
  () => group([
    ...creek(), rock(265, 278, 1.36), place(436, 49, 1.22, dove(true), true),
    ellipse(340, 271, 54, 10, '#9dc6cb'), place(291, 192, .82, ant(true)),
    line('M313 263q-18-10-19-23m51 24q3-17 17-23m-48 35q42 18 83-2', '#f8f4d8', 4.7),
  ]),
  () => group([
    ...creek(), place(437, 39, 1.17, dove(true), true),
    ellipse(305, 301, 110, 21, '#b0cccc'), place(302, 292, 1.55, leaf()),
    place(255, 161, 1.11, ant()),
    line('M187 308q28 14 63 14m93 1q35-4 63-20m-51 38 61-19', '#e7eecf', 4),
  ]),
  () => group([
    ...creek(), shape('M640 216q-92-8-161 14-57 15-70 43 21 13 75-8 91-12 156 36Z', '#cbd5a3'),
    rock(467, 260, 1.2), place(130, 126, 1.08, dove(true)), place(365, 276, 1.12, leaf()),
    place(528, 155, .98, ant(true), true), flower(539, 250, .88, '#eeb39b'),
    ellipse(406, 297, 18, 4, '#b1caa1'), line('M391 176l11-11m-5 26 15-5', '#ffefbe', 3.4),
  ]),
  () => group([
    ...garden(false), tree(446, 46, 1.65, '#789d87'),
    place(78, 182, 1.08, cat()), place(466, 73, 1.2, dove(true), true),
    place(306, 209, .98, ant(true)),
    line('M421 229l18-11m-16 23 23-1m-31-24 12-15', '#fff1be', 4.2),
    ...grasses([[91, 338], [163, 339], [532, 350]]),
  ]),
  () => group([
    ...garden(true),
    shape('M85 400q22-199 10-294l73-28q-6 83 9 132 45-14 345-27 15 0 13 14-170 4-258 36l-91 40q-10 44 1 127Z', '#ab7a63'),
    line('M112 363q24-58 22-134m-12-91 3 43m26 165 9-32m30-95q105-22 323-25', '#d99c7c', 6),
    place(244, 54, 1.13, dove()), place(511, 108, .79, ant(true), true),
    shape('M0 0h298q-49 12-31 34-67 43-122 13-64 37-145 3Z', '#86a580'),
    ...flowers([[225, 384, .95], [270, 372, .9], [564, 364, 1.06]]),
  ]),
]

const grasshopper = (music = false, scarf = false) => [
  line('M35 73 5 44l-11 43m47-3-16 40H-1m62-39 23 34 20 2m-11-50 26 34 24 3', '#6f855d', 6),
  shape('M-6 49q49-29 97 9 25 31-24 42Q9 107-6 49Z', '#93a961'),
  shape('M-3 51q43-18 81 11l1 26q-54 5-82-37Z', '#b2c280'),
  line('M8 52q26 1 48 16m-29-3 13 13M9 91l-6 23', '#6b8e62', 3),
  ellipse(98, 62, 30, 27, '#b3c47c'),
  line('M97 40q-1-21-15-33m24 34q7-17 26-21', '#6d855d', 3.2),
  circle(82, 7, 3.5, '#6d855d'), circle(133, 20, 3.5, '#6d855d'),
  ...eye(107, 59), ellipse(111, 73, 10, 5, '#d7b680'), smile('M106 74q6 7 13-1'),
  ...(music ? [shape('M78 77q-9-10-9-17-10-13-22-9-20 6-11 25 6 12 22 7 8 10 19 3Z', '#b47154'),
    line('M57 66l49-17m-43 29 3-22m11 15 29-28', '#ffe0a4', 2.8), line('M82 79l34-37', '#836351', 2.9)] : []),
  ...(scarf ? [shape('M72 85q25 7 53-4l-8 13-17 5 9 19-14 4-12-24-11-2Z', '#d49b84'), line('M78 90q21 5 40-3m-27 20 12-4', '#f5c2a1', 2.5)] : []),
]

const seed = (x: number, y: number, scale = 1) => place(x, y, scale, [
  shape('M-19 7q4-23 34-17 9 3 3 13-13 21-37 4Z', '#cf955c'),
  shape('M-17 5q5-20 31-15 7 4 3 10Q2 17-17 5Z', '#eac27e'),
  line('M-11 5q16-4 24-11', '#b97c55', 2),
])

const seedBowl = (x: number, y: number, scale: number) => place(x, y, scale, [
  ellipse(0, 0, 38, 10, '#8e7860'), seed(-18, -11, .55), seed(7, -11, .62), seed(21, -7, .42), seed(-7, -2, .46),
  shape('M-38 0q38 10 76 0-7 26-39 27-30-1-37-27Z', '#bd8766'), line('M-25 12q23 10 48 2', '#e8bb87', 4),
])

const antHouse = (x: number, y: number, scale: number, winter = false) => place(x, y, scale, [
  softShadow(81, 160, 108),
  shape('M-34 157q5-107 79-126 48-11 91 18 39 29 57 109Z', '#b88f70'),
  shape('M-31 153q9-99 77-114 47-16 89 15 37 26 55 99-65-79-117-56-58-18-104 56Z', winter ? '#e2e7e1' : '#acc28a'),
  shape('M35 157v-52c0-32 14-49 44-49 28 0 44 16 44 48v53Z', '#806655'),
  shape('M43 155v-50q0-41 35-41t35 39v52Z', '#86a17f'),
  line('M57 84v69m17-82v80m17-79v81', '#aac49a', 3), circle(100, 115, 5, '#edc487'),
  ellipse(152, 114, 16, 20, '#a98269'), ellipse(152, 114, 11, 14, winter ? '#f5d19b' : '#efd6a4'),
  line('M151 102v24m-9-12h19', '#a78167', 2.2),
  ...(winter ? [shape('M-33 146q23-16 46-4 20 8 28 16h-74Zm155-3q31-21 64 2l10 13h-74Z', '#f4f3e5')] : []),
])

const wheat = (x: number, y: number, scale: number) => place(x, y, scale, [
  line('M0 0q-4-46-21-70m25 64q9-30 27-61', '#9a975f', 3),
  seed(-26, -68, .45), seed(-19, -56, .42), seed(-14, -46, .42), seed(30, -62, .49), seed(24, -51, .43), seed(18, -43, .45),
])

const grainScenes = [
  () => group([
    ...garden(false), antHouse(443, 118, 1.05), wheat(47, 347, 1.49), wheat(96, 345, 1.19),
    softShadow(213, 327, 93), softShadow(428, 345, 89), place(118, 153, 1.37, grasshopper(true)),
    place(354, 194, 1.24, ant()), seed(485, 263, .84),
    line('M253 181q12-11 21-11m-14 22q8-4 17-4', '#fff4c4', 3.8),
  ]),
  () => group([
    ...garden(true), tree(51, 86, 1.28, '#ce9b6c'), antHouse(342, 97, 1.38),
    wheat(37, 351, 1.3), wheat(104, 374, 1.09), softShadow(246, 315, 102),
    place(164, 180, 1.17, ant()), seed(289, 245), seedBowl(373, 298, 1.03),
    place(124, 256, .34, leaf(true)), place(284, 142, .27, leaf(true)), place(282, 362, .42, leaf(true)),
    place(535, 340, .35, leaf(true)),
  ]),
  () => group([
    rect(0, 0, 640, 400, '#cfdde3'), circle(500, 74, 53, '#e5e8de'), cloud(175, 51, 1.4, '#edf0e8'),
    shape('M0 239q97-114 247-45 80 20 171-37 103-54 222-16v259H0Z', '#a9bdc8'),
    shape('M0 270q154-75 298-32 133 51 342-24v186H0Z', '#e2e9e3'),
    line('M0 343q145-57 340-25 102 15 300-31', '#f8f6eb', 11),
    tree(33, 135, 1.04, '#afc8c9'), antHouse(345, 122, 1.34, true),
    softShadow(253, 338, 105), place(151, 174, 1.22, grasshopper(false, true)),
    line('M341 263l19-6m-19-5 15-8m-19 1 6-13', '#fff9e4', 4),
    ...[[41, 39], [132, 113], [205, 82], [353, 83], [425, 133], [573, 115], [616, 67], [499, 152], [86, 244], [317, 157], [610, 300]]
      .map(([x, y], index) => circle(x!, y!, 2.5 + index % 3, '#fcfbef')),
  ]),
  () => group([
    rect(0, 0, 640, 400, '#edc9a1'),
    shape('M0 298q125-6 321 0 152 4 319-25v127H0Z', '#bc8d71'),
    line('M0 360q198-41 640-27M0 389q222-40 640-30m-449-55-19 22m264-29 28 32', '#dba482', 4),
    shape('M22 271V146q0-42 71-42 69 0 70 42v125Z', '#ad7f69'),
    shape('M42 266v-80q1-43 50-43 46 0 47 44v79Z', '#76585c'),
    shape('M59 243q-13-23 12-42 8 17 20 14-1-36 22-50 18 38 10 70-18 30-64 8Z', '#f0ab69'),
    shape('M78 244q-5-18 18-27l10-25q15 27 6 49-12 15-34 3Z', '#ffdb86'),
    rect(13, 257, 163, 12, '#956d62', 5),
    rect(486, 57, 97, 118, '#af7b65', 18), rect(495, 66, 79, 99, '#b8ced0', 14),
    line('M535 69v91m-37-48h73', '#e5b691', 5), ellipse(555, 91, 13, 15, '#f8e9be'),
    shape('M496 140q36-22 78-13v33h-78Z', '#e8ebdc'),
    ellipse(378, 339, 250, 36, '#d8ae8c'), ellipse(378, 339, 230, 28, '#c79685'),
    line('M156 336q117 48 380 10', '#efd6a8', 3),
    place(206, 200, 1.13, grasshopper()), place(535, 209, 1.08, ant(false, true), true), seedBowl(365, 307, 1.29),
  ]),
  () => group([
    ...garden(false), antHouse(441, 103, 1.03),
    shape('M0 346q119-49 288-38l202-47 25 17q-143 61-284 60Q94 361 0 395Z', '#e8d39b'),
    ...flowers([[78, 351, 1.3], [100, 371, .85], [119, 356, .88], [231, 378, .83], [378, 350, 1.32], [514, 334, .88]]),
    softShadow(236, 330, 94), softShadow(413, 301, 83),
    place(156, 170, 1.25, grasshopper()), seed(290, 262, .86),
    place(346, 166, 1.12, ant()), seed(456, 244, .79),
    line('M267 191l12-14m-3 21 15-5', '#fff3c2', 3.6),
  ]),
]

export const creaturesArt = {
  foxStork: (page: number) => (foxStorkScenes[page] ?? foxStorkScenes[0]!)(),
  dogReflection: (page: number) => page === 4 ? dogHome() : dogAtBridge(page),
  antDove: (page: number) => (doveScenes[page] ?? doveScenes[0]!)(),
  antGrasshopper: (page: number) => (grainScenes[page] ?? grainScenes[0]!)(),
} as const
