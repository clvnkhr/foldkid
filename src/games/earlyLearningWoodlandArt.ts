import { html } from 'foldkit/html'
import type { Message } from './earlyLearning'

type Shape = readonly [path: string, fill: string, stroke?: string]

const outline = '#583f39'

const rabbit: readonly Shape[] = [
  ['M29 84Q20 73 32 59Q31 48 41 43Q27 24 36 7Q41 2 48 15L54 35L60 32Q59 5 68 5Q81 6 73 37Q87 45 88 61Q87 83 65 89Z', '#fff0da', outline],
  ['M43 15Q38 15 43 28L48 39L50 34Z M67 13Q71 11 70 19L66 34L63 32Z', '#eba4ae'],
  ['M38 59A5 5 0 1 0 48 59A5 5 0 1 0 38 59M67 54A5 5 0 1 0 77 54A5 5 0 1 0 67 54', '#473837'],
  ['M35 69Q40 65 47 68Q49 73 42 74Q35 75 35 69M70 64Q76 60 82 63Q84 68 77 69Q71 71 70 64', '#edb5a8'],
  ['M54 63Q59 60 64 63L60 68Q61 72 66 71M60 68Q57 74 53 73', 'none', outline],
  ['M44 82Q50 70 57 83M65 82Q70 72 76 80', 'none', outline],
]

const flower: readonly Shape[] = [
  ['M48 83Q50 66 48 42M48 74Q43 58 25 59Q32 75 48 74M50 70Q56 55 73 55Q69 67 50 70', '#8cba63', '#3b7655'],
  ['M49 24Q39 4 32 16Q25 17 35 28Q13 22 15 35Q14 46 35 42Q22 58 33 61Q45 66 50 47Q55 68 67 58Q74 51 62 43Q82 44 81 33Q81 23 61 29Q71 12 60 11Q51 9 49 24Z', '#fff4bc', '#c98a45'],
  ['M38 34A12 12 0 1 0 62 34A12 12 0 1 0 38 34', '#ffc05a', '#c98a45'],
  ['M43 31Q46 26 51 27', 'none', '#fff1b2'],
]

const mushroom: readonly Shape[] = [
  ['M41 48Q47 66 38 85Q50 92 65 84Q59 64 65 47Z', '#ffe0aa', '#ac6659'],
  ['M12 50Q14 21 40 15Q67 5 80 26Q96 44 90 52Q59 66 12 50Z', '#e3696c', '#a54c58'],
  ['M16 50Q47 55 89 50Q64 69 16 50Z', '#f6a58e'],
  ['M28 32A5 5 0 1 0 38 32A5 5 0 1 0 28 32M45 23A6 5 0 1 0 57 23A6 5 0 1 0 45 23M66 35A7 6 0 1 0 80 35A7 6 0 1 0 66 35', '#ffe9c6'],
  ['M48 68L47 79', 'none', '#e1a77a'],
]

const log: readonly Shape[] = [
  ['M12 53L64 32L86 41L91 66L70 81L23 84Z', '#a9694e', '#755244'],
  ['M32 53L62 41M38 65L73 53M33 76L64 67', 'none', '#d09567'],
  ['M12 53Q24 47 34 58Q45 79 31 86Q15 94 8 76Q5 62 12 53Z', '#e6ad75', '#8a5d44'],
  ['M19 59Q30 54 34 70Q34 82 22 82Q12 78 13 67Q15 62 19 59ZM20 66Q27 61 30 70Q29 78 24 78Q17 75 20 66Z', 'none', '#b27955'],
  ['M56 36Q47 10 60 13Q76 14 63 36Q62 17 81 20Q90 33 61 40', '#81ad62', '#577952'],
]

const leaves: readonly Shape[] = [
  ['M50 88Q22 86 9 64Q9 48 29 53Q15 33 28 24Q41 17 51 41Q53 16 70 17Q88 25 72 47Q86 41 95 49Q98 75 50 88Z', '#71ab6e', '#3e785a'],
  ['M52 84Q58 64 68 34M55 74Q38 66 30 39M62 66L79 55M41 70L20 62', 'none', '#b9d78c'],
]

