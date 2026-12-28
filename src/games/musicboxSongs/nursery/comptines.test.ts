import { describe, expect, it } from 'vitest'
import { arrangeScore } from '../score'
import { comptines } from './comptines'

const song = (name: string) => arrangeScore(comptines.find(score => score.id === 'comptine' + name)!)

describe('French nursery songs', () => {
  it('gives every sung line its own notes and plays the full harmony', () => {
    expect(comptines).toHaveLength(27)
    const tunes = new Set<string>()
    for (const score of comptines) {
      const { notes, lyrics, pulses } = arrangeScore(score)
      expect(score.verses.length).toBeGreaterThan(0)
      const active = new Set(notes.filter(n => n.pitch).map(n => n.lyric))
      expect([...active], score.id).toEqual(lyrics.flatMap((line, i) => line ? [i] : []))
      const last = pulses!.at(-1)!
      expect(last.at + last.dur, score.id).toBe(notes.reduce((sum, n) => sum + n.dur, 0))
      tunes.add(score.melody.join(' '))
    }
    expect(tunes.size).toBe(comptines.length)
  })

  it('reprises the Avignon round after each mimed greeting', () => {
    const { notes, lyrics } = song('Avignon')
    const phrases = lyrics.flatMap((line, i) => line.startsWith('Sur le pont') ? [i] : [])
    expect(phrases).toHaveLength(12)
    for (const i of phrases) {
      expect(notes.filter(n => n.lyric === i).map(n => n.pitch)).toEqual(['G4', 'G4', 'G4', 'A4', 'A4', 'A4'])
    }
  })

  it('starts each new motion on the same pickup in Savez-vous planter les choux', () => {
    const { drums, lyrics } = song('Choux')
    const firstBeats = drums.filter(d => d.kind === 'kick').map(d => d.at)
    expect(firstBeats.filter(t => t % 24 === 1.5)).toEqual([1.5, 25.5, 49.5, 73.5, 97.5, 121.5])
    expect(lyrics.at(-2)).toContain('la main')
  })

  it('changes from three beats to two for the coquelicot refrain', () => {
    const { drums, notes } = song('Coquelicot')
    expect(drums.filter(d => d.kind === 'kick' && d.at >= 15 && d.at < 28).map(d => d.at))
      .toEqual([16.5, 19.5, 21.5, 23.5, 25.5])
    expect(notes.filter(n => n.lyric === 3).slice(0, 4).map(n => n.dur)).toEqual([0.75, 0.25, 0.5, 0.5])
  })

  it('resolves the sustained notes of the king’s reply without a second attack', () => {
    const { notes } = song('Dagobert')
    expect(notes.filter(n => n.lyric === 1).at(-1)).toMatchObject({ pitch: 'A4', dur: 2.5 })
    expect(notes.filter(n => n.lyric === 8).at(-1)).toMatchObject({ pitch: 'G4', dur: 2.5 })
  })
})
