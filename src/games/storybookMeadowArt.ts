import type { Html } from 'foldkit/html'

import { circle, cloud, ellipse, flower, group, line, place, rect, shape } from './storybookScene'

const ink = '#493a44'
const cream = '#fff2d5'

type Field = 'cool' | 'gold' | 'orchard' | 'garden'
const fields = {
  cool: ['#dbe7ed', '#a4bbcc', '#88a6ab', '#aabcac', '#d1d5c0', '#7e9e96'],
  gold: ['#fbebcd', '#bccb9c', '#a2b488', '#c5cf93', '#eed9a8', '#92a972'],
  orchard: ['#eeeacc', '#c5cb9d', '#a2b181', '#bbc891', '#e8d1a1', '#859f6c'],
  garden: ['#f7e8d2', '#c8ca9c', '#a9b382', '#c5cb89', '#ebd4a1', '#919f66'],
} as const satisfies Record<Field, readonly string[]>

const tuft = (x: number, y: number, scale: number, fill = '#81995f') => place(x, y, scale,
  shape('M-16 0q-9-6-12-17 13 1 21 12-7-16-3-25 8 7 10 23 4-11 17-17-4 15-11 24Z', fill),
)

const tree = (x: number, y: number, scale: number, leaves = '#7c9b67') => place(x, y, scale, group([
  pathTrunk, line('M-16-8q20-32 19-78m17 68q-3-27 2-45', '#bd8c64', 3),
  shape('M-73-100c-18-8-19-36 3-47-2-22 21-35 44-30 12-22 42-26 60-10 25-11 53 5 54 24 27 7 40 35 21 53-7 20-37 26-53 15-29 20-51 16-68 5-22 10-46 4-61-10Z', leaves),
  shape('M-64-133q3-26 43-22 24-27 57-11 29-8 44 9-32-4-48 10-23-18-50 3-27-5-48 11Z', '#cad2996b'),
  line('M-53-129q8-7 20-6m12 21 9-4m35-15q13-6 24-4m9 24 15-4', '#e1d5a466', 4),
]))
const pathTrunk = shape('M-31 0q26-38 19-87l-35-35 11-11 32 26 21-38 16 8-15 43q-9 49 16 93Z', '#986e53')

const field = (kind: Field) => {
  const [sky, hill, ridge, grass, dirt, deep] = fields[kind]
  return [
    rect(0, 0, 640, 400, sky),
    cloud(82, 68, .65, '#fff7e5ad'), cloud(408, 58, .74, '#fff7e5a0'), cloud(559, 108, .65, '#fff7e5ad'),
    shape('M0 174q111-78 226-14 84 49 193-4 120-65 221 12v232H0Z', hill),
    shape('M0 210q106-46 252-17 86 18 200-10 118-32 188 17v200H0Z', ridge),
    shape('M0 251q88-54 266-30 113 15 200-14 94-25 174 8v185H0Z', grass),
    shape('M0 326q109-29 286-17 187 14 354-58v85q-185 52-343 33Q119 350 0 395Z', dirt),
    line('M0 324q124-28 248-17m106 4q105 2 176-19m-106 64q104-2 168-20', '#f6edd484', 4),
    line('M36 199q33-16 55-15m432 1q30-10 54-7M24 274q30-12 44-11m462-6 32-10', '#f1e5b85e', 3),
    tuft(48, 298, .7, deep), tuft(607, 257, .7, deep), tuft(112, 394, .8, deep),
  ]
}

const bird = (x: number, y: number, scale: number, flip = false) => place(x, y, scale, group([
  line('M-9 8L-11 19m16-12 2 12', '#95714b', 2.3),
  shape('M-18 0 2 3-25 12-33 5Z', '#566d90'),
  shape('M-22-1c3-7 19-15 25-15 13 0 20 7 18 16-2 10-14 15-23 14-10-1-20-6-20-15Z', '#789ab1'),
  shape('M-14 2q7-8 20-7-2 12-12 14-7 0-8-7Z', '#547593'),
  pathBeak, circle(13, -6, 2.6, ink), circle(14, -7, .8, cream),
]), flip)
const pathBeak = shape('M21-6l12 4-12 5Z', '#e9a759')

const sun = (x: number, y: number, scale: number) => place(x, y, scale, group([
  circle(0, 0, 68, '#ffe6a86b'),
  ...Array.from({ length: 12 }, (_, i) => group([line('M0-57V-72', i % 2 === 0 ? '#e5a456' : '#ecc16d', i % 2 === 0 ? 5 : 4)], `rotate(${i * 30})`)),
  circle(0, 0, 48, '#edb160'), circle(0, -2, 43, '#f6cc77'),
  line('M-31-19q7-11 18-14m-14 5 5-4', '#fff0ad', 3),
  line('M-21-2q5-8 11 0m22 0q6-8 11 0M-10 12q10 12 22 1', '#765344', 3.4),
  ellipse(-25, 11, 7, 4, '#e89972'), ellipse(27, 11, 7, 4, '#e89972'),
]))
const wind = (x: number, y: number, scale: number, blowing: boolean) => place(x, y, scale, group([
  shape('M-93-5q-16-15 2-29 14-11 35-7 4-24 32-27 25-5 41 13 24-12 48 5 19 13 12 30 21 2 33 19 13 25-20 36-21 10-40-5-25 23-58 4-21 18-48 2-23 8-45-4-16-11-2-37Z', '#9eafcb'),
  shape('M-79-7q-10-20 32-22 9-28 34-30Q7-61 18-43q49-23 47 17 33 4 42 23 7 16-18 26-16 11-40-2-20 17-48 6-34 20-50 1-26 8-43-7-5-8 13-28Z', '#c0d2e0'),
  line('M-70-16q7-8 19-7m18-13q13-12 29-12m25 5q11-4 22 0', '#e0e9ee', 4),
  line(blowing ? 'M-7-7l12 5m23-5-11 6' : 'M-9-1q5-6 11 0m19 1q6-6 11 1', '#586178', 3.2),
  ...(blowing ? [ellipse(43, 9, 8, 7, '#586178'), ellipse(15, 10, 9, 6, '#d99caa')]
    : [line('M4 9q7 9 15 0', '#586178', 3), ellipse(-10, 9, 7, 4, '#ddaeb8'), ellipse(32, 10, 7, 4, '#ddaeb8')]),
]))

