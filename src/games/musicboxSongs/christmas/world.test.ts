import { describe, expect, it } from 'vitest'
import { arrangeCarol } from './score'
import { world } from './world'

const song = (id: string) => arrangeCarol(world.find(score => score.id === id)!)

describe('Christmas carols in their original languages', () => {
  it('brings the bells back after the shepherd’s reply in both Spanish verses', () => {
    const { notes, lyrics } = song('campanaSobreCampana')
    const bells = lyrics.flatMap((line, i) => line.startsWith('Belén,') ? [i] : [])
    expect(bells).toEqual([4, 11, 19, 26])
    for (const i of bells) {
      expect(notes.filter(n => n.lyric === i && n.pitch).map(n => n.pitch))
        .toEqual(['A4', 'C5', 'C5', 'D5', 'C5', 'A#4', 'D5', 'C5'])
    }
  })

  it('alternates the German bell’s sixteenth notes and raises B flat to B natural for the turn', () => {
    const { notes } = song('klingGlockchen')
    expect(notes.slice(2, 7).map(n => [n.pitch, n.dur])).toEqual([
      ['A#4', 0.5], ['C5', 0.25], ['D5', 0.25], ['C5', 0.25], ['D5', 0.25],
    ])
    expect(notes.filter(n => n.lyric === 2).slice(0, 5).map(n => n.pitch))
      .toEqual(['G4', 'G4', 'A4', 'B4', 'C5'])
    expect(notes.at(-1)).toMatchObject({ pitch: 'A4', dur: 2 })
  })

  it('keeps the two answering instrumental calls together in each Patapan refrain', () => {
    const { lyrics, notes } = song('patapan')
    const calls = lyrics.flatMap((line, i) => line.startsWith('Turelurelu') ? [i] : [])
    expect(calls).toHaveLength(3)
    for (const i of calls) {
      expect(notes.filter(n => n.lyric === i).map(n => n.pitch))
        .toEqual(['G4', 'A4', 'A#4', 'C5', 'D5', 'C5', 'D5', 'C5', 'A#4', 'A4'])
    }
  })

  it('restarts the Italian pastorale on an eighth-note pickup before the two lilting beats', () => {
    const { drums, notes } = song('tuScendi')
    expect(drums.filter(hit => hit.kind === 'kick').slice(0, 3).map(hit => hit.at)).toEqual([0.5, 3.5, 6.5])
    expect(drums.filter(hit => hit.at >= 78).slice(0, 2).map(hit => hit.at)).toEqual([78.5, 80])
    expect(notes.slice(0, 5).map(n => n.pitch)).toEqual(['A#4', 'A#4', 'C5', 'A#4', 'G#4'])
  })

  it('repeats the Polish lullaby’s response in each verse and resolves on the third', () => {
    const { notes, lyrics, pulses } = song('lulajze')
    expect(lyrics.filter(line => line.endsWith('w płaczu utulaj.'))).toHaveLength(6)
    expect(notes.filter(n => n.pitch).at(-1)?.pitch).toBe('A4')
    expect(pulses?.at(-1)?.chord).toEqual(['F3', 'A3', 'C4'])
  })
})