const rock: readonly Shape[] = [
  ['M12 79L12 58L28 36L57 29L78 36L92 58L88 79L74 88L28 88Z', '#9eaec2', '#5a6a84'],
  ['M12 58L28 36L57 29L77 36L62 49L30 66Z', '#c2cfda'],
  ['M78 36L92 58L88 79L74 88L39 87L62 69L62 49Z', '#778da8'],
  ['M18 59L29 42L41 40', 'none', '#dbe4e4'],
  ['M70 85Q76 64 84 70Q80 77 78 86M72 85Q66 75 60 77Q64 86 72 85', '#7cac68'],
]

const nest: readonly Shape[] = [
  ['M17 45Q51 31 85 45L79 71Q52 93 22 71Z', '#cc975b', '#6b4e43'],
  ['M16 47Q47 29 84 44Q83 55 51 58Q28 57 16 47Z', '#6a4c41'],
  ['M32 48Q25 42 33 28Q39 20 47 31L51 41Q48 53 32 48M53 45Q50 33 64 26Q75 24 74 42Q69 53 53 45', '#b9e0e2', '#588889'],
  ['M16 54L78 68M21 65L82 56M30 75L68 76M12 53L30 59M67 67L88 57', 'none', '#f8ca7b'],
]

const web: readonly Shape[] = [
  ['M50 12V88M13 33L90 72M13 72L90 31M50 12L13 33V72L50 88L90 72V31Z', 'none', '#87c6df'],
  ['M50 25Q37 40 24 39Q32 53 24 66Q40 63 50 76Q65 62 78 66Q70 54 78 39Q62 39 50 25ZM50 38Q44 47 36 46Q41 53 36 59Q46 59 50 65Q56 57 66 59Q60 53 66 45Q57 46 50 38Z', 'none', '#d8f8ef'],
]

const sea: readonly Shape[] = [
  ['M11 66Q24 66 32 55Q51 70 72 44Q81 47 91 55V83H11Z', '#459bd0', '#266d89'],
  ['M13 50Q40 52 56 25Q73 11 84 23Q92 34 71 35Q54 55 88 47L91 68Q66 62 54 60Q31 81 11 68Z', '#79d6e3', '#397fa2'],
  ['M16 53Q42 53 57 29Q72 14 83 24Q86 27 83 31M19 73Q32 74 46 67M56 73Q68 69 80 75', 'none', '#e5fbef'],
]

const desert: readonly Shape[] = [
  ['M8 75Q18 53 39 56Q67 20 93 72V83H8Z', '#f1b361', '#af694f'],
  ['M8 77Q50 68 90 75M34 63Q49 63 70 56', 'none', '#ffdc80'],
  ['M28 77V42Q10 44 13 28Q18 25 19 35L28 35V20Q36 13 40 20V31L48 30L48 22Q53 18 55 23Q58 40 40 39V77Z', '#6eae66', '#517c52'],
]

const farm: readonly Shape[] = [
  ['M22 51L49 24L78 51V85H22Z', '#d97369', '#974f53'],
  ['M15 53L49 17L85 53L79 59L49 30L20 59Z', '#f4c179', '#974f53'],
  ['M41 58H61V85H41Z', '#b65f63', '#fff0c5'],
  ['M41 58L61 85M61 58L41 85M28 67L15 73M85 68L76 68', 'none', '#fff0c5'],
]

const ice: readonly Shape[] = [
  ['M8 80L23 64L33 45L45 47L62 18L86 58L91 79L69 87L25 86Z', '#a8dee7', '#5585ac'],
  ['M45 47L62 18L86 58L69 54L61 43L52 49Z', '#f0ffff'],
  ['M45 47L52 49L61 43L69 54L66 80L36 82L29 73Z', '#7bb6d6'],
  ['M15 85L34 82M76 91L92 85', 'none', '#e9f5ec'],
]

const pond: readonly Shape[] = [
  ['M7 68Q18 44 53 51Q65 48 83 58Q104 80 70 87Q37 98 7 75Z', '#7cd1d4', '#4c9caa'],
  ['M45 66Q65 52 79 65Q83 77 64 79Q49 78 45 66L64 68Z', '#89ba63', '#478566'],
  ['M25 74V44M31 74V36M73 79L83 75M16 75L25 79', 'none', '#4f8f6b'],
  ['M28 36Q30 27 35 35L33 48H29Z M20 44Q24 35 28 42L27 51H23Z', '#b98553'],
  ['M53 61Q52 47 60 52Q60 36 67 44Q74 42 71 54Q82 48 77 60Q68 67 53 61', '#f1a8ad', '#c56a90'],
]

