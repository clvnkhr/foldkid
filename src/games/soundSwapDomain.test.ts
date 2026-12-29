import { describe, expect, it } from 'vitest'
import { newRoute, phones, route, vocabulary, vowels, wheelAt, wheelWords, type Word, wordFor } from './soundSwapDomain'
import { fiveSoundWords, fourSoundWords } from './soundSwapLong'
import { threeSoundWords } from './soundSwapThree'

describe('Sound Swap catalogue', () => {
  it('has hundreds of distinct one-vowel words per size, with no stray letters or extra columns', () => {
    expect(new Set(vocabulary.map(word => word.text)).size).toBe(vocabulary.length)
    const segmenter = new Intl.Segmenter('en')
    for (const [index, source] of [threeSoundWords, fourSoundWords, fiveSoundWords].entries()) {
      const words = vocabulary.filter(word => word.parts.length === index + 3)
      expect(words.length).toBeGreaterThanOrEqual(300)
      expect(words.map(word => [...word.parts, word.picture].join(' ').trim())).toEqual(source.trim().split('\n'))
      for (const word of words) {
        expect(word.text).toMatch(/^[a-z]+$/)
        expect(word.sounds.filter(sound => vowels.includes(sound)), word.text).toHaveLength(1)
        expect(word.sounds.every(sound => phones.includes(sound)), word.text).toBe(true)
        if (word.picture) {
          expect(word.picture, word.text).toMatch(/\p{Extended_Pictographic}/u)
          expect([...segmenter.segment(word.picture)], word.text).toHaveLength(1)
        }
      }
    }
  })

  it('counts playable words and distinct pairs rather than input lines', () => {
    const playable = vocabulary.filter(entry => entry.reels.some(reel => reel.length > 0))
    expect(playable).toHaveLength(1692)
    expect(playable).toHaveLength(vocabulary.length)
    const edges = playable.reduce((total, entry) => total + entry.reels.flat().length, 0)
    expect(edges / 2).toBe(5834)
  })

  it('keeps digraphs, trigraphs and equivalent spellings on single reels', () => {
    expect(wordFor('ship').parts).toEqual(['sh', 'i', 'p'])
    expect(wordFor('badge').sounds).toEqual(['b', 'a', 'j'])
    expect(wordFor('bright').parts).toEqual(['b', 'r', 'igh', 't'])
    expect(wordFor('drink').sounds).toEqual(['d', 'r', 'i', 'ng', 'k'])
    expect(wordFor('creak').sounds).toEqual(wordFor('creek').sounds)
    expect(wordFor('creak').reels[2]).not.toContain('creek')
    // Swapping k for d here would also change the preceding nasal.
    expect(wordFor('bank').reels[3]).not.toContain('band')
  })

  it('offers exactly the swaps changing one spelling and one sound in the same slot', () => {
    // Check word pairs directly, independently of the production wildcard index.
    for (const word of vocabulary) {
      const expected = word.parts.map((): string[] => [])
      for (const other of vocabulary) {
        if (word.parts.length !== other.parts.length) continue
        const slot = word.parts.findIndex((part, i) => part !== other.parts[i])
        if (slot < 0 || word.sounds[slot] === other.sounds[slot]) continue
        if (word.parts.every((part, i) => i === slot ||
          (part === other.parts[i] && word.sounds[i] === other.sounds[i]))) expected[slot]!.push(other.text)
      }
      expect(word.reels.map(reel => [...reel].sort()), word.text).toEqual(expected.map(reel => reel.sort()))
    }
  })
})

