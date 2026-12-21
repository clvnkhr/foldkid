import type { DrumHit, Note, Pitch, Song, SongPulse } from '../../musicboxDomain'
import { MUSICBOX_FREQUENCIES, transposePitch } from '../../musicboxDomain'
import type { MusicalKey, PitchClass } from '../../musicboxTheory'

// Durations and positions are quarter notes. Each melody row starts a lyric
// line. A score can either repeat the music with new words or write out a
// variable-length song (e.g. the cumulative verses of Twelve Days).
type Meter = 2 | 3 | 4 | 6 | 9
export interface CarolScore {
  id: string
  title: string
  emoji: string
  key: string
  bpm: number
  meter: Meter
  pickup?: number
  meterChanges?: [number, Meter][]
  melody: string[]
  chords: string
  verses: string[][]
}

const flats: Record<string, string> = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#' }
const thirds: Record<string, number[]> = {
  '': [0, 4, 7], m: [0, 3, 7], dim: [0, 3, 6],
  // The bass supplies the root. Keep the seventh without adding a fourth voice.
  '7': [4, 7, 10], m7: [3, 7, 10],
}
const pitch = (name: string): Pitch => {
  const value = MUSICBOX_FREQUENCIES.pitch(name.replace(/[A-G]b/, flat => flats[flat] ?? flat))
  if (!value) throw new Error('Unknown score pitch ' + name)
  return value
}

const harmony = (symbol: string) => {
  if (symbol === '-') return undefined
  const match = /^([A-G][b#]?)(m7|m|dim|7)?$/.exec(symbol)
  if (!match) throw new Error('Unknown chord ' + symbol)
  const root = pitch(match[1] + '3')
  const chord = thirds[match[2] ?? '']!.map(offset => pitch(transposePitch(root, offset)))
  return { bass: pitch(match[1] + '2'), chord }
}

const tokens = (line: string) => line.trim().split(/[\s|]+/).filter(Boolean).map(token => {
  const [name, beats = '1'] = token.split(':')
  const dur = Number(beats)
  if (!name || !Number.isInteger(dur * 16) || dur <= 0) throw new Error('Invalid score token ' + token)
  return { name, dur }
})

const keyOf = ({ key, id }: CarolScore): MusicalKey => {
  if (!/^[A-G][b#]?m?$/.test(key)) throw new Error('Unknown key for ' + id)
  return { tonic: key.replace(/m$/, '') as PitchClass, mode: key.endsWith('m') ? 'minor' : 'major' }
}

// Keep the catalogue small at startup. Expand the score on first play or display.
export const catalogueSong = (score: CarolScore): Song => {
  let arranged: Song | undefined
  const music = () => arranged ??= arrangeCarol(score)
  return {
    key: score.id, emoji: score.emoji, tonality: keyOf(score), bpm: score.bpm,
    instrumental: !score.verses.length,
    get notes() { return music().notes },
    get drums() { return music().drums },
    get pulses() { return music().pulses },
    get lyrics() { return music().lyrics },
  }
}

export const arrangeCarol = (score: CarolScore): Song => {
  const { id, melody, verses, pickup = 0, meterChanges = [] } = score
  const tonality = keyOf(score)
  let length = 0
  const music = melody.map(line => tokens(line).map(({ name, dur }) => {
    length += dur
    return { pitch: name === '-' ? '' : pitch(name), dur }
  }))
  let end = 0
  const changes = tokens(score.chords).map(({ name, dur }) => {
    end += dur
    return { end, harmony: harmony(name) }
  })
  if (!length || end !== length || verses.some(lines => lines.length !== melody.length)) {
    throw new Error(`Incomplete score for ${id} (${length} melody beats, ${end} chord beats, ${melody.length} lines)`)
  }
  const notes: Note[] = []
  const drums: DrumHit[] = []
  const lyrics: string[] = []
  const pulses: SongPulse[] = []
  const sections: [number, Meter][] = [[pickup, score.meter], ...meterChanges]
  if (sections.some(([at], i) => !Number.isFinite(at) || at < 0 || at >= length || (i > 0 && at <= sections[i - 1]![0]))) {
    throw new Error('Invalid meter change for ' + id)
  }
  const instrumental = verses.length === 0
  const lines = instrumental ? [music.map(row => row.map(n => n.pitch).filter(Boolean).join(' '))] : verses
  for (const [verse, words] of lines.entries()) {
    const offset = verse * length
    if (verse) lyrics.push('')
    for (const [line, phrase] of music.entries()) {
      for (const note of phrase) notes.push({ ...note, lyric: lyrics.length })
      lyrics.push(words[line]!)
    }
    let index = 0
    for (const [section, [start, meter]] of sections.entries()) {
      const stop = sections[section + 1]?.[0] ?? length
      const step = meter >= 6 ? 1.5 : 1
      const cycle = meter === 3 || meter === 9 ? 3 : 2
      for (let beat = start, count = 0; beat < stop; beat += step, count++) {
        const strong = count % cycle === 0
        drums.push({ at: offset + beat, kind: strong ? 'kick' : 'hatClosed', gain: strong ? 0.32 : 0.16 })
        // Split a pulse at any off-beat change. An arpeggio must follow the
        // new harmony even when it starts halfway through a beat.
        for (let at = beat; at < Math.min(stop, beat + step);) {
          while (changes[index]!.end <= at) index++
          const change = changes[index]!
          const until = Math.min(change.end, stop, beat + step)
          if (change.harmony) pulses.push({
            at: offset + at, dur: until - at, strong: strong && beat === at, ...change.harmony,
          })
          at = until
        }
      }
    }
  }
  return { key: id, emoji: score.emoji, tonality, bpm: score.bpm, instrumental, notes, drums, lyrics, pulses }
}
