import { describe, expect, it } from 'vitest'
import { classics } from './classics'
import { arrangeCarol } from './score'

const tune = (id: string) => arrangeCarol(classics.find(score => score.id === id)!)

describe('Christmas carol melodies', () => {
  it('preserves the dotted rocking rhythm of Silent Night through all three verses', () => {
    const { notes, lyrics, drums } = tune('silentNight')
    expect(notes.slice(0, 4).map(n => [n.pitch, n.dur])).toEqual([
      ['G4', 0.75], ['A4', 0.25], ['G4', 0.5], ['E4', 1.5],
    ])
    expect(drums.slice(0, 4).map(hit => hit.at)).toEqual([0, 1.5, 3, 4.5])
    expect(lyrics.filter(line => line === 'Silent night, holy night!')).toHaveLength(3)
    expect(lyrics.at(-1)).toBe('Jesus, Lord, at thy birth.')
  })

  it('keeps both extended Glorias and resolves the second one to F in every verse', () => {
    const { notes, lyrics } = tune('angelsWeHaveHeard')
    const glorias = lyrics.flatMap((line, i) => line === 'Gloria' ? [i] : [])
    expect(glorias).toHaveLength(8)
    for (const [index, line] of glorias.entries()) {
      const melisma = notes.filter(n => n.lyric === line)
      expect(melisma.reduce((beats, n) => beats + n.dur, 0)).toBe(16)
      expect(melisma.filter(n => n.dur === 2).map(n => n.pitch)).toEqual(['C5', 'A#4', 'A4', 'C4'])
      const ending = notes.filter(n => n.lyric === line + 1).at(-1)
      expect(ending?.pitch).toBe(index % 2 ? 'F4' : '')
    }
  })

  it('keeps Greensleeves’ minor opening turn and raised notes at the cadence', () => {
    const { notes } = tune('whatChildIsThis')
    expect(notes.slice(0, 6).map(n => n.pitch)).toEqual(['E4', 'G4', 'A4', 'B4', 'C5', 'B4'])
    expect(notes.filter(n => n.lyric === 3).slice(-5).map(n => n.pitch))
      .toEqual(['D#4', 'C#4', 'D#4', 'E4', 'E4'])
  })

  it('returns to the Ukrainian swallow call after the rising scale in Shchedryk', () => {
    const { notes, lyrics } = tune('shchedryk')
    expect(lyrics[0]).toBe('Щедрик, щедрик, щедрівочка,')
    expect(lyrics).toHaveLength(14)
    const call = [['A#4', 1], ['A4', 0.5], ['A#4', 0.5], ['G4', 1]]
    expect(notes.slice(0, 4).map(n => [n.pitch, n.dur])).toEqual(call)
    expect(notes.filter(n => n.lyric === 10).slice(0, 6).map(n => n.pitch))
      .toEqual(['D4', 'E4', 'F#4', 'G4', 'A4', 'A#4'])
    expect(notes.slice(-4).map(n => [n.pitch, n.dur])).toEqual(call)
  })
})