const traveller = (x: number, y: number, scale: number, pose: 'walk' | 'wrap' | 'carry' | 'rest', flip = false) => {
  const coated = pose === 'walk' || pose === 'wrap'
  return place(x, y, scale, group([
    ellipse(0, 0, 40, 7, '#745b4d36'),
    line(pose === 'rest' ? 'M-6-41 12-19 40-14m-51-17 14 21 38 2'
      : pose === 'walk' ? 'M-10-42-16-14-31-5m39-37 16 20 4 14' : 'M-9-42-10-14-12-4m24-38 4 29 6 7', '#59617a', 15),
    line(pose === 'rest' ? 'M37-12h12m-12 4 13 2' : pose === 'walk' ? 'M-32-4h-8m70-5 11-2' : 'M-13-3h12m24-3 11-1', '#705149', 11),
    shape(coated
      ? 'M-15-104q17-11 35-1 19 4 23 24l-5 26 5 19q-30 19-81-3l7-46q4-18 16-19Z'
      : 'M-22-98q22-13 43-2 14 9 16 28l-7 29q-28 16-58 0l-3-32Z', coated ? '#b95655' : '#628c8b'),
    shape(coated
      ? 'M-22-87q14 5 20-17 13 5 24 1 15 10 14 22l-11 6 3 40q-19 9-52-4l4-45Z'
      : 'M-22-88q18 13 43-7 13 6 13 24l-8 20q-15 12-45 2l-4-38Z', coated ? '#d77965' : '#87aaa1'),
    line(coated ? 'M3-96 6-45m-25-15 13 3' : 'M-19-65q25 11 48-2m-48 9q24 11 47-3', coated ? '#f1a28b' : '#bfd3b4', 3),
    ...(pose === 'wrap'
      ? [line('M-24-84q13 22 39 19m16-20Q21-66-4-67', '#ae5657', 12), circle(16, -66, 6, '#b1785d'), circle(-4, -67, 5, '#b1785d')]
      : [line(pose === 'carry' ? 'M-23-86q-5 24 13 31m41-29q9 13 4 29' : 'M-24-84q-7 18-17 26m72-27q9 17 5 27', coated ? '#ab5a59' : '#628c8b', 11),
        circle(pose === 'carry' ? -10 : -41, -56, 5.5, '#b1785d'), circle(36, -56, 5.5, '#b1785d')]),
    ...(pose === 'carry' || pose === 'rest' ? [
      shape('M22-51q12-12 25-12 15 14 14 36-17 9-31 3l-10-10Z', '#bc5d59'),
      shape('M22-53q7-12 20-12l6 11q-5 17-24 14Z', '#df8a72'),
      shape('M48-51q10 9 16 24l-5 8-6-6q-5-5-11-14Z', '#cf7463'),
      line('M47-46l5 18m-18-19 5 9m16 13 5-2', '#e8957c', 2.6),
    ] : []),
    shape('M-19-126q7-22 29-22 28-1 31 24 3 20-20 30-22 6-34-10-7-7-6-22Z', '#b88061'),
    shape('M-16-126q8-19 28-19 25 0 27 21 1 16-17 27-24 6-34-7-8-8-4-22Z', '#dda277'),
    shape('M-18-115q-9-5-6-18-6-6 7-14 2-13 19-11 13-10 28 0 12 2 14 16 2 9-4 20-5-10-7-17-22 12-41 7-2 16-10 17Z', '#554852'),
    line('M-19-136q2-9 12-12m13-5q10-3 17-1', '#7b6462', 3),
    ellipse(-15, -118, 6, 7, '#d39576'), ellipse(31, -113, 5.5, 3.2, '#ca7868'),
    ...(pose === 'wrap' ? [line('M21-123q4 3 9 0', ink, 2.6)] : [ellipse(27, -123, 2.65, 3.85, ink), circle(28, -124, .75, cream)]),
    line(pose === 'wrap' ? 'M28-108q4-4 8 0' : 'M27-108q4 4 8-2', '#7b4f49', 2),
    ...(coated ? [shape('M-22-105q14 10 39 6l4 7q-21 12-42 0Z', '#f2c177')] : []),
  ]), flip)
}

const breeze = (x: number, y: number, scale: number) => place(x, y, scale, group([
  line('M-111-35q91-19 134-6 72 26 147 3 37-9 34-31-4-15-26-15-18 0-29 12', '#f8f6e5', 5),
  line('M-115-13q78-16 148 7 60 20 102 5m-227 11q46-1 95 21 35 15 72 8', '#f8f6e5bd', 3.8),
  shape('M70-14q24-18 36-7-5 13-36 7Zm72 35q17-24 31-13-3 12-31 13ZM23 36q-9-23-24-16 2 14 24 16Z', '#b99167'),
  line('M75-15l15-7m56 38 12-9m-151 19 11 9', '#e0b278', 2),
]))

const northScenes = [
  () => group([
    ...field('gold'), tree(564, 278, .75, '#90a375'),
    wind(142, 96, .91, false), sun(488, 92, .95),
    traveller(300, 335, .91, 'walk'), flower(80, 350, .85, '#dc9d99'), flower(543, 365, 1.15, '#f3c989'),
  ]),
  () => group([
    ...field('cool'), group([tree(557, 280, .8, '#829f9d')], 'rotate(6 557 280)'),
    wind(117, 97, 1.02, true), breeze(283, 149, 1.07), breeze(342, 249, .88),
    traveller(394, 351, 1.18, 'wrap'), tuft(61, 378, 1.04, '#789687'), tuft(585, 382, 1.12, '#709486'),
  ]),
  () => group([
    ...field('gold'), wind(75, 85, .55, false), sun(472, 114, 1.33),
    line('M438 185l-25 57m39-58-8 40m33-34 4 34m23-44 23 45', '#f3cf813f', 9),
    tree(57, 279, .95), traveller(275, 349, 1.04, 'walk'),
    flower(428, 352, 1.16, '#e3a3a5'), flower(535, 366, .93, '#f6cb80'),
  ]),
  () => group([
    ...field('gold'), sun(153, 94, .82), tree(571, 287, .96, '#8aa678'),
    traveller(350, 353, 1.44, 'carry'),
    line('M401 279q24-4 45-19m-40 40q14-1 28-7', '#fff6d3', 3.8),
    flower(53, 347, .85, '#e2a4aa'), flower(109, 380, 1.15, '#f4bf76'), flower(503, 354, .89, '#e7a288'),
  ]),
  () => group([
    ...field('gold'), ellipse(408, 337, 191, 27, '#6f8f614b'), tree(493, 345, 1.42),
    sun(128, 86, .78), cloud(203, 130, .48), traveller(377, 341, 1.12, 'rest', true), bird(281, 316, .93),
    flower(192, 352, .95, '#e5a0a1'), flower(571, 372, 1.05, '#f2cf79'), tuft(556, 346, 1.24),
  ]),
] as const

