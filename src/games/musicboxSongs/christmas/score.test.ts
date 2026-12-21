import { describe, expect, it } from 'vitest'
import { carols } from './collections'
import { arrangeCarol } from './score'

describe('Christmas scores', () => {
  it('keeps each arrangement distinct and synchronizes every sung or instrumental line', () => {
    expect(carols.filter(score => score.verses.length)).toHaveLength(47)
    const melodies = new Set<string>()
    for (const score of carols) {
      const song = arrangeCarol(score)
      const melody = song.notes.map(n => n.pitch).join(',')
      expect(melodies.has(melody), score.id).toBe(false)
      melodies.add(melody)
      const played = new Set(song.notes.map(n => n.lyric))
      const lines = song.lyrics.flatMap((line, i) => line.trim() ? [i] : [])
      expect([...played], score.id).toEqual(lines)
      expect(song.notes.every(note => note.pitch || note.dur * 60 / score.bpm <= 2), score.id).toBe(true)
      if (song.instrumental) {
        expect(song.lyrics.join(' '), score.id).toBe(song.notes.map(n => n.pitch).filter(Boolean).join(' '))
      }
    }
  })

  it('uses three dotted beats for the 9/8 bar of the Sussex Carol', () => {
    const sussex = carols.find(score => score.id === 'carolTheSussexCarol')!
    const { drums } = arrangeCarol(sussex)
    expect(drums.filter(d => d.at >= 33.5 && d.at <= 38).map(d => [d.at, d.kind])).toEqual([
      [33.5, 'kick'], [35, 'hatClosed'], [36.5, 'hatClosed'], [38, 'kick'],
    ])
  })

  it('rejects invalid pitch names, missing beats, mismatched lines and unordered meter changes', () => {
    const score = carols[0]!
    expect(() => arrangeCarol({ ...score, melody: ['H4'] })).toThrow('Unknown score pitch')
    expect(() => arrangeCarol({ ...score, chords: 'G:1' })).toThrow('Incomplete score')
    expect(() => arrangeCarol({ ...score, verses: [['one']] })).toThrow('Incomplete score')
    expect(() => arrangeCarol({ ...score, meterChanges: [[8, 3], [4, 4]] })).toThrow('Invalid meter change')
  })
})
