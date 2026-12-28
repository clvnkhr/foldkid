import { describe, expect, it } from 'vitest'
import { arrangeScore } from '../score'
import { singalong } from './singalong'

const song = (id: string) => arrangeScore(singalong.find(s => s.id === id)!)

describe('Music Box family sing-alongs', () => {
  it('times all the words and finishes each tune with its accompaniment', () => {
    expect(singalong).toHaveLength(12)
    for (const score of singalong) {
      const { notes, lyrics, pulses } = arrangeScore(score)
      const sung = new Set(notes.filter(n => n.pitch).map(n => n.lyric))
      expect([...sung], score.id).toEqual(lyrics.flatMap((line, i) => line.trim() ? [i] : []))
      const final = pulses!.at(-1)!
      expect(final.at + final.dur, score.id).toBe(notes.reduce((total, n) => total + n.dur, 0))
    }
  })

  it('sings every letter once with all four short L-M-N-O notes and a three-syllable W', () => {
    const { lyrics, notes } = song('singAlphabet')
    expect(lyrics.slice(0, 4).join('').replace(/[^A-Z]/g, '')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ')
    expect(notes.filter(n => n.lyric === 1).map(n => n.dur)).toEqual([1, 1, 1, 1, 0.5, 0.5, 0.5, 0.5, 2])
    expect(notes.filter(n => n.lyric === 3).slice(0, 3).map(n => n.dur)).toEqual([0.5, 0.5, 1])
  })

  it('takes each Skip to My Lou pickup before the dance beat', () => {
    const { drums, lyrics } = song('singSkip')
    expect(lyrics.filter(line => line === 'Skip to my Lou, my darling!')).toHaveLength(5)
    expect(drums.filter(beat => beat.at % 16 === 0.5 && beat.kind === 'kick').map(beat => beat.at))
      .toEqual([0.5, 16.5, 32.5, 48.5, 64.5])
  })

  it('plays the Daisy Bell verse and all 32 bars of the chorus', () => {
    const { notes } = song('singDaisy')
    const verse = notes.filter(n => n.lyric! < 8)
    const chorus = notes.slice(verse.length)
    expect(verse.reduce((total, n) => total + n.dur, 0)).toBe(96)
    expect(chorus.reduce((total, n) => total + n.dur, 0)).toBe(96)
    expect(chorus.slice(0, 4).map(n => n.pitch)).toEqual(['D5', 'B4', 'G4', 'D4'])
  })
})