const mousePalette = {
  country: ['#947259', '#ba9073', '#dfb896', '#75875f', '#acb77c'],
  town: ['#716879', '#9a8ca3', '#cdc0c6', '#7b5479', '#aa82a0'],
} as const

const mouse = (x: number, y: number, scale: number, type: keyof typeof mousePalette, flip = false, hiding = false) => {
  const [shade, fur, belly, scarf, scarfLight] = mousePalette[type]
  return place(x, y, scale, group([
    ellipse(0, 0, 48, 8, '#6b534145'),
    line('M-21-20c-30 13-62 22-67-3-3-11 7-19 17-14', '#ba7d7e', 5),
    line('M-53-10q-23 7-29-5', '#e5a996', 1.8),
    shape('M-25-9c-15-7-14-27-8-42 11-28 40-37 62-20 13 10 14 43-2 57-9 9-40 11-52 5Z', shade),
    shape('M-24-14c-12-6-10-26-5-35 10-21 35-30 54-17 17 13 5 46-3 50-12 8-32 9-46 2Z', fur),
    ellipse(13, -41, 17, 24, belly),
    shape('M-22-9q8-10 21-2l5 9h-23q-9-2-3-7Zm35-4q16-7 25 6 1 6-9 6H11Z', shade),
    pathMouseNearArm,
    circle(41, -88, 16, shade), circle(41, -89, 11, '#e4aaac'),
    shape('M-28-85c-8-23 7-46 30-48 27-3 37 19 43 29l19 13c6 5 2 14-8 19l-28 10c-23 6-45-3-56-23Z', shade),
    shape('M-25-86c-5-21 8-41 29-43 24-3 35 18 41 28l16 11c8 7 1 14-8 17l-27 9c-20 6-42-4-51-22Z', fur),
    shape('M18-81q17-10 32-15l12 9c4 8-10 14-24 19-9 5-17 5-27 2Z', belly),
    circle(-15, -111, 23, shade), circle(-16, -113, 20, fur), circle(-15, -113, 14, '#db9fa7'),
    line('M-25-115q1-7 10-11m-1 8 2-4', '#efb9b1', 2.4),
    ellipse(33, -99, hiding ? 5.4 : 4.5, hiding ? 7.6 : 6.4, ink), circle(34.4, -101, 1.3, cream),
    ellipse(42, -86, 8.8, 4.6, '#c77e85'), ellipse(65, -89, 5.8, 4.8, '#795666'),
    line(hiding ? 'M49-77q3-6 8-1' : 'M48-78q5 6 12-1', ink, 2.2),
    line('M61-80l14-4m-13 6 12 1m-13 1 10 4', '#94766d', 1.55),
    shape('M-22-73q19 14 49 9 11-1 12 7-3 11-21 12-18-3-35-9-9-6-5-19Z', scarf),
    shape('M23-54q18-11 22-4l-7 12 6 16-14-3-12-14Z', scarf),
    line('M-13-66q20 14 41 9m9 3-8 6', scarfLight, 3),
  ]), flip)
}
const pathMouseNearArm = shape('M16-53q9-13 18-12 6 4 2 10l-13 19q-8 4-9-2-1-9 2-15Z', '#997a764e')

const countryHome = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(2, 0, 104, 15, '#76905d56'),
  shape('M-91 0q-2-113 92-130 78-3 98 130Z', '#ac7150'),
  shape('M-78-4q-2-108 82-119 66 2 83 119Z', '#ddb583'),
  shape('M-100-42q11-80 94-111 49 3 75 33 26 30 42 69l-13 18Q76-72 48-91-17-113-74-67Z', '#a5764d'),
  shape('M-98-48Q-79-123-6-153q59 3 91 57l18 42Q55-92 8-94q-73 0-106 46Z', '#c99d5c'),
  line('M-75-77q39-39 79-51m-58 36 2-15m15 9 13-22m-3 31 17-18m-2-11 6-12m29 19-2 13m17-11 7 12m10 2 17 12', '#eed39b', 3),
  shape('M-18-3v-49q0-39 30-39 30 0 30 34v54Z', '#77514b'),
  shape('M-10-3v-51q-1-30 23-30 20 0 20 29v52Z', '#9b6c55'),
  line('M2-5v-70m14 2v68', '#b68562', 2.4),
  circle(22, -32, 3.5, '#f1c279'),
  circle(-44, -47, 18, '#875d4e'), circle(-44, -47, 13, '#ffc782'),
  line('M-57-47h26m-13-13v26', '#ac7954', 2.8),
  shape('M-17-6h61l6 10h-72Z', '#b6947f'),
  tuft(-84, 2, .62), tuft(75, 6, .74),
  flower(-81, -13, .55, '#e89f96'), flower(83, -7, .48, '#f2cd78'),
]))

const bowl = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(0, 6, 53, 9, '#815c483d'),
  shape('M-50-30q10 38 44 38 49 2 56-38Z', '#a96057'),
  shape('M-48-30q13 31 44 33 31 1 49-33Z', '#d0846e'),
  ellipse(0, -31, 50, 14, '#f3c891'),
  ellipse(0, -31, 43, 9, '#eac190'),
  line('M-40-14q31 18 73 3', '#e9a38a', 3.3),
  ...([[8, -36], [-24, -31], [16, -27], [28, -35], [-12, -34], [33, -28], [-5, -27], [-32,-33]] as const)
    .map(([a, b], i) => group([ellipse(a, b, 4, 2, i % 2 === 0 ? '#fff0bf' : '#ba8b5e')], `rotate(${(i * 13) % 45 - 22} ${a} ${b})`)),
]))

