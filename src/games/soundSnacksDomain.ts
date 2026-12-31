import { Schema as S } from 'effect'

// Reading order on six 4 × 4 sheets. Words are English lesson content in every locale.
export const pictures = [
  'cat', 'hat', 'bat', 'rat', 'fan', 'pan', 'van', 'can', 'dog', 'log', 'frog', 'bone', 'sock', 'rock', 'clock', 'lock',
  'moon', 'spoon', 'boot', 'sun', 'boat', 'goat', 'coat', 'soap', 'bee', 'tree', 'sheep', 'jeep', 'star', 'car', 'jar', 'shark',
  'ring', 'wing', 'king', 'swing', 'mouse', 'house', 'milk', 'kite', 'mug', 'jug', 'bug', 'rug', 'snail', 'mail', 'tail', 'pail',
  'dish', 'fish', 'brush', 'duck', 'bell', 'shell', 'well', 'truck', 'cap', 'map', 'tap', 'crab', 'fox', 'box', 'pig', 'wig',
  'bus', 'bun', 'bed', 'ball', 'key', 'leaf', 'cake', 'snake', 'hen', 'pen', 'tent', 'nest', 'chick', 'brick', 'stick', 'cheese',
  'drum', 'plum', 'ham', 'ram', 'train', 'rain', 'whale', 'plane', 'run', 'bear', 'chair', 'pear', 'cherry', 'tub', 'pin', 'bin',
] as const
export const Word = S.Literals(pictures)
export type Word = typeof Word.Type
export const Mode = S.Literals(['first', 'last', 'rhyme'])
export type Mode = typeof Mode.Type

interface Family {
  readonly sounds: readonly string[]
  readonly words: readonly Word[]
  readonly spelling: string
}

// Deliberate sound families rather than a spelling heuristic. For instance,
// sheep starts with sh, not s, and chick ends with the single sound /k/.
const family = (spelling: string, sounds: string, ...words: [Word, Word, ...Word[]]): Family =>
  ({ spelling, sounds: sounds.split(' '), words })
export const families: Record<Mode, readonly Family[]> = {
  first: [
    family('s', 's', 'sun', 'sock', 'soap', 'spoon', 'star', 'swing', 'snail', 'snake', 'stick'),
    family('m', 'm', 'moon', 'mouse', 'milk', 'mug', 'mail', 'map'),
    family('b', 'b', 'bat', 'boat', 'bee', 'box', 'bell', 'bus', 'bone', 'boot', 'bear', 'ball', 'bed', 'bun', 'bug', 'bin', 'brush', 'brick'),
    family('f', 'f', 'fish', 'fan', 'fox', 'frog'),
    family('p', 'p', 'pig', 'pen', 'pin', 'pan', 'pear', 'pail', 'plum', 'plane'),
    family('h', 'h', 'hat', 'hen', 'house', 'ham'),
    family('c', 'k', 'cat', 'car', 'coat', 'cake', 'can', 'cap', 'clock', 'crab', 'key', 'kite', 'king'),
    family('d', 'd', 'dog', 'dish', 'duck', 'drum'),
    family('t', 't', 'tent', 'tap', 'tail', 'tub', 'tree', 'truck', 'train'),
    family('l', 'l', 'log', 'lock', 'leaf'),
    family('r', 'r', 'ring', 'rat', 'rain', 'run', 'rug', 'ram', 'rock'),
    family('sh', 'sh', 'sheep', 'shark', 'shell'),
    family('ch', 'ch', 'chick', 'chair', 'cheese', 'cherry'),
    family('j', 'j', 'jar', 'jeep', 'jug'),
    family('w', 'w', 'wig', 'well', 'wing', 'whale'),
  ],
  last: [
    family('t', 't', 'hat', 'bat', 'cat', 'rat', 'boat', 'goat', 'coat', 'boot', 'nest', 'tent'),
    family('n', 'n', 'van', 'hen', 'sun', 'moon', 'pan', 'can', 'fan', 'bun', 'pen', 'pin', 'bin', 'spoon', 'run', 'train', 'rain'),
    family('ck', 'k', 'sock', 'rock', 'clock', 'lock', 'duck', 'truck', 'chick', 'brick', 'stick'),
    family('p', 'p', 'map', 'tap', 'cap', 'sheep', 'jeep', 'soap'),
    family('g', 'g', 'dog', 'frog', 'log', 'pig', 'wig', 'bug', 'rug', 'mug', 'jug'),
    family('l', 'l', 'snail', 'tail', 'mail', 'pail', 'bell', 'well', 'shell', 'ball'),
    family('s', 's', 'bus', 'house', 'mouse'),
    family('m', 'm', 'drum', 'plum', 'ham', 'ram'),
    family('sh', 'sh', 'dish', 'fish', 'brush'),
    family('ng', 'ng', 'king', 'ring', 'swing', 'wing'),
  ],
  rhyme: [
    family('at', 'a t', 'cat', 'hat', 'bat', 'rat'),
    family('an', 'a n', 'pan', 'van', 'fan', 'can'),
    family('og', 'o g', 'dog', 'log', 'frog'),
    family('ock', 'o k', 'sock', 'rock', 'clock', 'lock'),
    family('oat', 'oa t', 'boat', 'goat', 'coat'),
    family('ar', 'ar', 'star', 'car', 'jar'),
    family('ing', 'i ng', 'ring', 'wing', 'king', 'swing'),
    family('ug', 'u g', 'mug', 'jug', 'bug', 'rug'),
    family('ail', 'ai l', 'snail', 'mail', 'tail', 'pail', 'whale'),
    family('ell', 'e l', 'bell', 'shell', 'well'),
    family('ap', 'a p', 'cap', 'map', 'tap'),
    family('un', 'u n', 'sun', 'bun', 'run'),
    family('ick', 'i k', 'chick', 'brick', 'stick'),
    family('oon', 'oo n', 'moon', 'spoon'),
    family('eep', 'ee p', 'sheep', 'jeep'),
    family('ish', 'i sh', 'fish', 'dish'),
    family('uck', 'u k', 'duck', 'truck'),
    family('en', 'e n', 'hen', 'pen'),
    family('in', 'i n', 'pin', 'bin'),
    family('ain', 'ai n', 'train', 'rain', 'plane'),
    family('ee', 'ee', 'bee', 'tree', 'key'),
    family('ake', 'ai k', 'cake', 'snake'),
    family('ouse', 'ou s', 'mouse', 'house'),
    family('ig', 'i g', 'pig', 'wig'),
    family('ox', 'o k s', 'box', 'fox'),
    family('am', 'a m', 'ham', 'ram'),
    family('um', 'u m', 'drum', 'plum'),
  ],
}

