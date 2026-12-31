import { describe, expect, it } from 'vitest'
import { Mode, deal, families, familyFor, firstMeal, focusParts, matches, pictures, servings } from './soundSnacksDomain'

describe('Sound Snacks English picture bank', () => {
  it('aligns each picture with the right grapheme and isolated recording, including digraphs', () => {
    expect(new Set(pictures).size).toBe(96)
    const covered = new Set<string>()
    for (const mode of Mode.literals) {
      const used = new Set<string>()
      for (const family of families[mode]) {
        expect(family.words.length).toBeGreaterThanOrEqual(2)
        for (const word of family.words) {
          expect(used.has(word)).toBe(false)
          used.add(word)
          covered.add(word)
          const { before, highlight, after, sounds } = focusParts(mode, word)
          expect(before + highlight + after).toBe(word)
          expect(mode === 'first' ? before : after).toBe('')
          expect(highlight.length).toBeGreaterThan(0)
          expect(sounds).toEqual(family.sounds)
        }
      }
    }
    expect(pictures.filter(word => !covered.has(word))).toEqual([])
    expect(focusParts('first', 'sheep')).toEqual({ before: '', highlight: 'sh', after: 'eep', sounds: ['sh'] })
    expect(focusParts('first', 'whale')).toMatchObject({ highlight: 'wh', sounds: ['w'] })
    expect(focusParts('first', 'chick')).toMatchObject({ highlight: 'ch', sounds: ['ch'] })
    expect(focusParts('last', 'chick')).toMatchObject({ highlight: 'ck', sounds: ['k'] })
    expect(focusParts('rhyme', 'box')).toMatchObject({ highlight: 'ox', sounds: ['o', 'k', 's'] })
    expect(focusParts('rhyme', 'swing')).toMatchObject({ highlight: 'ing', sounds: ['i', 'ng'] })
    expect(focusParts('rhyme', 'whale')).toMatchObject({ highlight: 'ale', sounds: ['ai', 'l'] })
    expect(familyFor('first', 'cat')).toBe(familyFor('first', 'kite'))
    expect(familyFor('rhyme', 'train')).toBe(familyFor('rhyme', 'plane'))
    expect(familyFor('last', 'tail')).toBe(familyFor('last', 'bell'))
  })

  it.each(Mode.literals)('always has one unambiguous answer by ear for %s', mode => {
    const seen = new Set<string>()
    let alternatives = 0
    let previous = firstMeal
    for (let i = 0; i < 180; i++) {
      const sample = i * .41421356 % 1
      const streak = i % 4
      const tray = deal(mode, streak, sample, previous)
      expect(tray).toEqual(deal(mode, streak, sample, previous))
      expect(tray.puppets).toHaveLength(streak < 2 ? 2 : 3)
      const all = [...tray.puppets, ...tray.snacks]
      all.forEach(word => seen.add(word))
      expect(new Set(all).size).toBe(all.length)
      const sounds = tray.puppets.map(word => familyFor(mode, word).sounds.join(' '))
      expect(new Set(sounds).size).toBe(sounds.length)
      if (previous.mode === mode) {
        expect(previous.puppets.every(w => !sounds.includes(familyFor(mode, w).sounds.join(' ')))).toBe(true)
      }
      for (const [index, word] of tray.snacks.entries()) {
        const answer = sounds.indexOf(familyFor(mode, word).sounds.join(' '))
        expect(answer).toBeGreaterThanOrEqual(0)
        if (focusParts(mode, tray.puppets[answer]!).highlight !== focusParts(mode, word).highlight) {
          expect(streak).toBeGreaterThanOrEqual(2)
          alternatives++
        }
        expect(tray.puppets.map((_, p) => matches(tray, index, p))).toEqual(sounds.map((_, p) => p === answer))
      }
      for (const puppet of tray.puppets.keys()) {
        expect([1, streak ? 2 : 1]).toContain(servings(tray, puppet).length)
      }
      previous = tray
    }
    expect(seen).toEqual(new Set(families[mode].flatMap(f => f.words)))
    expect(alternatives).toBeGreaterThan(0)
  })
})