const house = (x: number, y: number, w: number, h: number, walls: string, roof: string) => [
  rect(x, y, w, h, walls),
  shape(`M${x - 11} ${y + 7}l${w / 2 + 11} -53 ${w / 2 + 11} 53Z`, roof),
  rect(x + w * .71, y - 35, 16, 27, roof, 1),
  ...[.24, .64].flatMap(part => [
    shape(`M${x + w * part} ${y + 64}v-25a14 14 0 0 1 28 0v25Z`, roof),
    rect(x + w * part + 4, y + 37, 20, 23, '#f4cd9d', 3),
    line(`M${x + w * part + 14} ${y + 37}v22m-10-11h20`, '#be956f', 2),
  ]),
  shape(`M${x + w * .29} ${y + h}v-29a22 22 0 0 1 44 0v29Z`, roof),
  circle(x + w * .29 + 33, y + h - 17, 3.2, '#f4cc86'),
  line(`M${x + 14} ${y + 17}h20m-20 59h13m${w - 49} -2h14m-8 6h15`, '#fbe7c54a', 3),
]

const townStreet = () => [
  rect(0, 0, 640, 400, '#d8d6e5'),
  circle(551, 68, 41, '#f3dbac'), cloud(523, 104, .8, '#eee6e0'), cloud(114, 49, .9, '#eeebed'),
  shape('M0 178q42-37 91 0 56-50 107-8 68-53 129 2 68-35 125 7 57-53 117-6 33-15 71-8v150H0Z', '#b7aec3'),
  ...house(-8, 164, 151, 115, '#b695a5', '#877693'),
  ...house(129, 139, 145, 137, '#a69ab7', '#756c90'),
  ...house(252, 171, 157, 110, '#c3a493', '#987784'),
  ...house(390, 125, 178, 157, '#b88f90', '#8c667d'),
  ...house(541, 170, 144, 108, '#a59fb4', '#726e8a'),
  shape('M0 274q108 18 279-3 212-14 361 11v118H0Z', '#d7bba7'),
  shape('M0 329q73-21 163-17 120 8 223 0 112-8 254 11v77H0Z', '#bf9c98'),
  line('M7 327q87-18 176-9 109 11 205 0 120-10 240 6', '#e7c5ae', 4),
  line('M9 302l22 3m68-13h20m54 9h21m193-3 24-3m105 7 28 3m55-13h19m-492 59h32m104 15h26m209-16h20m49 24h38', '#eacbc059', 4),
]

const cake = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(0, 4, 61, 11, '#88584042'),
  ellipse(0, 0, 59, 13, '#c89b94'), ellipse(0, -1, 54, 10, '#f6ded0'),
  pathCake,
  line('M-40-32q49 13 81 0m-83 12q42 13 84 0', '#f3ad9d', 4.4),
  ellipse(0, -46, 44, 12, '#f5baab'),
  shape('M-42-43q2-12 36-15 31-1 45 8 8 13-9 14-6-3-12-1-9 4-16-1-9 6-16 0-6 3-13 0-13 7-15-5Z', '#ffddcb'),
  ellipse(3, -62, 10, 9, '#c75a5e'), ellipse(0, -65, 3.2, 2.1, '#f48b82'),
  line('M5-66q0-13 13-19', '#7f795d', 2.5),
]))
const pathCake = shape('M-44-46h88v37q-38 23-88 0Z', '#c68975')

const cheese = (x: number, y: number, scale: number) => place(x, y, scale, group([
  shape('M-44-18 27-44 43-20 40 5h-84Z', '#d59751'),
  pathCheese, shape('M-44-18 27-44 43-20 18-9Z', '#ffdb83'),
  ellipse(-13, -14, 7, 3.5, '#db9e5e'), ellipse(21, -21, 6, 3, '#f3b769'),
  ellipse(3, -2, 6, 3.6, '#d59351'), ellipse(28, -1, 3, 2.3, '#cc8649'),
]))
const pathCheese = shape('M-44-18 18-9 43-20 40 2h-84Z', '#efb861')

const teacup = (x: number, y: number, scale: number) => place(x, y, scale, group([
  ellipse(0, 4, 70, 14, '#b099a6'), ellipse(0, 1, 64, 10, '#e3c1be'),
  line('M36-61q45-14 49 7 5 21-41 30', '#846486', 10),
  line('M40-61q38-12 42 4 4 19-38 26', '#c793b1', 5),
  shape('M-59-71h116q-5 42-25 59-18 17-56 7-23-7-35-66Z', '#846486'),
  shape('M-54-71H53Q48-35 31-17 9 0-22-11-43-17-54-71Z', '#b281a4'),
  ellipse(0, -72, 59, 16, '#f6d4d6'), ellipse(0, -71, 52, 10, '#9c645e'),
  line('M-41-57q43 18 86 2m-72 35q24 16 48 3', '#e3adc0', 4),
]))

const townRoom = () => [
  rect(0, 0, 640, 400, '#d6b7ac'),
  ...[31, 85, 139, 193, 247, 301, 355, 409, 463, 517, 571, 625].map(x => line(`M${x} 0v248`, '#ebc8bd67', 4)),
  pathTownWindow, shape('M407 194V90a79 79 0 0 1 158 0v104Z', '#a8a0b7'),
  circle(533, 73, 24, '#f5d6a4'),
  shape('M407 154q43-26 76 0 35-26 82-1v41H407Z', '#948ca9'),
  line('M486 20v173m-79-66h158', '#d6b6a2', 6),
  rect(380, 189, 211, 14, '#8f6a72', 3),
  rect(0, 227, 640, 173, '#b38483'),
  shape('M0 248q288-46 640-7v159H0Z', '#d4a193'),
  shape('M305 231q104-7 203 1l109 168H256Z', '#ad7c93'),
  line('M334 235l-51 155m83-155-31 154m68-154 7 154m25-153 46 156m-183-138h226m-245 30h259m-273 35h293m-310 42h336', '#d3a5ad80', 4),
  line('M16 262q31-7 58-6m469 7 42 7M18 342l56-8m-30 31 33-4', '#ecbca795', 4),
]
const pathTownWindow = shape('M393 195V94a93 93 0 0 1 186 0v101Z', '#876e83')