const tree: readonly Shape[] = [
  ['M47 88L43 52L30 39L35 34L50 45L63 33L68 39L57 53L57 88Z', '#b5845a', '#775947'],
  ['M14 48Q6 32 23 28Q24 10 44 15Q58 4 72 20Q89 19 88 38Q99 55 78 62Q64 72 50 58Q32 71 20 58Z', '#7caa62', '#4d7e55'],
  ['M22 38Q28 41 41 33Q51 22 61 31M50 55Q55 44 67 46M73 26Q77 33 81 32', 'none', '#acd17a'],
  ['M49 88L46 70M53 82L54 72', 'none', '#dba778'],
]

const woodlandSprites = { rabbit, flower, mushroom, log, leaves, rock, nest, web, sea, desert, farm, ice, pond, tree }
export const isWoodlandSprite = (id: string): id is keyof typeof woodlandSprites => Object.hasOwn(woodlandSprites, id)

const watermelon: readonly Shape[] = [
  ['M8 37H92Q88 80 51 89Q14 83 8 37Z', '#5b9e60', '#3f775b'],
  ['M13 37H87Q84 76 50 83Q17 76 13 37Z', '#b5d57b'],
  ['M18 37H82Q77 72 50 77Q23 73 18 37Z', '#f17f83', '#bb5264'],
  ['M29 45L34 52M47 47L49 55M68 48L64 54M39 61L44 65M59 62L55 66', 'none', '#603c55'],
]

const apple: readonly Shape[] = [
  ['M48 37Q47 20 57 14', 'none', '#765945'],
  ['M54 23Q59 9 78 12Q74 23 54 25', '#79ab64', '#4d8264'],
  ['M51 35Q24 20 17 41Q8 64 27 83Q40 94 50 84Q63 93 76 84Q94 66 83 43Q72 20 51 35Z', '#b7ce62', '#738c51'],
  ['M26 47Q31 39 38 41M29 74Q32 79 37 80', 'none', '#e4efa7'],
]

const strawberry: readonly Shape[] = [
  ['M19 38Q27 26 49 34Q70 26 83 40Q90 63 58 86Q51 91 44 86Q12 64 19 38Z', '#ef7e88', '#bd5868'],
  ['M23 31Q29 22 46 30Q45 18 52 13L56 27Q70 22 77 31L59 37L62 43L50 37L39 43L40 36Z', '#7eaf6b', '#4e8860'],
  ['M31 47L33 51M46 55L48 59M68 46L66 50M36 63L40 67M62 62L59 66M51 73L52 77', 'none', '#ffe29c'],
]

const banana: readonly Shape[] = [
  ['M13 46Q49 79 80 38L81 22L91 20Q106 73 57 86Q26 90 9 54Z', '#ffd870', '#bd924d'],
  ['M9 54L13 46L21 53L16 63ZM81 22L91 20L93 32L84 34Z', '#968264'],
  ['M21 63Q57 85 84 49', 'none', '#fff0a6'],
]

const grapes: readonly Shape[] = [
  ['M48 27Q47 15 57 11M49 24Q34 25 25 16Q39 6 49 22', '#79af70', '#548061'],
  ['M37 27A10 10 0 1 0 57 27A10 10 0 1 0 37 27M56 37A12 12 0 1 0 80 37A12 12 0 1 0 56 37M20 39A12 12 0 1 0 44 39A12 12 0 1 0 20 39', '#b594d3', '#795da6'],
  ['M36 45A13 13 0 1 0 62 45A13 13 0 1 0 36 45M24 59A12 12 0 1 0 48 59A12 12 0 1 0 24 59M53 59A12 12 0 1 0 77 59A12 12 0 1 0 53 59M39 74A12 12 0 1 0 63 74A12 12 0 1 0 39 74', '#a380c4', '#7759a3'],
  ['M43 44L46 42M36 54L33 56M65 52L62 53M48 71L45 73', 'none', '#dfbceb'],
]

