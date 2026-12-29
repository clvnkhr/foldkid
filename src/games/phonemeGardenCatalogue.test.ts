import { describe, expect, it } from 'vitest'
import { gardens } from './phonemeGardenCatalogue'
import { phones } from './soundSwapDomain'

const flowers = gardens.flat()
const examplesFor = (id: string) => flowers.find(flower => flower.id === id)!.examples

describe('Phoneme Garden catalogue', () => {
  it('orders seven gardens of six distinct flowers from simple sounds to letter groups', () => {
    expect(gardens.map(page => page.map(flower => flower.id).join(' '))).toEqual([
      's a t p i n', 'm d g o c r', 'e u b f h l', 'j v w y z k',
      'sh ch th ng wh ck', 'ai ee igh oa oo aw', 'ar or er ou oi voiced-th',
    ])
    expect(new Set(flowers.map(flower => flower.id)).size).toBe(42)
  })

  it('uses all reel sounds plus aw and voiced th, sharing recordings across equivalent spellings', () => {
    expect(new Set(flowers.map(flower => flower.phone))).toEqual(new Set([...phones, 'aw', 'voiced-th']))
    const shared: Record<string, string> = { c: 'k', ck: 'k', wh: 'w' }
    for (const { id, label, phone } of flowers) {
      expect(label).toBe(id === 'voiced-th' ? 'th' : id)
      expect(phone).toBe(shared[id] ?? id)
    }
  })

  it('gives every flower three different short words and pictures with exact spelling highlights', () => {
    const segmenter = new Intl.Segmenter('en')
    for (const { id, label, examples } of flowers) {
      expect(examples, id).toHaveLength(3)
      expect(new Set(examples.map(example => example.word)).size, id).toBe(3)
      expect(new Set(examples.map(example => example.picture)).size, id).toBe(3)
      for (const { word, offset, picture } of examples) {
        expect(word).toMatch(/^[a-z]{2,7}$/)
        expect(offset, word).toBeGreaterThanOrEqual(0)
        expect(word.slice(offset, offset + label.length), word).toBe(label)
        expect(picture, word).toMatch(/\p{Extended_Pictographic}/u)
        expect([...segmenter.segment(picture)], word).toHaveLength(1)
      }
    }
  })

  it('starts with familiar picture words and highlights whole sounds at the start, middle or end', () => {
    expect(examplesFor('s')[0]).toEqual({ word: 'sun', picture: '☀️', offset: 0 })
    expect(examplesFor('a')[0]).toEqual({ word: 'apple', picture: '🍎', offset: 0 })
    expect(examplesFor('sh')[0]).toEqual({ word: 'ship', picture: '🚢', offset: 0 })
    expect(examplesFor('oo')[0]).toEqual({ word: 'moon', picture: '🌙', offset: 1 })
    expect(examplesFor('ee')[0]).toEqual({ word: 'bee', picture: '🐝', offset: 1 })
    expect(examplesFor('ng')[0]).toEqual({ word: 'ring', picture: '💍', offset: 2 })
    expect(examplesFor('igh')[2]).toEqual({ word: 'flight', picture: '✈️', offset: 2 })
  })

  it('keeps the two th sounds distinct using familiar body, bath and family words', () => {
    expect(examplesFor('th').map(example => example.word)).toEqual(['thumb', 'tooth', 'bath'])
    expect(examplesFor('voiced-th').map(example => example.word)).toEqual(['mother', 'father', 'feather'])
  })

  it('only reads words reviewed for young children, with no repeats across pages', () => {
    const reviewed = `
      ant bear bee cat chick deer dog duck fish fox frog goat horse insect koala lion mouse octopus
      ox pig rabbit seal shark sheep snail snake tiger turtle whale wolf zebra
      apple bread cake carrot cheese corn egg grapes juice lemon melon milk nut pear pizza
      arm bath father mother mouth nose thumb tooth draw loud point sing up yawn zap
      cloud dawn feather fern leaf moon nest night paw rain rainbow star sun tree tulip web wing
      boat bus car flight jet rocket ship train truck van wheel
      bag boot coat gloves hat jeans jersey ring shoe socks vest watch white yellow zip
      balloon bed bell chair coin cup drum fork gift horn house key kite light mermaid oil pin pot soap spoon violin yarn
    `.trim().split(/\s+/)
    expect(flowers.flatMap(flower => flower.examples.map(example => example.word)).sort()).toEqual(reviewed.sort())
  })
})