const mouseScenes = [
  () => group([
    ...field('gold'), countryHome(132, 307, 1.23), tree(614, 265, .8, '#90a474'),
    ellipse(381, 325, 167, 26, '#d5ac775e'),
    mouse(322, 338, 1.04, 'country'), mouse(511, 333, 1.03, 'town', true),
    bowl(408, 329, .82), flower(84, 360, 1.11, '#e5a399'), flower(571, 355, 1.03, '#ffdb8b'),
  ]),
  () => group([
    ...townStreet(), mouse(320, 350, 1.1, 'country'), mouse(454, 335, 1.15, 'town'),
    line('M227 344l-12 2m31-4 17-2m124-7 14-2', '#ebcab4', 4),
  ]),
  () => group([
    ...townRoom(), teacup(496, 303, .93), cake(290, 291, 1.27), cheese(349, 355, .89),
    mouse(144, 345, .96, 'country'), mouse(569, 350, 1.05, 'town', true),
    line('M193 221l-12-16m19 8-3-15m339 14 11-17', '#ffe3ae', 4),
  ]),
  () => group([
    ...townRoom(),
    cake(99, 315, .88), mouse(258, 358, .91, 'country', false, true), mouse(385, 341, .9, 'town', true, true), teacup(325, 362, 1.43),
    group([
      ellipse(0, 0, 62, 17, '#746c89'), ellipse(0, -5, 57, 15, '#9c91aa'), ellipse(0, -6, 48, 9, '#bdb0bc'),
      line('M-10-6q-6-22 10-22 16 0 8 15', '#85768f', 7), line('M-46-3q22 13 55 8', '#d7bdc3', 2.5),
    ], 'translate(546 284) rotate(-54)'),
    line('M467 290l19 3m-15-38 17 16m41 60-9 15m44-26 13 14m25-77-20 9', '#fae0ac', 5),
  ]),
  () => group([
    ...field('orchard'), tree(5, 279, 1.1, '#809b6e'), countryHome(198, 305, 1.15), tree(612, 293, 1.02, '#95ae79'),
    mouse(397, 346, 1.26, 'country'), bowl(497, 348, .94), bird(535, 275, .7, true),
    flower(79, 336, .93, '#deb5a7'), flower(567, 350, 1.07, '#f3cf83'), flower(121, 367, .79, '#c89ea9'),
  ]),
] as const

const grapes = (x: number, y: number, scale: number, color = '#88658d') => place(x, y, scale, group([
  line('M-1 4q5-14-8-24', '#68845b', 5),
  pathGrapeLeaf, line('M-10-14q-12-6-21-5m16-4-11-4', '#a6b275', 2.5),
  ...([[-20, 7, 11], [10, 6, 13], [24, 16, 10], [16, 31, 12], [4, 44, 10], [-13, 38, 11], [-28, 23, 11], [-9, 17, 12],
    [4, 25, 12], [-16, 30, 10], [4, 54, 8]] as const).flatMap(([a, b, r], i) => [
    circle(a, b, r, i % 3 === 0 ? '#765a80' : color),
    ellipse(a - 3, b - 3, r * .54, r * .51, i % 2 ? '#c09cba79' : '#d6b2ce91'),
    ...(i % 2 ? [] : [circle(a - 5, b - 4, 1.4, '#eee0d9bb')]),
  ]),
]))
const pathGrapeLeaf = shape('M-8-14q-12 4-18-11-18 0-22-9 27-12 40 13Z', '#81985e')

const trellis = (x: number, y: number, scale: number) => place(x, y, scale, group([
  shape('M-141 182l9-189h16l-5 189Zm249-2 5-188h15l-1 188Z', '#9d7758'),
  pathTrellisTop,
  line('M-130-1l-7 172m257-171-1 169m-216-187h220', '#b68e68', 3.4),
  pathTrellisLeaves,
  pathTrellisHighlights,
  line('M-139-8q30 13 57 8 55-9 86 0 59 18 116-11M-76-25q-24 27-3 34 14 5 13-8', '#62804e', 3),
  line('M-119-19q13-8 26-8m29 5 30-8m25 5q12 7 34 6m22 0 22 8m21-10 15-8', '#c0c998', 3),
]))
const pathTrellisTop = shape('M-150-25h307v24h-307Z', '#907554')
const pathTrellisLeaves = shape('M-158-15q-11-18 10-24 21-11 43-6 13-14 44-3 23-11 47 3 24-13 51-1 19-11 39 2 31-15 48 2 22-7 35 8 14 14-6 25-23 8-42-4-28 13-51 0-22 8-40-6-22 6-43-3-23 12-45 2-21 6-46-1-33 12-42-3Z', '#829b67')
const pathTrellisHighlights = shape('M-144-31q22-13 37-3 24-20 45-7 22-8 41 7 31-12 52 4 25-8 54 1 13-9 39-8 21-3 32 9-23-3-38 6-25 8-43 2-18 5-46-3-25 10-50-3-24 5-50-4-16 10-33 2-24 8-40-3Z', '#a0b17a')

