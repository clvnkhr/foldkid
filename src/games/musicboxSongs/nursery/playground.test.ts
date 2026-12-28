import { describe, expect, it } from 'vitest'
import { arrangeScore } from '../score'
import { playground } from './playground'

const song = (id: string) => arrangeScore(playground.find(score => score.id === id)!)

describe('Music Box playground songs', () => {
  it('provides complete vocal phrases and matching harmonies for each game', () => {
    expect(playground).toHaveLength(19)
    for (const score of playground) {
      const { notes, lyrics, pulses } = arrangeScore(score)
      const sung = new Set(notes.filter(n => n.pitch).map(n => n.lyric))
      expect([...sung], score.id).toEqual(lyrics.flatMap((line, i) => line ? [i] : []))
      const last = pulses!.at(-1)!
      expect(last.at + last.dur, score.id).toBe(notes.reduce((beats, note) => beats + note.dur, 0))
    }
  })

  it('keeps the Farmer pickup and carries the chain all the way to the cheese', () => {
    const { notes, lyrics, drums } = song('playFarmer')
    expect(lyrics.at(-1)).toBe('The cheese stands alone.')
    expect(lyrics.filter(line => line.startsWith('Heigh-ho'))).toHaveLength(9)
    expect(notes.slice(0, 3).map(n => [n.pitch, n.dur])).toEqual([['C4', 1], ['F4', 0.75], ['F4', 0.25]])
    expect(drums.filter(d => d.at % 16 === 1 && d.kind === 'kick')).toHaveLength(9)
  })

  it('gives both pops a short high note and a full beat of silence', () => {
    const { notes, lyrics } = song('playWeasel')
    for (const i of [3, 7]) {
      expect(lyrics[i]).toBe('Pop goes the weasel!')
      expect(notes.filter(n => n.lyric === i).slice(0, 2).map(n => [n.pitch, n.dur]))
        .toEqual([['E5', 0.5], ['', 1]])
    }
  })

  it('switches to compound time for each round of Looby Loo', () => {
    const { drums } = song('playLooby')
    for (let round = 0; round < 6; round++) {
      const offset = round * 44
      expect(drums.filter(d => d.at >= offset + 18 && d.at <= offset + 23).map(d => d.at - offset))
        .toEqual([18, 19, 20, 21.5, 23])
    }
  })

  it('uses the duck captain’s separate final ending', () => {
    const { notes } = song('playDuckDance')
    const ending = (line: number) => notes.filter(n => n.lyric === line).map(n => n.pitch)
    expect(ending(3)).toEqual(ending(7))
    expect(ending(7)).toEqual(ending(11))
    expect(ending(15)).toEqual(['G4', 'A4', 'A4', 'G4', 'F4', 'F4'])
  })
})
