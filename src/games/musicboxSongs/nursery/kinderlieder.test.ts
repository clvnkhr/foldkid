import { describe, expect, it } from 'vitest'
import { arrangeScore } from '../score'
import { kinderlieder } from './kinderlieder'

const song = (id: string) => arrangeScore(kinderlieder.find(score => score.id === id)!)

describe('Kinderlieder', () => {
  it('keeps the five-bar duckling tune and repeats its answer in every verse', () => {
    const { notes, lyrics } = song('kinderEntchen')
    expect(notes.reduce((sum, n) => sum + n.dur, 0)).toBe(60)
    for (const line of [1, 7, 13]) {
      expect(lyrics[line]).toBe(lyrics[line + 1])
      const phrase = notes.filter(n => n.lyric === line).map(n => [n.pitch, n.dur])
      expect(phrase).toEqual([['A4', 0.5], ['A4', 0.5], ['A4', 0.5], ['A4', 0.5], ['G4', 2]])
      expect(notes.filter(n => n.lyric === line + 1).map(n => [n.pitch, n.dur])).toEqual(phrase)
    }
  })

  it('switches the dancing answer to duple time and returns to triple time on each question', () => {
    const { drums } = song('kinderTanzen')
    for (const offset of [0, 36, 72]) {
      expect(drums.filter(d => d.kind === 'kick' && d.at >= offset && d.at < offset + 36)
        .map(d => d.at - offset)).toEqual([0, 3, 6, 9, 12, 15, 18, 21, 24, 26, 28, 30, 32, 34])
    }
  })

  it('lets each pair of opening notes precede the downbeat in the Brahms lullaby', () => {
    const { notes, pulses, drums } = song('kinderGutenAbend')
    expect(notes.slice(0, 3).map(n => [n.pitch, n.dur])).toEqual([['F#4', 0.5], ['F#4', 0.5], ['A4', 1.5]])
    expect(pulses?.[0]).toMatchObject({ at: 1, bass: 'D2' })
    expect(drums.filter(d => d.at >= 48).slice(0, 2).map(d => d.at)).toEqual([49, 50])
  })

  it('keeps the three clap pairs on one line and the mill in compound time', () => {
    const { notes, drums } = song('kinderMuehle')
    expect(drums.slice(0, 3).map(d => d.at)).toEqual([0.5, 2, 3.5])
    for (const line of [4, 10, 16]) {
      expect(notes.filter(note => note.lyric === line && note.pitch).map(note => note.pitch))
        .toEqual(['C5', 'A4', 'A4', 'G4', 'G4', 'F4'])
    }
  })

  it('sets every verse to the same complete cycle and assigns each line at least one note', () => {
    for (const score of kinderlieder) {
      const { notes, lyrics } = arrangeScore(score)
      const bars = notes.reduce((sum, n) => sum + n.dur, 0) / score.verses.length / (score.meter === 6 ? 3 : score.meter)
      expect(Number.isInteger(bars), score.id).toBe(true)
      expect([...new Set(notes.filter(n => n.pitch).map(n => n.lyric))], score.id)
        .toEqual(lyrics.flatMap((line, i) => line.trim() ? [i] : []))
    }
  })
})