const fox = (x: number, y: number, scale: number, pose: 'sit' | 'reach' | 'jump' | 'walk' | 'rest', flip = false) => {
  const up = pose === 'reach' || pose === 'jump'
  const resting = pose === 'rest'
  return place(x, y, scale, group([
    ellipse(up ? 2 : -16, pose === 'jump' ? 56 : 0, up ? 51 : 84, 9, '#78654948'),
    group([
      shape(up
        ? 'M-38-16Q-97 19-136-23q-12-16-5-34 37 18 55 15 40-2 54 7Z'
        : 'M-46-22q-44 24-104 8-21-7-32-23 25-16 56-5l35-2 37 6Z', '#a56151'),
      shape(up
        ? 'M-40-20q-71 28-96-10-8-17-2-23 30 17 49 15 46 0 55 5Z'
        : 'M-48-24q-42 23-99 7-17-7-28-19 21-10 52-2l38-2 31 4Z', '#cc825c'),
      shape(up ? 'M-137-53q15 12 33 13l-4 7 4 5-10 2 1 5q-22-6-24-32Z'
        : 'M-175-36q22-10 48-2l-7 7 6 4-10 4 1 7q-26-5-38-20Z', '#f6d7ad'),
      line('M-115-32q19 5 39 0', '#e4a075', 3),
      ...(pose === 'walk' ? [
        line('M-34-25l-17 18-11 4m92-25 8 20 17 5', '#8e514b', 10),
      ] : []),
      shape(resting
        ? 'M-65-31q9-29 59-29 47 0 67 29Q80 1 18 0H-44q-29-3-21-31Z'
        : 'M-61-34q4-35 47-49 33-10 59 10 22 20 12 40l-14 14q-32 21-72 15-37 0-32-30Z', '#b06c54'),
      shape(resting
        ? 'M-63-31q9-24 57-22 38 0 61 22Q73-6 18-6H-41q-28-2-22-25Z'
        : 'M-57-33q6-29 46-42 31-9 55 10 18 13 8 31l-15 16Q0 1-34-10q-24-8-23-23Z', '#dd9565'),
      shape('M21-69q18-5 29 12 13 12 2 23L34-18q-19-5-20-23 2-13 7-28Z', '#f4c999'),
      pathFoxHaunch,
      ...(up ? [line('M-25-29q-2 18-14 24h-11m65-36q37-13 60-34', '#ba7656', 11),
        line('M61-64l18-14', '#9e5b50', 11)]
        : resting ? [line('M23-22q12 10 43 9', '#b36b52', 11)]
          : [line('M30-38q12 14 9 31l14 3m-79-20q8 12-5 21', '#b77454', 10)]),
      group([
        shape('M-31-15q-19-31-21-55 27 3 42 29m24 6q7-28 22-36 7 28 0 53Z', '#a45f50'),
        shape('M-36-26q-10-24-11-40 17 4 31 22M22-39q7-17 13-23 7 23 0 37Z', '#e5a477'),
        shape('M-35-38q-8-16-6-23l20 18Zm59 10q4-18 11-25 4 18-1 23Z', '#d68a83'),
        shape('M-41-26q13-17 38-19 26-3 41 20L53-8q8 20-26 23L-8 7q-20 8-30-8-15-4-13-15Z', '#ab6c59'),
        shape('M-37-25q13-16 36-17 23-3 36 19L50-8Q60 10 31 11L-7 5q-19 6-29-7-13-3-12-13Z', '#e29b66'),
        shape('M-23-16q20 7 31-5 3 14 24 7 11-4 19 6 7 13-18 19L-3 6q-21 5-32-8l9-2-10-5Z', '#f6ddba'),
        line('M-28-27q10-8 21-8m-14 8 7-3', '#f5bf87', 3),
        ...(resting ? [line('M10-23q6 7 13-1', ink, 3.4)] : [
          ellipse(16, -25, 4.8, 6.5, ink), circle(up ? 18 : 17.5, -27, 1.35, '#fff5de'),
        ]),
        ellipse(24, -14, 8, 4, '#e4a08c'), ellipse(52, -7, 6, 4.8, ink),
        line(pose === 'sit' ? 'M36 1q6 0 12-3' : 'M38 0q6 3 11-3', '#9a5e54', 2.3),
      ], resting ? 'translate(43 -26) rotate(17)' : up ? 'translate(41 -75) rotate(-15)' : 'translate(44 -70)'),
    ], up ? (pose === 'jump' ? 'rotate(-28)' : 'rotate(-41)') : ''),
  ]), flip)
}
const pathFoxHaunch = shape('M-38-40q20-11 32 3 10 11 1 25l-20 8q-16-3-13-14l9-13Z', '#cb805d')

const foxScenes = [
  () => group([
    ...field('orchard'), tree(584, 292, .92, '#92a772'), trellis(341, 97, 1.05),
    grapes(318, 95, .76), grapes(404, 94, 1.02), grapes(448, 89, .64),
    fox(293, 338, 1.02, 'sit'), flower(65, 358, 1.07, '#d5a2ae'), flower(545, 349, .98, '#edcc80'),
  ]),
  () => group([
    ...field('gold'), trellis(341, 87, 1.24), grapes(320, 93, 1.21), grapes(435, 86, .65),
    fox(243, 331, 1.29, 'reach'),
    line('M282 169q9-10 19-11m-15 27 14-7', '#fff3cc', 3.7),
    tuft(51, 389, 1.5), flower(502, 348, .85, '#d2a3be'), flower(573, 365, 1.18, '#f0ce86'),
  ]),
  () => group([
    ...field('orchard'), trellis(393, 64, 1.48), grapes(396, 68, .97), grapes(473, 64, .65),
    fox(292, 263, 1.26, 'jump'),
    line('M129 267q-10 14-14 25m42-1-18 22m134-43q19-5 34-16m-88 70 10 17m-32-14-25 6', '#fdf1c8', 4.6),
    tuft(182, 343, 1.02), flower(87, 352, .99, '#e9aa90'), flower(524, 375, .91, '#f0d890'),
  ]),
  () => group([
    ...field('orchard'), trellis(433, 89, .99), grapes(385, 92, .91), grapes(468, 83, .72),
    shape('M0 315q140-27 225 6 114 37 234 9 89-20 181 10v60H0Z', '#aab67b'),
    tuft(33, 325, 1.1), fox(285, 358, 1.31, 'sit', true),
    line('M151 236q-9-13-23-17m18 32-18-2', '#faf0c8', 4),
    flower(82, 354, 1.1, '#dba5b0'), flower(477, 339, .83, '#e0b9ba'), flower(569, 374, 1.16, '#e9c87f'),
  ]),
  () => group([
    ...field('gold'), trellis(48, 132, .72), grapes(101, 133, .71),
    ellipse(453, 349, 165, 28, '#6a885c4d'), tree(512, 327, 1.5),
    fox(423, 354, 1.11, 'rest'), bird(584, 310, .66, true),
    tuft(234, 359, .87), flower(239, 317, .72, '#df9ca4'), flower(578, 366, 1.13, '#e8cb8d'),
  ]),
] as const

