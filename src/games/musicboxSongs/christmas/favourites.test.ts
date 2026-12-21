import { describe, expect, it } from 'vitest'
import { favourites } from './favourites'
import { arrangeCarol } from './score'

const tune = (id: string) => arrangeCarol(favourites.find(score => score.id === id)!)

describe('Christmas sing-alongs', () => {
  it('leads from the Jingle Bells verse into two calls with different endings', () => {
    const { notes, lyrics } = tune('jingleBells')
    const phrase = (line: number) => notes.filter(n => n.lyric === line).map(n => [n.pitch, n.dur])
    expect(phrase(0)).toEqual([['G3', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['G3', 3]])
    expect(phrase(7)).toEqual([
      ['G4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['C4', 2], ['G4', 2],
    ])
    expect(phrase(8)).toEqual([['E4', 1], ['E4', 1], ['E4', 2], ['E4', 1], ['E4', 1], ['E4', 2]])
    expect(phrase(12)).toEqual(phrase(8))
    expect(phrase(11).slice(-2)).toEqual([['D4', 2], ['G4', 2]])
    expect(phrase(15).slice(-2)).toEqual([['C4', 3], ['', 1]])
    expect(lyrics.filter(line => line === 'Jingle bells, jingle bells,')).toHaveLength(8)
    expect(notes.reduce((sum, n) => sum + n.dur, 0)).toBe(4 * 128)
  })

  it('adds a gift each day, then sings every earlier gift in descending order', () => {
    const { lyrics, notes } = tune('twelveDays')
    const gifts = [
      'Twelve drummers drumming,', 'Eleven pipers piping,', 'Ten lords a-leaping,',
      'Nine ladies dancing,', 'Eight maids a-milking,', 'Seven swans a-swimming,',
      'Six geese a-laying,', 'Five gold rings!', 'Four calling birds,',
      'Three French hens,', 'Two turtle doves,', 'And a partridge in a pear tree.',
    ]
    const lengths = [16, 20, 23, 26, 34, 37, 40, 43, 46, 49, 52, 56]
    let start = 0
    for (const [index, beats] of lengths.entries()) {
      const end = start + 2 + index + 1
      expect(lyrics[start]).toMatch(/^On the .* day of Christmas,$/)
      expect(lyrics.slice(start + 2, end)).toEqual(index ? gifts.slice(-index - 1) : ['A partridge in a pear tree.'])
      const verse = notes.filter(n => n.lyric! >= start && n.lyric! < end)
      expect(verse.reduce((sum, n) => sum + n.dur, 0)).toBe(beats)
      start = end
    }
    expect(start).toBe(lyrics.length)
    const gold = lyrics.indexOf('Five gold rings!')
    expect(notes.filter(n => n.lyric === gold).map(n => [n.pitch, n.dur])).toEqual([
      ['C5', 2], ['D5', 0.5], ['B4', 1.5], ['C5', 4],
    ])
  })

  it('switches from the wassail’s lilt to the steady refrain at the same beat each verse', () => {
    const { drums } = tune('wassailing')
    for (const offset of [0, 69, 138, 207, 276]) {
      expect(drums.filter(hit => hit.at >= offset + 18 && hit.at < offset + 25)
        .map(hit => hit.at - offset)).toEqual([18, 19.5, 21, 22, 23, 24])
    }
  })
})
