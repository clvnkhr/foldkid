import { describe, expect, it } from 'vitest'
import { NEW_RHYMES, SONGS, COLLECTIONS, inCollection, collectionCounts } from '..'
import { transposePitch } from '../../musicboxDomain'
import { nurseryGroups, rhymes } from './collections'

describe('Music Box nursery songbook', () => {
  it('keeps all new songs in Nursery rhymes and one smaller collection', () => {
    const counts = collectionCounts(SONGS.map((_, i) => i), [])
    expect(counts.get('nursery')).toBe(221)
    expect(counts.get('christmas')).toBe(160)
    expect(counts.get('originals')).toBe(21)
    for (const song of NEW_RHYMES) {
      const index = SONGS.indexOf(song)
      const labels = COLLECTIONS.filter(group => inCollection(index, group))
      expect(labels.slice(0, 2)).toEqual(['all', 'nursery'])
      expect(labels).toHaveLength(3)
      expect(Object.keys(nurseryGroups)).toContain(labels[2])
    }
  })

  it('gives every timed lyric a melody, including when backing is turned off', () => {
    expect(new Set(rhymes.map(score => score.title)).size).toBe(200)
    for (const song of NEW_RHYMES) {
      expect(song.instrumental, song.key).toBe(false)
      expect(song.bpm).toBeGreaterThan(0)
      const lines = song.lyrics.flatMap((text, i) => text.trim() ? [i] : [])
      const sung = new Set(song.notes.filter(n => n.pitch).map(n => n.lyric))
      expect([...sung], song.key).toEqual(lines)
      const pitches = [...new Set(song.notes.map(n => n.pitch).filter(Boolean))]
      for (const shift of [-12, 12]) {
        expect(pitches.every(p => transposePitch(p, shift) !== p), song.key).toBe(true)
      }
      let rest = 0
      let longest = 0
      for (const n of song.notes) {
        rest = n.pitch ? 0 : rest + n.dur
        longest = Math.max(longest, rest)
      }
      expect(longest * 60 / song.bpm!, song.key).toBeLessThanOrEqual(2)
    }
  })

  it('plays the upper line of the piano chords in Sing a Song of Sixpence', () => {
    const song = NEW_RHYMES.find(s => s.key === 'nurserySixpence')!
    expect(song.notes.slice(0, 4).map(n => n.pitch)).toEqual(['C5', 'B4', 'A4', 'G4'])
    expect(song.lyrics.filter(Boolean)).toHaveLength(16)
    expect(song.notes.at(-1)?.pitch).toBe('C5')
  })

  it('visits all four verses and the repeated vocal responses in Three Little Kittens', () => {
    const song = NEW_RHYMES.find(s => s.key === 'nurseryKittens')!
    expect(song.lyrics.filter(Boolean)).toHaveLength(36)
    expect(song.notes.reduce((time, n) => time + n.dur, 0)).toBe(60 * 4)
    expect(song.notes.find(n => n.lyric === 10)?.pitch).toBe(song.notes[0]!.pitch)
  })

  it('switches from three to two beats for the second counting game', () => {
    const song = NEW_RHYMES.find(s => s.key === 'nurseryCounting')!
    expect(song.drums.filter(d => d.kind === 'kick' && d.at >= 42 && d.at < 54).map(d => d.at))
      .toEqual([42, 45, 48, 50, 52])
  })
})