const people = {
  violet: ['#7d778f', '#a59db7', '#966549', '#bd845d', '#5e443d', '#e1b07d'],
  blue: ['#628992', '#90aeb0', '#ba795e', '#dda182', '#784e46', '#f2c381'],
  grandpa: ['#8c8264', '#ada47a', '#9c6f55', '#c18c6a', '#c7b4ad', '#ead1aa'],
} as const
type Person = keyof typeof people

const gardener = (who: Person, x: number, y: number, scale: number, flip = false, pose: 'hold' | 'stand' | 'kneel' = 'hold') => {
  const [shade, shirt, skinShade, skin, hair, button] = people[who]
  return place(x, y, scale, group([
    ellipse(0, -1, 42, 8, '#5e55403d'),
    line(pose === 'kneel' ? 'M-10-35l-7 22 20 10m4-31 18 18 20 4' : 'M-10-38l-9 32m27-33 12 31', '#72707c', 14),
    line(pose === 'kneel' ? 'M2-4h9m31-7 11 2' : 'M-21-5h12m29-1 9 2', '#795955', 11),
    shape('M-22-92q16-14 39-7 14 4 22 22l-4 35q-36 16-69 0l1-29q1-12 11-21Z', shade),
    shape('M-21-88q15-13 36-7 17 3 20 20l-3 29q-34 12-62-1l1-28q1-9 8-13Z', shirt),
    ...(who === 'grandpa'
      ? [line('M-5-92l12 18 8-20m-7 20v29m-30-19h12m26-1h12', '#dac398', 4), circle(9, -65, 2.5, button), circle(9, -54, 2.5, button)]
      : [line('M-16-87q18 14 35 1M-29-60q29 14 63 1m-62 11q31 14 59 1', '#efe0b996', 3.2)]),
    line(pose === 'stand' ? 'M-24-76q-4 15-12 20m65-19 11 23' : 'M-22-76q-5 13 10 20 11 3 22-2m17-21q1 16 17 16', shade, 11),
    circle(pose === 'stand' ? -37 : 11, -55, 6, skin), circle(pose === 'stand' ? 40 : 45, pose === 'stand' ? -51 : -63, 6, skin),
    shape('M-28-121q3-30 35-33 32 2 36 26 4 24-14 35-18 10-38 2-23-8-19-30Z', skinShade),
    shape('M-26-123q5-26 32-28 29 1 34 23 6 21-13 33-17 10-37 1-20-8-16-29Z', skin),
    ellipse(-22, -116, 7, 8, skin), ellipse(30, -112, 9, 4.2, '#cb7f71'),
    ...(who === 'grandpa' ? [
      shape('M-24-117q-11-17-2-30 5-11 18-11 12-9 24-3 19-2 25 12l-5 9q-20-12-46 0-3 14-14 23Z', hair),
      line('M-24-139q7-10 16-10m3 3q14-7 28-2', '#e6d2c1', 3),
      circle(23, -124, 9.2, '#f2ce9d7b'), line('M15-124a8 8 0 1 0 16 0 8 8 0 1 0-16 0m-23 1 22 1', '#795f54', 2.3),
      shape('M19-111q9-6 17-2l5 5-12 3-11-1Z', '#e3c6b3'),
    ] : who === 'violet' ? [
      shape('M-23-121q-12-14-7-29-10-12-1-20 11-11 23-2 16-8 27 5 21 1 25 19 3 15-4 19-18-2-26-14-11 13-33 9l-1 12Z', hair),
      line('M-26-151q5-14 18-12m16 5q14-2 20 9', '#936a53', 3),
    ] : [
      shape('M-24-119q-10-13-5-27 6-11 19-14 18-9 36-1 17 8 18 23-20 6-34-8-7 17-24 14-2 13-10 13Z', hair),
      line('M-24-142q5-10 15-12m23 12 10 7', '#b67961', 3),
      circle(-18, -147, 4.1, '#eac584'),
    ]),
    ellipse(23, -124, 3.1, 4.5, ink), circle(24, -125, .9, cream),
    line('M29-103q4 4 10-2', '#865247', 2.5),
  ]), flip)
}

const twig = (x: number, y: number, scale: number, angle = 0, color = '#965e4f') => group([
  place(x, y, scale, group([
    line('M-82 2q32-8 62-5 48 7 103 0M-46-2l7-14m27 13 13-9m33 12 12 9', color, 8),
    line('M-81-1q30-7 61-4m-52 4l9-1m64 0q56 4 80-4m-26 1 11-1', '#e1b47f', 2.7),
    ellipse(-83, 2, 4.9, 4.1, '#d1a27e'), ellipse(83, -3, 3.2, 3.4, '#d1a27e'),
    line('M-85 3l1-2', '#8f6a58', 1.2),
  ])),
], `rotate(${angle} ${x} ${y})`)
const branchSet = ['#9b6a52', '#ae7856', '#8b6752', '#b08057', '#a47354'] as const
const bundle = (x: number, y: number, scale: number, angle = 0) => group([
  place(x, y, scale, group([
    ...branchSet.map((color, i) => twig(0, (i - 2) * 9, 1 - (i % 2) * .04, (i - 2) * 1.8, color)),
    line('M-9-25q-8 16-4 51m9-50q-8 12-4 49m8-49q-7 15-2 50', '#a36b54', 5.3),
    line('M-10-25q-8 16-4 51m9-50q-8 12-4 49m8-49q-7 15-2 50', '#f3c394', 2.7),
    line('M-8-22q-17-7-10-22 12 4 10 22 27-27 31-12 1 8-31 12 16 4 19 13', '#f5cb9d', 3.9),
  ])),
], `rotate(${angle} ${x} ${y})`)