describe('Sound Swap wheels', () => {
  it('puts the current word at zero and wraps in both directions through multiple turns', () => {
    const wheel = wheelWords(wordFor('cot'), 0)
    expect(wheel).toEqual(['cot', 'dot', 'got', 'hot', 'jot', 'lot', 'not', 'pot', 'rot', 'shot', 'tot', 'bot'])
    for (const turns of [-5, -1, 0, 1, 5]) {
      const start = turns * wheel.length
      expect(wheelAt(wheel, start - 1)).toBe('bot')
      expect(wheelAt(wheel, start)).toBe('cot')
      expect(wheelAt(wheel, start + 1)).toBe('dot')
    }
  })

  it('orders the actual graphemes, including when one is a prefix of another', () => {
    expect(wheelWords(wordFor('cot'), 1)).toEqual(['cot', 'coat', 'coot', 'cut', 'cat', 'cart'])
    expect(wheelAt(wheelWords(wordFor('ship'), 0), -1)).toBe('sip')
    expect(wheelAt(wheelWords(wordFor('sip'), 0), 1)).toBe('ship')
  })

  it('moves only a hidden legal hint next to the current word without changing future spins', () => {
    const word = wordFor('cot')
    const original = [...word.reels[0]!]
    const normal = wheelWords(word, 0)
    expect(wheelWords(word, 0, 'shot')).toEqual(['cot', 'shot', ...normal.slice(1).filter(text => text !== 'shot')])
    for (const hint of ['dot', 'bot', 'cot', 'cat', 'missing']) expect(wheelWords(word, 0, hint)).toEqual(normal)
    expect(wheelWords(word, 0)).toEqual(normal)
    expect(word.reels[0]).toEqual(original)
  })

  it('leaves locked or unavailable slots stationary and supports a single replacement', () => {
    for (const slot of [0, -1, 4, .5, NaN]) {
      const wheel = wheelWords(wordFor('frog'), slot, 'frock')
      expect(wheel).toEqual(['frog'])
      expect(wheelAt(wheel, -3)).toBe('frog')
    }
    const pair = wheelWords(wordFor('stamp'), 1, 'scamp')
    expect(pair).toEqual(['stamp', 'scamp'])
    expect(wheelAt(pair, -1)).toBe(wheelAt(pair, 1))
  })

  it('includes each available swap exactly once in circular alphabetic order across all sizes', () => {
    for (const word of vocabulary) {
      for (const [slot, reel] of word.reels.entries()) {
        const wheel = wheelWords(word, slot)
        expect(wheel[0]).toBe(word.text)
        expect(wheel.slice(1).sort()).toEqual([...reel].sort())
        const letters = wheel.map(text => wordFor(text).parts[slot]!)
        const wraps = letters.filter((part, i) => part > wheelAt(letters, i + 1))
        expect(wraps, word.text).toHaveLength(reel.length ? 1 : 0)
      }
    }
  })
})

describe('Sound Swap paths', () => {
  it('introduces the example chain through five legal single swaps', () => {
    let from = 'cot'
    for (const [stars, goal] of ['dot', 'shot', 'shop', 'ship', 'zip'].entries()) {
      expect(newRoute(from, .75, stars, [], true)).toEqual([goal])
      expect(wordFor(from).reels.flat()).toContain(goal)
      from = goal
    }
  })

  it('finds a shortest hint after a detour and distinguishes solved and unreachable goals', () => {
    expect(wordFor('shop').reels[0]).toContain('chop')
    expect(route('chop', 'ship')).toHaveLength(2)
    expect(route('ship', 'ship')).toEqual([])
    expect(route('ship', 'frog')).toBeUndefined()
    expect(route('frog', 'bank')).toBeUndefined()
  })

  it('can reach a pictured goal within two moves from every starting word', () => {
    for (const word of vocabulary) {
      const path = newRoute(word.text, .5, 0, [], false)
      expect(path.length, word.text).toBeGreaterThan(0)
      expect(path.length, word.text).toBeLessThanOrEqual(2)
      let from: Word = word
      for (const step of path) {
        expect(from.reels.flat(), from.text).toContain(step)
        from = wordFor(step)
      }
      expect(from.text).not.toBe(word.text)
      expect(from.picture, from.text).not.toBe('')
    }
  })

  it.each(['cot', 'frog', 'drink'])('varies reachable goals from %s and increases the challenge with stars', from => {
    for (const [stars, min, max] of [[0, 1, 2], [3, 2, 3], [6, 3, 4], [12, 3, 5]] as const) {
      const goals = new Set<string>()
      for (const sample of [0, .25, .5, .75, 1 - Number.EPSILON]) {
        const path = newRoute(from, sample, stars, [], false)
        expect(path.length).toBeGreaterThanOrEqual(min)
        expect(path.length).toBeLessThanOrEqual(max)
        const goal = path.at(-1)!
        expect(path).toEqual(route(from, goal))
        expect(wordFor(goal).picture).not.toBe('')
        goals.add(goal)
      }
      expect(goals.size).toBeGreaterThan(1)
    }
  })

  it('avoids recent goals when possible and still offers a path when all choices are recent', () => {
    const goal = newRoute('stamp', 0, 0, [], false).at(-1)!
    expect(newRoute('stamp', 0, 0, [goal], false).at(-1)).not.toBe(goal)
    const recent = vocabulary.map(word => word.text)
    const fallback = newRoute('stamp', 0, 0, recent, true)
    expect(fallback.length).toBeGreaterThan(0)
    expect(fallback).toEqual(route('stamp', fallback.at(-1)!))
  })
})
