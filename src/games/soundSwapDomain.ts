import { fourSoundWords, fiveSoundWords } from './soundSwapLong'
import { threeSoundWords } from './soundSwapThree'

export const vowels = ['a', 'e', 'i', 'o', 'u', 'ai', 'ee', 'oa', 'oo', 'ar', 'or', 'er', 'ou', 'oi', 'igh']
export const phones = [...vowels, 'b', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'y', 'z', 'sh', 'ch', 'th', 'ng']
const equivalents: Record<string, string> = {
  c: 'k', ck: 'k', ff: 'f', ph: 'f', ll: 'l', ss: 's', zz: 'z', wh: 'w', tch: 'ch', dge: 'j',
  ay: 'ai', ea: 'ee', ir: 'er', ur: 'er', ow: 'ou', oy: 'oi',
}
const phoneme = (part: string, i: number, parts: string[]) =>
  part === 'n' && ['k', 'c'].includes(parts[i + 1] ?? '') ? 'ng' : equivalents[part] ?? part

export interface Word {
  readonly text: string
  readonly parts: readonly string[]
  readonly sounds: readonly string[]
  readonly picture: string
  readonly reels: readonly (readonly string[])[]
}

const rows = [threeSoundWords, fourSoundWords, fiveSoundWords]
export const vocabulary = rows.flatMap((data, group) => data.trim().split(/\n+/).map(line => {
  const tokens = line.trim().split(/\s+/)
  const parts = tokens.slice(0, group + 3)
  return { text: parts.join(''), parts, sounds: parts.map(phoneme), picture: tokens[group + 3] ?? '',
    reels: parts.map((): string[] => []) }
}))

// Index by every spelling with one slot blank. A move must also change exactly
// that phoneme (e.g. swapping the k in bank for d changes the n sound too).
const indexWords = () => {
  const buckets = new Map<string, typeof vocabulary>()
  for (const word of vocabulary) {
    word.parts.forEach((_, slot) => {
      const pattern = word.parts.map((part, i) => i === slot ? '_' : part).join(' ')
      const matches = buckets.get(pattern) ?? []
      for (const match of matches) {
        if (!word.sounds.every((sound, i) => (sound !== match.sounds[i]) === (i === slot))) continue
        word.reels[slot]!.push(match.text)
        match.reels[slot]!.push(word.text)
      }
      matches.push(word)
      buckets.set(pattern, matches)
    })
  }
  for (const word of vocabulary) for (const reel of word.reels) reel.sort()
  return new Map(vocabulary.map(word => [word.text, word]))
}
const words: ReadonlyMap<string, Word> = indexWords()
export const wordFor = (text: string): Word => words.get(text)!

// Order by the letters on the reel: s precedes sh even though ship sorts before sip.
export const wheelWords = (word: Word, slot: number, hint?: string): readonly string[] => {
  const replacements = word.reels[slot]
  if (!replacements?.length) return [word.text]
  const sorted = [word.text, ...replacements].sort((a, b) => {
    const left = wordFor(a).parts[slot]!
    const right = wordFor(b).parts[slot]!
    return left < right ? -1 : left > right ? 1 : 0
  })
  const current = sorted.indexOf(word.text)
  const wheel = [...sorted.slice(current), ...sorted.slice(0, current)]
  if (hint) {
    const position = wheel.indexOf(hint)
    if (position > 1 && position < wheel.length - 1) {
      return [word.text, hint, ...wheel.slice(1, position), ...wheel.slice(position + 1)]
    }
  }
  return wheel
}

export const wheelAt = (wheel: readonly string[], offset: number): string =>
  wheel.at(offset % wheel.length)!

// Breadth-first search keeps hints solvable even after the child takes a detour.
const paths = (from: string, until?: string) => {
  const reached = new Map<string, string[]>([[from, []]])
  if (from === until) return reached
  for (const [text, path] of reached) {
    for (const reel of wordFor(text).reels) for (const next of reel) {
      if (reached.has(next)) continue
      reached.set(next, [...path, next])
      if (next === until) return reached
    }
  }
  return reached
}
export const route = (from: string, target: string) => paths(from, target).get(target)

const pick = <A>(values: readonly A[], sample: number): A => values[Math.floor(sample * values.length)]!
const firstGoals = ['dot', 'shot', 'shop', 'ship', 'zip']
export const newRoute = (from: string, sample: number, stars: number, recent: readonly string[], opening: boolean) => {
  const options = paths(from)
  options.delete(from)
  const example = firstGoals[stars]
  if (opening && example && options.has(example)) return options.get(example)!
  const all = Array.from(options.values())
  const nearby = all.filter(path => path.length <= 2 + Math.min(3, Math.floor(stars / 3)))
  const fresh = nearby.filter(path => !recent.includes(path.at(-1)!))
  const pool = fresh.length ? fresh : nearby
  const illustrated = pool.filter(path => wordFor(path.at(-1)!).picture)
  const goals = illustrated.length ? illustrated : pool
  const longer = goals.filter(path => path.length >= Math.min(3, 1 + Math.floor(stars / 3)))
  return pick(longer.length ? longer : goals, sample)
}