const gardenShed = (x: number, y: number, scale: number) => place(x, y, scale, group([
  rect(-133, -93, 153, 93, '#b68f6b'),
  shape('M-153-85l104-83 102 76-16 14-86-65-87 71Z', '#928966'),
  line('M-136-86l87-67 84 60m-160 16v67m21-69v69m22-75v75m79-76v76m20-78v76', '#e0ba8d8c', 3.2),
  shape('M-64 0v-69q0-16 20-16t20 17V0Z', '#8c6855'),
  line('M-55-78v78m20-78v78', '#b18d68', 3),
  circle(-32, -36, 4.8, '#f1d38a'), rect(-112, -73, 27, 28, '#e4c086', 3),
  line('M-99-73v28m-13-14h27', '#a57d60', 3),
]))
const gardenSetting = () => [
  ...field('garden'), gardenShed(145, 260, .93), tree(601, 268, .98, '#859e6b'),
  shape('M461 280q94-29 179-11v130H474q-25-77-13-119Z', '#ad996b'),
  line('M483 299q60-17 142-19m-137 49q58-16 145-18m-137 52q54-14 138-15', '#866f54a1', 4),
  ...[500, 542, 586, 625].map((x, i) => tuft(x, 293 + (i % 2) * 24, .92, '#789151')),
  ...[462, 511, 566, 614].map((x, i) => flower(x, 349 + (i % 2) * 10, .79, i % 2 ? '#efbc76' : '#d69b9a')),
]

const hands = (color: string, fill: string, x: number, y: number, scale: number, flip = false) => place(x, y, scale, group([
  shape('M-93-18q22-13 57-14l45 7L3 26q-64 21-96 5Z', color),
  line('M-90-13q32-12 64-13', '#f3d9a690', 4),
  shape('M-6-24q15-2 21 5l13 5 12 4q9 4 7 12-1 8-13 9l-5 12q-5 10-14 9L0 29q-12-14-6-53Z', fill),
  line('M12-10q10-1 18 1m-6 10 12 4m-18 4 10 4m-18 4 10 5', '#925d517f', 2.7),
]), flip)

const fence = () => group([
  ...[122, 181, 240, 301, 361, 420, 481].map((x, i) => group([
    line(`M${x} ${284 - (i % 3) * 6}l-3 86`, i % 2 ? '#936b55' : '#89654f', 11),
    line(`M${x + 1} ${286 - (i % 3) * 6}l-3 75`, '#c19768', 3),
  ])),
  line('M103 302q101-4 192 0t203-5M104 332q95-5 189-2t202-4', '#9b714f', 9),
  line('M104 299q99-4 191 0t201-4m-392 34q93-5 189-2t202-4', '#deb37a', 3.5),
  ...[122, 181, 240, 301, 361, 420, 481].map(x => line(`M${x - 5} 327l11 9m-9-6 6-6`, '#ecd1a2', 2.4)),
])

const sticksScenes = [
  () => group([
    ...gardenSetting(), gardener('violet', 175, 339, 1.03), gardener('blue', 344, 336, 1.02, true),
    twig(261, 284, .72, -4), gardener('grandpa', 497, 328, 1.14, true, 'stand'), bundle(451, 281, .66, -24),
    flower(62, 339, .83, '#e5aa90'), tuft(432, 381, 1.19),
  ]),
  () => group([
    ...gardenSetting(), gardener('grandpa', 112, 254, .86, false, 'stand'),
    gardener('violet', 188, 366, 1.34), gardener('blue', 462, 365, 1.31, true),
    bundle(325, 289, 1.11), circle(230, 289, 7, people.violet[3]), circle(417, 289, 7, people.blue[3]),
    line('M215 249l-12-15m16 8-3-14m211 13 12-12m-5 17 14-5', '#ffebbd', 4),
  ]),
  () => group([
    ...field('gold'), ellipse(311, 263, 246, 126, '#a4725348'), ellipse(308, 245, 242, 128, '#dfb888'),
    line('M95 216q81-66 213-62 109-4 213 58m-402 68q219 90 377-6', '#f3d6a8', 3.6),
    ...branchSet.map((color, i) => twig(322 + (i % 2 ? 28 : -18), 179 + i * 33, 1.19, -19 + i * 9, color)),
    line('M275 227q25 27 46-4 14-19 41-6 22 7 29-4 8-19-26-15-37 4-29-37', '#9d7160', 5.8),
    line('M275 225q25 27 46-4 14-19 41-6 22 7 29-4 8-19-26-15-37 4-29-37', '#fbe2b9', 3.2),
    group([
      hands(people.grandpa[1], people.grandpa[3], 337, 132, 1.36),
    ], 'rotate(78 337 132)'),
    bird(552, 282, .96, true), flower(59, 335, .98, '#e5ad93'), flower(586, 361, .99, '#eac979'),
  ]),
  () => group([
    ...field('garden'), gardener('grandpa', 527, 340, 1.19, true, 'stand'),
    ellipse(263, 255, 197, 119, '#eed8a68a'),
    line('M147 222q58 16 100 19l13 14m39 15 10-10q34 0 94 10', '#915f4d', 18),
    line('M147 217q58 16 100 19l9 12m46 15 5-9q34 0 94 9', '#d7a776', 5),
    hands(people.violet[1], people.violet[3], 166, 216, 1.26),
    hands(people.blue[1], people.blue[3], 395, 270, 1.25, true),
    line('M281 235l-9-17m21 16 7-13m-16 59-5 16m19-17 12 16', '#fff5ca', 6),
    flower(95, 353, .97, '#dba5a0'), tuft(432, 372, 1.3),
  ]),
  () => group([
    ...gardenSetting(), gardener('grandpa', 325, 282, .94, false, 'stand'),
    fence(), gardener('violet', 119, 356, 1.05, false, 'kneel'), gardener('blue', 497, 356, 1.06, true, 'kneel'),
    bird(387, 288, .84, true), flower(254, 370, .94, '#e5a6a0'), flower(321, 355, .89, '#ffd48c'),
  ]),
] as const

const pageArt = (scenes: readonly [() => Html, ...Array<() => Html>]) =>
  (page: number): Html => (scenes[page] ?? scenes[0])()

export const meadowArt = {
  northWindSun: pageArt(northScenes),
  townCountryMouse: pageArt(mouseScenes),
  foxGrapes: pageArt(foxScenes),
  bundleSticks: pageArt(sticksScenes),
} as const