const alternatives: Record<Mode, Partial<Record<Word, string>>> = {
  first: { key: 'k', kite: 'k', king: 'k', whale: 'wh' },
  last: { bell: 'll', well: 'll', shell: 'll', ball: 'll', house: 'se', mouse: 'se' },
  rhyme: { plane: 'ane', key: 'ey', whale: 'ale' },
}

export const familyFor = (mode: Mode, word: Word) => families[mode].find(f => f.words.includes(word))!

export const focusParts = (mode: Mode, word: Word) => {
  const { spelling: letters, sounds } = familyFor(mode, word)
  const spelling = alternatives[mode][word] ?? letters
  const start = mode === 'first' ? 0 : word.length - spelling.length
  return { before: word.slice(0, start), highlight: spelling, after: word.slice(start + spelling.length), sounds }
}

export const Meal = S.Struct({
  mode: Mode, puppets: S.Array(Word), snacks: S.Array(Word),
})
export type Meal = typeof Meal.Type
export const firstMeal: Meal = { mode: 'first', puppets: ['sun', 'moon'], snacks: ['milk', 'sock', 'soap', 'mouse'] }

export const matches = (meal: Meal, snack: number, puppet: number) =>
  familyFor(meal.mode, meal.snacks[snack]!) === familyFor(meal.mode, meal.puppets[puppet]!)
export const servings = (meal: Meal, puppet: number) =>
  meal.snacks.flatMap((_, index) => matches(meal, index, puppet) ? [index] : [])

// Start with a visible spelling match. Later, deliberately offer other
// spellings of the same sound without making two puppets sound alike.
export const deal = (mode: Mode, streak: number, sample: number, previous: Meal): Meal => {
  let seed = Math.floor(sample * 0x100000000)
  const shuffled = <T>(values: readonly T[]) => {
    const items = [...values]
    for (let i = items.length - 1; i > 0; i--) {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
      const j = Math.floor(seed / 0x100000000 * (i + 1))
      const temp = items[i]!
      items[i] = items[j]!
      items[j] = temp
    }
    return items
  }
  const previousSounds = previous.puppets.map(w => familyFor(previous.mode, w).sounds.join(' '))
  const used = new Set(mode === previous.mode ? previousSounds : [])
  const puppets: Word[] = []
  const snacks: Word[] = []
  const count = streak >= 2 ? 3 : 2
  for (const group of shuffled(families[mode])) {
    const key = group.sounds.join(' ')
    if (used.has(key)) continue
    const words = shuffled(group.words)
    const anchor = words[0]!
    const spelling = focusParts(mode, anchor).highlight
    const same = words.slice(1).filter(w => focusParts(mode, w).highlight === spelling)
    const others = words.slice(1).filter(w => focusParts(mode, w).highlight !== spelling)
    if (streak < 2 && !same.length) continue
    used.add(key)
    puppets.push(anchor)
    snacks.push(...(streak < 2 ? same : [...others, ...same]).slice(0, streak === 0 ? 1 : 2))
    if (puppets.length === count) break
  }
  return { mode, puppets, snacks: shuffled(snacks) }
}