const pear: readonly Shape[] = [
  ['M49 33Q46 20 54 12', 'none', '#7b6550'],
  ['M50 26Q62 12 77 17Q65 31 50 26Z', '#739e69', '#577b59'],
  ['M31 46Q34 26 49 27Q64 25 68 47Q69 52 78 61Q92 89 51 91Q16 91 18 71Q20 60 31 46Z', '#d3d96d', '#8b9a54'],
  ['M39 45Q41 36 47 35M32 72Q31 68 34 65', 'none', '#f4efa6'],
]

const orange: readonly Shape[] = [
  ['M16 59Q14 36 34 30Q52 23 70 31Q89 36 86 60Q85 85 53 89Q19 88 16 59Z', '#f6a85e', '#bc7356'],
  ['M49 33Q51 19 62 14Q75 12 83 17Q71 31 50 32Z', '#82af68', '#537f59'],
  ['M28 53Q29 45 36 42M36 73L38 74M54 76L55 77M71 65L72 64', 'none', '#ffdc9e'],
]

const fruits: Readonly<Record<string, readonly Shape[]>> = {
  '🍉': watermelon, '🍏': apple, '🍓': strawberry, '🍌': banana, '🍇': grapes, '🍐': pear, '🍊': orange,
}

const sprite = (shapes: readonly Shape[]) => {
  const h = html<Message>()
  return h.svg([h.ViewBox('0 0 100 100'), h.AriaHidden(true), h.Attribute('focusable', 'false')], shapes.map(([path, fill, stroke]) => h.path([
    h.D(path), h.Fill(fill), ...(stroke ? [h.Attribute('stroke', stroke), h.Attribute('stroke-width', '2.6'),
      h.Attribute('stroke-linecap', 'round'), h.Attribute('stroke-linejoin', 'round')] : []),
  ], [])))
}

export const woodlandSprite = (id: keyof typeof woodlandSprites) => sprite(woodlandSprites[id])
export const studioFruit = (symbol: string) => sprite(fruits[symbol] ?? apple)

export const woodlandLandscape = () => {
  const h = html<Message>()
  return h.svg([h.Class('woodland-landscape'), h.ViewBox('0 0 600 320'), h.Attribute('preserveAspectRatio', 'xMidYMid slice'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.path([h.Class('woodland-landscape-sun'), h.D('M448 69A32 32 0 1 0 512 69A32 32 0 1 0 448 69')], []),
    h.path([h.Class('woodland-landscape-clouds'), h.D('M38 75Q46 63 62 65Q65 52 82 54Q99 48 108 68Q122 66 128 75ZM242 48Q250 37 264 39Q269 23 283 29Q294 28 301 41Q315 38 323 48ZM488 109Q497 98 512 101Q514 88 529 86Q547 88 554 101Q570 99 576 109Z')], []),
    h.path([h.Class('woodland-landscape-ridge'), h.D('M0 176Q50 134 108 154Q179 164 239 148Q347 113 425 151Q492 181 600 133V320H0Z')], []),
    h.path([h.Class('woodland-landscape-trees'), h.D('M0 184V139L19 81L37 139H27L43 167H36L47 184ZM51 181L63 154H54L76 112L96 154H89L99 181ZM112 191L128 160H121L140 119L159 160H151L169 191ZM432 195L447 166H438L457 129L476 166H467L485 195ZM524 184L541 153H531L553 99L576 153H567L582 184ZM573 183L587 152H579L598 103L615 152H607L620 184Z')], []),
    h.path([h.Class('woodland-landscape-meadow'), h.D('M0 179Q87 166 205 202Q307 225 427 193Q524 162 600 192V320H0Z')], []),
    h.path([h.Class('woodland-landscape-path'), h.D('M346 178Q310 217 322 249Q334 291 450 320H235Q160 288 212 245Q255 210 346 178Z')], []),
    h.path([h.Class('woodland-landscape-grasses'), h.D('M25 248Q28 229 32 243Q36 228 40 234L36 249ZM128 282Q128 261 136 276Q140 266 143 266L140 284ZM451 244Q441 223 454 237Q461 215 464 233L460 244ZM544 280Q538 260 550 274Q559 254 560 273L556 282ZM68 206Q62 194 72 200Q78 187 79 200L76 206Z')], []),
  ])
}
