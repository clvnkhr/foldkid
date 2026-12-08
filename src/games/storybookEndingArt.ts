import { circle, ellipse, flower, group, line, place, rect, shape } from './storybookScene'

const spark = (x: number, y: number, scale: number, color: string) => place(x, y, scale,
  shape('M0-17Q3-3 15 0 3 3 0 17-3 3-15 0-3-3 0-17Z', color))

export const storybookEndingArt = (cover: string) => group([
  rect(0, 0, 640, 400, '#f9edda'),
  ellipse(320, 194, 166, 153, '#fde2b2'),
  ellipse(320, 194, 137, 127, '#fce8c5'),
  shape('M0 318Q96 277 197 316T425 316Q548 281 640 311V400H0Z', '#e9d6c1'),
  ellipse(320, 309, 158, 24, '#d3bba7'),
  group([
    rect(182, 115, 274, 183, '#8b6255', 17),
    rect(196, 268, 256, 23, '#f7e5bf', 9),
    line('M210 275H441M213 282H437', '#d6b695', 2.4),
    rect(182, 101, 274, 172, cover, 16),
    line('M207 115V255', '#fff3dc', 2.5),
    line('M231 122H431V248H231', '#ffe0a5', 2.5),
    shape('M330 218Q278 188 295 162 308 143 331 165 354 143 367 163 385 189 330 218Z', '#ffe8bb'),
    spark(252, 145, .42, '#ffe8bb'), spark(411, 224, .42, '#ffe8bb'),
    shape('M395 289H419V322L407 315 395 323Z', '#bb6d67'),
  ], 'rotate(-7 320 206)'),
  spark(133, 140, 1.05, '#bd8267'), spark(498, 110, 1.12, '#a4879b'),
  spark(151, 215, .68, '#c2935a'), spark(507, 205, .62, '#bd8267'),
  circle(125, 179, 4.5, '#c6a38a'), circle(517, 150, 4.5, '#bca2aa'),
  flower(95, 288, 1.14, '#c58ca0'), flower(123, 319, .85, '#f8e0ab'),
  flower(537, 304, 1.22, '#af96b3'), flower(559, 276, .9, '#d49a85'),
  line('M66 336q23-13 51-9M524 338q27-13 54-9', '#906e5b', 2.5),
])
