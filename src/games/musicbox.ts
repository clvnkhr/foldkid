import { Effect, Match as M, MutableRef, Schema as S } from 'effect'
import { Command } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { cancelGameSpeech, getContext, resetContext } from '../audio'
import { t, tf, type StringKey } from '../i18n'
import {
  createMusicBoxAudioRuntime,
} from './musicboxAudioRuntime'
import {
  createMusicBoxKeyboardRuntime,
  createPianoPointerRuntime,
} from './musicboxKeyboardRuntime'
import {
  createMusicBoxWakeMonitor,
} from './musicboxWakeMonitor'
import {
  buildKeyboard,
  MUSICBOX_FREQUENCIES,
  Pitch,
  shiftStart,
  transposePitch,
  type DrumKind,
  type KeyDef,
  type Song,
} from './musicboxDomain'
import {
  CHRISTMAS_COLLECTIONS, NURSERY_COLLECTIONS, COLLECTIONS, collectionCounts,
  inCollection, SONGS, SONG_TKEYS, type Collection,
} from './musicboxSongs'
import { INSTRUMENTS } from './musicboxInstruments'
import { tonicLabel, transposeKey } from './musicboxTheory'
import { ACCOMPANIMENT_STYLES, type AccompanimentStyle } from './musicboxAccompaniment'
import { playMusicBoxSong } from './musicboxPlayback'

export { INSTRUMENTS } from './musicboxInstruments'

export {
  DRUM_KEYBINDS,
  QWERTY_BLACKS,
  QWERTY_WHITES,
} from './musicboxKeyboardRuntime'
export { DRUM_KINDS, FREQUENCIES, buildKeyboard, shiftStart } from './musicboxDomain'
export { SONGS, SONG_TKEYS } from './musicboxSongs'
export { ACCOMPANIMENT_STYLES, type AccompanimentStyle } from './musicboxAccompaniment'

export const MIN_WHITE_KEYS = 1
export const MAX_WHITE_KEYS = 15
export const MIN_TRANSPOSE = -12
export const MAX_TRANSPOSE = 12
export const BOTTOM_PANEL_MODES = ['simple', 'drums', 'keyboard'] as const
export type BottomPanelMode = typeof BOTTOM_PANEL_MODES[number]
export const REPEAT_MODES = ['off', 'loop', 'loopOne', 'shuffle'] as const
export type RepeatMode = typeof REPEAT_MODES[number]
const BottomPanelModeSchema = S.Union([S.Literal('simple'), S.Literal('drums'), S.Literal('keyboard')])
const RepeatModeSchema = S.Union([S.Literal('off'), S.Literal('loop'), S.Literal('loopOne'), S.Literal('shuffle')])
const AccompanimentStyleSchema = S.Union([S.Literal('off'), S.Literal('chords'), S.Literal('arpeggio')])
const DrumKindSchema = S.Union([
  S.Literal('kick'),
  S.Literal('snare'),
  S.Literal('hatClosed'),
  S.Literal('hatOpen'),
  S.Literal('tomLow'),
  S.Literal('tomHigh'),
  S.Literal('clap'),
  S.Literal('stomp'),
  S.Literal('cheer'),
])

export const PianoKeys = {
  TOP: buildKeyboard('C4', 12),
  BOTTOM: buildKeyboard('C3', 12),
}

const selectedInstrumentIndex = MutableRef.make(0)
const DRUM_PAD_HIGHLIGHT_MS = 140

const highlightKey = (pitch: string): void => {
  document.querySelectorAll('.piano-key-glow').forEach(el => {
    if (!(el instanceof HTMLElement)) return
    const parent = el.parentElement
    const p = parent?.getAttribute('data-pitch')
    if (p === pitch) {
      el.classList.remove('piano-key-glow--active')
      void el.offsetHeight
      el.classList.add('piano-key-glow--active')
    }
  })
}

const unhighlightKey = (pitch: string): void => {
  document.querySelectorAll('.piano-key-glow').forEach(el => {
    if (!(el instanceof HTMLElement)) return
    const parent = el.parentElement
    const p = parent?.getAttribute('data-pitch')
    if (p === pitch) {
      el.classList.remove('piano-key-glow--active')
    }
  })
}

const unhighlightAllKeys = (): void => {
  document.querySelectorAll('.piano-key-glow--active').forEach(el => {
    if (el instanceof HTMLElement) el.classList.remove('piano-key-glow--active')
  })
}

const highlightDrum = (kind: DrumKind): void => {
  document.querySelectorAll(`[data-drum-kind="${kind}"]`).forEach(el => {
    if (!(el instanceof HTMLElement)) return
    el.classList.remove('drum-pad-button--active')
    void el.offsetHeight
    el.classList.add('drum-pad-button--active')
    window.setTimeout(() => {
      el.classList.remove('drum-pad-button--active')
    }, DRUM_PAD_HIGHLIGHT_MS)
  })
}

const audioRuntime = createMusicBoxAudioRuntime({
  getContext,
  resetContext,
  beforeSound: cancelGameSpeech,
  frequencies: MUSICBOX_FREQUENCIES,
  hooks: {
    highlightKey,
    unhighlightKey,
    unhighlightAllKeys,
    highlightDrum,
  },
})

const highlightLyricLine = (index: number): void => {
  if (index === MutableRef.get(currentLyricLine)) return
  if (MutableRef.get(currentLyricLine) >= 0) {
    document.querySelectorAll(`[data-lyric-index="${MutableRef.get(currentLyricLine)}"]`).forEach(el => {
      el.classList.remove('lyrics-line--active')
    })
  }
  MutableRef.set(currentLyricLine, index)
  document.querySelectorAll(`[data-lyric-index="${index}"]`).forEach(el => {
    el.classList.add('lyrics-line--active')
  })
  requestAnimationFrame(() => {
    document.querySelectorAll(`[data-lyric-index="${index}"]`).forEach(el => {
      const container = el.closest('.lyrics-box')
      if (container && el instanceof HTMLElement && container instanceof HTMLElement) {
        const containerRect = container.getBoundingClientRect()
        const elRect = el.getBoundingClientRect()
        const isVisible = elRect.top >= containerRect.top && elRect.bottom <= containerRect.bottom
        if (!isVisible) container.scrollTop = el.offsetTop - container.offsetTop
      }
    })
  })
}

const unhighlightAllLyricLines = (): void => {
  document.querySelectorAll('.lyrics-line--active').forEach(el => {
    el.classList.remove('lyrics-line--active')
  })
  MutableRef.set(currentLyricLine, -1)
}

export const INST_TKEYS: Record<string, StringKey> = {
  bell: 'musicBoxBell',
  flute: 'musicBoxFlute',
  sawtooth: 'musicBoxSawtooth',
  guitar: 'musicBoxGuitar',
}

const keyboardRuntime = createMusicBoxKeyboardRuntime({
  document,
  frequencies: MUSICBOX_FREQUENCIES,
  getInstrument: () => INSTRUMENTS[MutableRef.get(selectedInstrumentIndex)],
  audio: audioRuntime,
})

export const resetKeyboardControls = (): void => {
  keyboardRuntime.reset()
}

const stopFlag = MutableRef.make(false)
const pauseFlag = MutableRef.make(false)
const playbackTempo = MutableRef.make(1)
const playbackTranspose = MutableRef.make(0)
const playbackDrumVolume = MutableRef.make(1)
const playbackId = MutableRef.make(0)
const currentLyricLine = MutableRef.make(-1)

const resetAudioGraph = (): void => {
  audioRuntime.resetGraph()
}

const wakeMonitor = createMusicBoxWakeMonitor({
  getWindow: () => typeof window === 'undefined' ? undefined : window,
  resetGraph: resetAudioGraph,
  now: () => Date.now(),
})

export const startWakeMonitor = (): void => {
  wakeMonitor.start()
}

export const resetWakeMonitor = (): void => {
  wakeMonitor.reset()
}

const playSongCmd = (
  song: Song,
  msg: ReturnType<typeof SongEnded>,
  currentPlaybackId: number,
  model: Model,
): Command.Command<ReturnType<typeof SongEnded>> => {
  const isCurrentPlayback = (): boolean => MutableRef.get(playbackId) === currentPlaybackId
  const currentControls = (): HTMLElement | null => document.querySelector<HTMLElement>('.musicbox-card')
  return {
    name: 'PlayMusicBox',
    effect: Effect.gen(function* () {
      if (!isCurrentPlayback()) return msg
      MutableRef.set(stopFlag, false)
      MutableRef.set(pauseFlag, false)
      yield* playMusicBoxSong(song, {
        shouldStop: () => MutableRef.get(stopFlag) || !isCurrentPlayback(),
        isPaused: () => MutableRef.get(pauseFlag),
        getTempo: () => MutableRef.get(playbackTempo),
        getTranspose: () => MutableRef.get(playbackTranspose),
        getDrumVolume: () => MutableRef.get(playbackDrumVolume),
        getInstrument: () => INSTRUMENTS[MutableRef.get(selectedInstrumentIndex)],
        getAccompanimentStyle: () => {
          const value = currentControls()?.dataset.accompanimentStyle as AccompanimentStyle | undefined
          return value && ACCOMPANIMENT_STYLES.includes(value) ? value : model.accompanimentStyle
        },
        getAccompanimentVolume: () => {
          const value = currentControls()?.dataset.accompanimentVolume
          return value === undefined ? model.accompanimentVolume : Number(value)
        },
        playScheduledNote: audioRuntime.playScheduledNote,
        playDrumHit: audioRuntime.playDrumHit,
        stopAccompanimentNotes: audioRuntime.stopAccompanimentNotes,
        stopScheduledNotes: audioRuntime.stopScheduledNotes,
        highlightKey,
        unhighlightAllKeys,
        highlightLyricLine,
      })
      return msg
    }).pipe(
      Effect.ensuring(Effect.sync(() => {
        if (!isCurrentPlayback()) return
        audioRuntime.stopScheduledNotes()
        MutableRef.set(stopFlag, false)
        MutableRef.set(pauseFlag, false)
        unhighlightAllKeys()
        unhighlightAllLyricLines()
      })),
      Effect.catchCause(() => Effect.succeed(msg)),
    ),
  }
}

export const MIN_OCTAVE = -3
export const MAX_OCTAVE = 3
export const MIN_DRUM_VOLUME = 0
export const MAX_DRUM_VOLUME = 1
const DRUM_PAD_BUTTONS: ReadonlyArray<{ readonly kind: DrumKind; readonly label: string }> = [
  { kind: 'kick', label: 'Kick' },
  { kind: 'snare', label: 'Snare' },
  { kind: 'hatClosed', label: 'Hat' },
  { kind: 'hatOpen', label: 'Open' },
  { kind: 'tomLow', label: 'Low Tom' },
  { kind: 'tomHigh', label: 'High Tom' },
]

const clampDrumVolume = (value: number): number =>
  Number.isFinite(value)
    ? Math.min(MAX_DRUM_VOLUME, Math.max(MIN_DRUM_VOLUME, Math.round(value * 100) / 100))
    : 1

const parseBottomPanelMode = (value: string): BottomPanelMode =>
  BOTTOM_PANEL_MODES.includes(value as BottomPanelMode) ? value as BottomPanelMode : 'simple'

const repeatModeOrDefault = (value: RepeatMode | undefined): RepeatMode =>
  value && REPEAT_MODES.includes(value) ? value : 'off'

const nextRepeatMode = (mode: RepeatMode): RepeatMode =>
  REPEAT_MODES[(REPEAT_MODES.indexOf(mode) + 1) % REPEAT_MODES.length]!

const CollectionSchema = S.Literals(COLLECTIONS)
const collectionTitles: Record<Collection, StringKey> = {
  all: 'musicBoxAllSongs', nursery: 'musicBoxNursery', christmas: 'musicBoxChristmas',
  originals: 'musicBoxOriginals', motherGoose: 'musicBoxMotherGoose', animals: 'musicBoxAnimals',
  playground: 'musicBoxPlayground', fingers: 'musicBoxFingers', cradle: 'musicBoxCradle', storySongs: 'musicBoxStorySongs',
  chants: 'musicBoxChants', singalong: 'musicBoxFamilySongs',
  comptines: 'musicBoxComptines', kinderlieder: 'musicBoxKinderlieder',
  sing: 'musicBoxSingAlong', favourites: 'musicBoxFavourites', classics: 'musicBoxClassics', world: 'musicBoxWorld',
  instrumental: 'musicBoxInstrumental', choir: 'musicBoxChoir', traditions: 'musicBoxTraditions', old: 'musicBoxHistorical',
}

export const Model = S.Struct({
  collection: CollectionSchema,
  selectedSong: S.Number,
  selectedInstrument: S.Number,
  isPlaying: S.Boolean,
  isPaused: S.Boolean,
  songTranspose: S.Number,
  whiteKeys: S.Number,
  bottomPanelMode: BottomPanelModeSchema,
  octaveOffset: S.Number,
  bottomShift: S.Number,
  topShift: S.Number,
  tempo: S.Number,
  drumVolume: S.Number,
  accompanimentStyle: AccompanimentStyleSchema,
  accompanimentVolume: S.Number,
  repeatMode: RepeatModeSchema,
  lyricsExpanded: S.Boolean,
  songOrder: S.Array(S.Number),
  hiddenSongs: S.Array(S.Boolean),
  dragIndex: S.Number,
})
export type Model = typeof Model.Type

export const Play = m('MusicBoxPlay')
export const Stop = m('MusicBoxStop')
export const SetCollection = m('MusicBoxSetCollection', { value: CollectionSchema })
export const SetSong = m('MusicBoxSetSong', { value: S.Number })
export const SetInstrument = m('MusicBoxSetInstrument', { value: S.Number })
export const SongEnded = m('MusicBoxSongEnded', { playbackId: S.Number })
export const PreviousSong = m('MusicBoxPreviousSong')
export const SkipSong = m('MusicBoxSkipSong')
export const NoteOn = m('MusicBoxNoteOn', { pitch: S.String })
export const NoteOff = m('MusicBoxNoteOff', { pitch: S.String })
export const AddKey = m('MusicBoxAddKey')
export const RemoveKey = m('MusicBoxRemoveKey')
export const OctaveUp = m('MusicBoxOctaveUp')
export const OctaveDown = m('MusicBoxOctaveDown')
export const ToggleBottomKeyboard = m('MusicBoxToggleBottomKeyboard')
export const SetBottomPanelMode = m('MusicBoxSetBottomPanelMode', { value: BottomPanelModeSchema })
export const ShiftBottom = m('MusicBoxShiftBottom', { delta: S.Number })
export const ShiftTop = m('MusicBoxShiftTop', { delta: S.Number })
export const TempoUp = m('MusicBoxTempoUp')
export const TempoDown = m('MusicBoxTempoDown')
export const ToggleLyrics = m('MusicBoxToggleLyrics')
export const TogglePause = m('MusicBoxTogglePause')
export const TransposeUp = m('MusicBoxTransposeUp')
export const TransposeDown = m('MusicBoxTransposeDown')
export const CycleRepeatMode = m('MusicBoxCycleRepeatMode')
export const SetDrumVolume = m('MusicBoxSetDrumVolume', { value: S.Number })
export const SetAccompanimentStyle = m('MusicBoxSetAccompanimentStyle', { value: AccompanimentStyleSchema })
export const SetAccompanimentVolume = m('MusicBoxSetAccompanimentVolume', { value: S.Number })
export const DrumPadHit = m('MusicBoxDrumPadHit', { kind: DrumKindSchema })
export const ToggleSongVisibility = m('MusicBoxToggleSongVisibility', { index: S.Number })
export const SongDragStarted = m('MusicBoxSongDragStarted', { index: S.Number })
export const SongDroppedOn = m('MusicBoxSongDroppedOn', { index: S.Number })
export const SongDragEnded = m('MusicBoxSongDragEnded')

export const Message = S.Union([Play, Stop, SetCollection, SetSong, SetInstrument, SongEnded, PreviousSong, SkipSong, NoteOn, NoteOff, AddKey, RemoveKey, OctaveUp, OctaveDown, ToggleBottomKeyboard, SetBottomPanelMode, ShiftBottom, ShiftTop, TempoUp, TempoDown, ToggleLyrics, TogglePause, TransposeUp, TransposeDown, CycleRepeatMode, SetDrumVolume, SetAccompanimentStyle, SetAccompanimentVolume, DrumPadHit, ToggleSongVisibility, SongDragStarted, SongDroppedOn, SongDragEnded])
export type Message = typeof Message.Type

const visibleSongOrder = (model: Model, collection = model.collection): number[] =>
  model.songOrder.filter(i => !model.hiddenSongs[i] && inCollection(i, collection))

// A song can be hidden in settings while it is playing. Finish it first,
// then prefer the next visible song in the same collection.
export const withVisibleSong = (model: Model): Model => {
  if (!model.hiddenSongs[model.selectedSong] && inCollection(model.selectedSong, model.collection)
    && model.songOrder.includes(model.selectedSong)) return model
  const visible = visibleSongOrder(model)
  const collection = visible.length ? model.collection : 'all'
  const selectedSong = model.isPlaying ? model.selectedSong : visible[0] ?? visibleSongOrder(model, 'all')[0] ?? 0
  return { ...model, collection, selectedSong }
}

const adjacentVisibleSong = (model: Model, delta: -1 | 1): number | undefined => {
  const visible = visibleSongOrder(model)
  if (visible.length === 0) return undefined
  const currentIndex = visible.indexOf(model.selectedSong)
  if (currentIndex < 0) return visible[0]
  return visible[(currentIndex + delta + visible.length) % visible.length]
}

const stopPlaybackForSongChange = (): void => {
  MutableRef.set(stopFlag, true)
  MutableRef.set(pauseFlag, false)
  MutableRef.set(playbackId, MutableRef.get(playbackId) + 1)
  audioRuntime.stopAllNotes()
  unhighlightAllKeys()
  unhighlightAllLyricLines()
}

const playSelectedSong = (model: Model, selectedSong: number): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  MutableRef.set(playbackTempo, model.tempo)
  MutableRef.set(playbackTranspose, model.songTranspose)
  MutableRef.set(playbackDrumVolume, clampDrumVolume(model.drumVolume))
  const song = SONGS[selectedSong]
  if (!song) return [model, []]
  const nextPlaybackId = MutableRef.get(playbackId) + 1
  MutableRef.set(playbackId, nextPlaybackId)
  return [
    { ...model, selectedSong, isPlaying: true, isPaused: false },
    [playSongCmd(song, SongEnded({ playbackId: nextPlaybackId }), nextPlaybackId, model)],
  ]
}

export const nextSongForRepeat = (model: Model, random = Math.random()): number | undefined => {
  const mode = repeatModeOrDefault(model.repeatMode)
  if (mode === 'off') return undefined
  const visible = visibleSongOrder(model)
  if (visible.length === 0) return undefined
  if (mode === 'loopOne') return visible.includes(model.selectedSong) ? model.selectedSong : visible[0]
  if (mode === 'shuffle') {
    const pool = visible.length > 1 ? visible.filter(index => index !== model.selectedSong) : visible
    const index = Math.min(pool.length - 1, Math.max(0, Math.floor(random * pool.length)))
    return pool[index]
  }
  const currentIndex = visible.indexOf(model.selectedSong)
  return visible[(currentIndex + 1) % visible.length]
}

export const init = (): Model => {
  audioRuntime.clearActiveNotes()
  keyboardRuntime.bind()
  startWakeMonitor()
  MutableRef.set(stopFlag, false)
  MutableRef.set(pauseFlag, false)
  MutableRef.set(selectedInstrumentIndex, 0)
  keyboardRuntime.setOctaveOffset(0)
  MutableRef.set(playbackTempo, 1)
  MutableRef.set(playbackTranspose, 0)
  MutableRef.set(playbackDrumVolume, 1)
  MutableRef.set(playbackId, 0)
  MutableRef.set(currentLyricLine, -1)
  return { collection: 'all', selectedSong: 0, selectedInstrument: 0, isPlaying: false, isPaused: false, songTranspose: 0, whiteKeys: 8, bottomPanelMode: 'simple', octaveOffset: 0, bottomShift: 0, topShift: 0, tempo: 1, drumVolume: 1, accompanimentStyle: 'chords', accompanimentVolume: 0.45, repeatMode: 'off', lyricsExpanded: false, songOrder: SONGS.map((_, i) => i), hiddenSongs: SONGS.map(() => false), dragIndex: -1 }
}

export const update = (
  model: Model,
  message: Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      MusicBoxPlay: () => {
        if (model.isPlaying && !model.isPaused) return [model, []]
        if (model.isPaused) {
          MutableRef.set(pauseFlag, false)
          return [{ ...model, isPaused: false }, []]
        }
        audioRuntime.primeFromGesture() // Safari: AudioContext must be created within a user gesture
        return playSelectedSong(model, model.selectedSong)
      },
      MusicBoxStop: () => {
        MutableRef.set(stopFlag, true)
        MutableRef.set(pauseFlag, false)
        MutableRef.set(playbackId, MutableRef.get(playbackId) + 1)
        keyboardRuntime.releaseHeldKeys()
        audioRuntime.stopAllNotes()
        unhighlightAllKeys()
        unhighlightAllLyricLines()
        return [{ ...model, isPlaying: false, isPaused: false }, []]
      },
      MusicBoxSetCollection: ({ value }) => {
        if (!COLLECTIONS.includes(value) || value === model.collection) return [model, []]
        const visible = visibleSongOrder(model, value)
        if (!visible.length) return [model, []]
        const next = { ...model, collection: value }
        if (visible.includes(model.selectedSong)) return [next, []]
        return update(next, SetSong({ value: visible[0]! }))
      },
      MusicBoxSetSong: (msg) => {
        if (!visibleSongOrder(model).includes(msg.value)) return [model, []]
        if (model.isPlaying) stopPlaybackForSongChange()
        else unhighlightAllLyricLines()
        return [{ ...model, selectedSong: msg.value, isPlaying: false, isPaused: false }, []]
      },
      MusicBoxPreviousSong: () => {
        const selectedSong = adjacentVisibleSong(model, -1)
        if (selectedSong === undefined) return [model, []]
        const shouldAutoPlay = model.isPlaying && !model.isPaused
        if (model.isPlaying) stopPlaybackForSongChange()
        else unhighlightAllLyricLines()
        if (shouldAutoPlay) return playSelectedSong(model, selectedSong)
        return [{ ...model, selectedSong, isPlaying: false, isPaused: false }, []]
      },
      MusicBoxSkipSong: () => {
        const selectedSong = adjacentVisibleSong(model, 1)
        if (selectedSong === undefined) return [model, []]
        const shouldAutoPlay = model.isPlaying && !model.isPaused
        if (model.isPlaying) stopPlaybackForSongChange()
        else unhighlightAllLyricLines()
        if (shouldAutoPlay) return playSelectedSong(model, selectedSong)
        return [{ ...model, selectedSong, isPlaying: false, isPaused: false }, []]
      },
      MusicBoxSetInstrument: (msg) => {
        MutableRef.set(selectedInstrumentIndex, msg.value)
        return [{ ...model, selectedInstrument: msg.value }, []]
      },
      MusicBoxSongEnded: (msg) => {
        if (msg.playbackId !== MutableRef.get(playbackId)) return [model, []]
        MutableRef.set(pauseFlag, false)
        if (!model.isPlaying) return [{ ...model, isPaused: false }, []]
        const selectedSong = nextSongForRepeat(model)
        if (selectedSong === undefined) return [{ ...model, isPlaying: false, isPaused: false }, []]
        return playSelectedSong(model, selectedSong)
      },
      MusicBoxNoteOn: (msg) => {
        audioRuntime.primeFromGesture() // Safari: ensure AudioContext from user gesture
        const pitch = Pitch.fromString(msg.pitch, MUSICBOX_FREQUENCIES)
        if (pitch) audioRuntime.startManualNote(pitch, INSTRUMENTS[model.selectedInstrument]!)
        return [model, []]
      },
      MusicBoxNoteOff: (msg) => {
        const pitch = Pitch.fromString(msg.pitch, MUSICBOX_FREQUENCIES)
        if (pitch) audioRuntime.stopManualNote(pitch)
        return [model, []]
      },
      MusicBoxAddKey: () => {
        return model.whiteKeys < MAX_WHITE_KEYS ? [{ ...model, whiteKeys: model.whiteKeys + 1 }, []] : [model, []]
      },
      MusicBoxRemoveKey: () => {
        return model.whiteKeys > MIN_WHITE_KEYS ? [{ ...model, whiteKeys: model.whiteKeys - 1 }, []] : [model, []]
      },
      MusicBoxToggleBottomKeyboard: () => {
        const next = model.bottomPanelMode === 'keyboard' ? 'simple' : 'keyboard'
        return [{ ...model, bottomPanelMode: next }, []]
      },
      MusicBoxSetBottomPanelMode: (msg) => {
        return [{ ...model, bottomPanelMode: msg.value }, []]
      },
      MusicBoxOctaveUp: () => {
        return model.octaveOffset < MAX_OCTAVE ? [{ ...model, octaveOffset: model.octaveOffset + 1 }, []] : [model, []]
      },
      MusicBoxOctaveDown: () => {
        return model.octaveOffset > MIN_OCTAVE ? [{ ...model, octaveOffset: model.octaveOffset - 1 }, []] : [model, []]
      },
      MusicBoxShiftBottom: (msg) => {
        const newShift = model.bottomShift + msg.delta
        return newShift < -7 || newShift > 7 ? [model, []] : [{ ...model, bottomShift: newShift }, []]
      },
      MusicBoxShiftTop: (msg) => {
        const newShift = model.topShift + msg.delta
        return newShift < -7 || newShift > 7 ? [model, []] : [{ ...model, topShift: newShift }, []]
      },
      MusicBoxTempoUp: () => {
        const t = Math.round((model.tempo + 0.25) * 100) / 100
        const next = t > 3 ? model : { ...model, tempo: t }
        if (next.tempo !== model.tempo) MutableRef.set(playbackTempo, next.tempo)
        return [next, []]
      },
      MusicBoxTempoDown: () => {
        const t = Math.round((model.tempo - 0.25) * 100) / 100
        const next = t < 0.25 ? model : { ...model, tempo: t }
        if (next.tempo !== model.tempo) MutableRef.set(playbackTempo, next.tempo)
        return [next, []]
      },
      MusicBoxToggleLyrics: () => {
        return [{ ...model, lyricsExpanded: !model.lyricsExpanded }, []]
      },
      MusicBoxTogglePause: () => {
        if (!model.isPlaying) return [model, []]
        if (model.isPaused) {
          MutableRef.set(pauseFlag, false)
          return [{ ...model, isPaused: false }, []]
        } else {
          MutableRef.set(pauseFlag, true)
          audioRuntime.stopScheduledNotes()
          unhighlightAllKeys()
          return [{ ...model, isPaused: true }, []]
        }
      },
      MusicBoxTransposeUp: () => {
        if (model.songTranspose >= MAX_TRANSPOSE) return [model, []]
        const next = model.songTranspose + 1
        MutableRef.set(playbackTranspose, next)
        return [{ ...model, songTranspose: next }, []]
      },
      MusicBoxTransposeDown: () => {
        if (model.songTranspose <= MIN_TRANSPOSE) return [model, []]
        const next = model.songTranspose - 1
        MutableRef.set(playbackTranspose, next)
        return [{ ...model, songTranspose: next }, []]
      },
      MusicBoxCycleRepeatMode: () => {
        return [{ ...model, repeatMode: nextRepeatMode(repeatModeOrDefault(model.repeatMode)) }, []]
      },
      MusicBoxSetDrumVolume: (msg) => {
        const next = clampDrumVolume(msg.value)
        MutableRef.set(playbackDrumVolume, next)
        return [{ ...model, drumVolume: next }, []]
      },
      MusicBoxSetAccompanimentStyle: (msg) =>
        ACCOMPANIMENT_STYLES.includes(msg.value) && msg.value !== model.accompanimentStyle
          ? [{ ...model, accompanimentStyle: msg.value }, []]
          : [model, []],
      MusicBoxSetAccompanimentVolume: (msg) => {
        if (!Number.isFinite(msg.value)) return [model, []]
        const next = Math.min(1, Math.max(0, Math.round(msg.value * 100) / 100))
        return next === model.accompanimentVolume ? [model, []] : [{ ...model, accompanimentVolume: next }, []]
      },
      MusicBoxDrumPadHit: (msg) => {
        const gain = clampDrumVolume(model.drumVolume)
        if (gain > 0) {
          audioRuntime.primeFromGesture()
          audioRuntime.playDrumHit({ kind: msg.kind, gain })
        }
        return [model, []]
      },
      MusicBoxToggleSongVisibility: (msg) => {
        if (!Number.isInteger(msg.index) || msg.index < 0 || msg.index >= SONGS.length) return [model, []]
        const hidden = [...model.hiddenSongs]
        const currentlyHidden = hidden[msg.index] === true
        const visibleCount = model.songOrder.filter(i => !hidden[i]).length
        if (!currentlyHidden && visibleCount <= 1) return [model, []]
        hidden[msg.index] = !hidden[msg.index]
        return [withVisibleSong({ ...model, hiddenSongs: hidden }), []]
      },
      MusicBoxSongDragStarted: (msg) => {
        return [{ ...model, dragIndex: msg.index }, []]
      },
      MusicBoxSongDroppedOn: (msg) => {
        if (model.dragIndex < 0 || model.dragIndex === msg.index) return [{ ...model, dragIndex: -1 }, []]
        const visible = model.songOrder.filter(i => !model.hiddenSongs[i])
        const movedIdx = visible[model.dragIndex]!
        const targetIdx = visible[msg.index]!
        const order = [...model.songOrder]
        const fromPos = order.indexOf(movedIdx)
        const toPos = order.indexOf(targetIdx)
        order.splice(fromPos, 1)
        order.splice(toPos, 0, movedIdx)
        return [{ ...model, songOrder: order, dragIndex: -1 }, []]
      },
      MusicBoxSongDragEnded: () => {
        return [{ ...model, dragIndex: -1 }, []]
      },
    }),
  )

const repeatModeLabel = (mode: RepeatMode, language: string): string => {
  switch (mode) {
    case 'off': return t('musicBoxRepeatOff', language)
    case 'loop': return t('musicBoxRepeatAll', language)
    case 'loopOne': return t('musicBoxRepeatOne', language)
    case 'shuffle': return t('musicBoxShuffle', language)
  }
}

const repeatModeClass: Record<RepeatMode, string> = {
  off: 'repeat-mode-btn--off',
  loop: 'repeat-mode-btn--loop',
  loopOne: 'repeat-mode-btn--loopOne',
  shuffle: 'repeat-mode-btn--shuffle',
}

const repeatSvgAttrs = (h: ReturnType<typeof html<Message>>) => [
  h.Attribute('aria-hidden', 'true'), h.Attribute('focusable', 'false'),
  h.ViewBox('0 0 24 24'),
  h.Width('20'),
  h.Height('20'),
  h.Fill('none'),
  h.Attribute('stroke', 'currentColor'),
  h.Attribute('stroke-width', '2'),
  h.Attribute('stroke-linecap', 'round'),
  h.Attribute('stroke-linejoin', 'round'),
]

const renderRepeatIcon = (h: ReturnType<typeof html<Message>>, mode: RepeatMode) => {
  switch (mode) {
    case 'off':
      return h.svg(repeatSvgAttrs(h), [
        h.path([h.D('M17 2l4 4-4 4')], []),
        h.path([h.D('M3 11V9a3 3 0 013-3h15')], []),
        h.path([h.D('M7 22l-4-4 4-4')], []),
        h.path([h.D('M21 13v2a3 3 0 01-3 3H3')], []),
        h.path([h.D('M4 4l16 16')], []),
      ])
    case 'loop':
      return h.svg(repeatSvgAttrs(h), [
        h.path([h.D('M17 2l4 4-4 4')], []),
        h.path([h.D('M3 11V9a3 3 0 013-3h15')], []),
        h.path([h.D('M7 22l-4-4 4-4')], []),
        h.path([h.D('M21 13v2a3 3 0 01-3 3H3')], []),
      ])
    case 'loopOne':
      return h.svg(repeatSvgAttrs(h), [
        h.path([h.D('M17 2l4 4-4 4')], []),
        h.path([h.D('M3 11V9a3 3 0 013-3h15')], []),
        h.path([h.D('M7 22l-4-4 4-4')], []),
        h.path([h.D('M21 13v2a3 3 0 01-3 3H3')], []),
        h.path([h.D('M12 9v6')], []),
        h.path([h.D('M10.5 10.5L12 9l1.5 1.5')], []),
      ])
    case 'shuffle':
      return h.svg(repeatSvgAttrs(h), [
        h.path([h.D('M18 4l3 3-3 3')], []),
        h.path([h.D('M18 14l3 3-3 3')], []),
        h.path([h.D('M3 7h3c2 0 3.5 1.5 5 5s3 5 5 5h5')], []),
        h.path([h.D('M3 17h3c1.7 0 3-1 4.1-3')], []),
        h.path([h.D('M14 7c1.1 0 2.1 0 4 0h3')], []),
      ])
  }
}

const renderSongNavIcon = (h: ReturnType<typeof html<Message>>, direction: 'previous' | 'skip') =>
  h.svg([h.Attribute('aria-hidden', 'true'), h.Attribute('focusable', 'false'), h.ViewBox('0 0 24 24'), h.Width('22'), h.Height('22'), h.Fill('currentColor')], direction === 'previous'
    ? [
        h.path([h.D('M6 5h2v14H6z')], []),
        h.path([h.D('M19 5v14L9 12l10-7z')], []),
      ]
    : [
        h.path([h.D('M16 5h2v14h-2z')], []),
        h.path([h.D('M5 5v14l10-7L5 5z')], []),
      ])

export const view = (model: Model, language: string = 'en') => {
  keyboardRuntime.setOctaveOffset(model.octaveOffset)
  const h = html<Message>()
  const repeatMode = repeatModeOrDefault(model.repeatMode)
  const song = SONGS[model.selectedSong]
  const musicalKey = song ? transposeKey(song.tonality, model.songTranspose) : undefined
  const visibleSongs = visibleSongOrder(model)
  const counts = collectionCounts(model.songOrder, model.hiddenSongs)
  const number = new Intl.NumberFormat(language)
  const collectionOption = (group: Collection) => {
    const count = counts.get(group)!
    const icon = group === 'sing' ? '🎤 ' : group === 'instrumental' ? '🎹 ' : ''
    return h.option([h.Value(group), h.Selected(group === model.collection), h.Disabled(!count)],
      [`${icon}${t(collectionTitles[group], language)} (${number.format(count)})`])
  }
  const families = [NURSERY_COLLECTIONS, CHRISTMAS_COLLECTIONS] as const
  const guide = (line: string) => line.split(' ').map(note => transposePitch(note, model.songTranspose).replace('#', '♯')).join('  ')
  const topKb = buildKeyboard(shiftStart('C4', model.topShift), model.whiteKeys, model.octaveOffset)
  const topWhite = topKb.keys.filter(k => k.type === 'white')
  const topBlack = topKb.keys.filter(k => k.type === 'black')

  return h.div(
    [h.Class('page musicbox-page')],
    [
        h.div([
          h.Class('card musicbox-card'), h.Key('card'),
          h.Attribute('data-accompaniment-style', model.accompanimentStyle),
          h.Attribute('data-accompaniment-volume', model.accompanimentVolume.toString()),
        ], [
        h.div([h.Class('musicbox-card-inner'), h.Key('inner')], [
          h.div([h.Class('musicbox-heading')], [
            h.h1([h.Class('title')], [t('musicBoxTitle', language)]),
            h.select([
              h.Class('musicbox-select'), h.Attribute('aria-label', t('musicBoxCollection', language)),
              h.Value(model.collection), h.OnChange(value => SetCollection({ value: value as Collection })),
            ], [
              collectionOption('all'),
              ...families.map(groups => h.optgroup([h.Attribute('label', t(collectionTitles[groups[0]], language))],
                groups.map(collectionOption))),
            ]),
            ...families.map(groups => {
              const family = groups[0]
              const pressed = groups.some(group => group === model.collection)
              return h.button([
                h.Class('musicbox-inline-btn'), h.Attribute('aria-label', t(collectionTitles[family], language)),
                h.Attribute('aria-pressed', String(pressed)), h.Disabled(!counts.get(family)),
                h.OnClick(SetCollection({ value: pressed ? 'all' : family })),
              ], [family === 'nursery' ? '🧸' : '🎄'])
            }),
          ]),

          h.div([h.Class('musicbox-controls')], [
            h.div([h.Class('musicbox-dropdown musicbox-song-picker')], [
              h.div([h.Class('musicbox-song-nav')], [
                h.button(
                  [
                    h.Id('musicbox-previous'),
                    h.OnClick(PreviousSong()),
                    h.Class('btn btn-tiny musicbox-song-nav-btn'),
                    h.Disabled(visibleSongs.length <= 1),
                    h.Attribute('aria-label', t('musicBoxPrevious', language)),
                    h.Attribute('title', t('musicBoxPrevious', language)),
                  ],
                  [renderSongNavIcon(h, 'previous')],
                ),
                h.button(
                  [
                    h.Id('musicbox-skip'),
                    h.OnClick(SkipSong()),
                    h.Class('btn btn-tiny musicbox-song-nav-btn'),
                    h.Disabled(visibleSongs.length <= 1),
                    h.Attribute('aria-label', t('musicBoxSkip', language)),
                    h.Attribute('title', t('musicBoxSkip', language)),
                  ],
                  [renderSongNavIcon(h, 'skip')],
                ),
              ]),
              h.select(
                [
                  h.Value(model.selectedSong.toString()),
                  h.Attribute('aria-label', t('musicBoxPickSong', language)),
                  h.OnChange(v => SetSong({ value: parseInt(v) })),
                  h.Class('musicbox-select'),
                ],
                [
                  ...(model.isPlaying && song && !visibleSongs.includes(model.selectedSong) ? [h.option(
                    [h.Value(model.selectedSong.toString()), h.Disabled(true)],
                    [`${song.emoji} ${t(SONG_TKEYS[song.key] ?? 'musicBoxTwinkle', language)}`],
                  )] : []),
                  ...visibleSongs.map(songIdx => {
                      const song = SONGS[songIdx]!
                      const key = SONG_TKEYS[song.key]
                      return h.option(
                        [h.Value(songIdx.toString()), h.Selected(songIdx === model.selectedSong)],
                        [`${song.emoji} ${t(key ?? 'musicBoxTwinkle', language)}`],
                      )
                    }),
                ],
              ),
            ]),
            h.div([h.Class('playback-btns')], [
              h.button(
                [h.Id('musicbox-play'), h.Attribute('aria-label', t('musicBoxPlay', language)), h.OnClick(Play()), h.Class('btn btn-tiny musicbox-inline-btn'), h.Disabled(model.isPlaying && !model.isPaused)],
                [h.svg([h.Attribute('aria-hidden', 'true'), h.Attribute('focusable', 'false'), h.ViewBox('0 0 24 24'), h.Width('21'), h.Height('21'), h.Fill('currentColor')], [
                  h.path([h.D('M6 3l14 9-14 9V3z')], []),
                ])],
              ),
              h.button(
                [h.Id('musicbox-pause'), h.Attribute('aria-label', t('musicBoxPause', language)), h.OnClick(TogglePause()), h.Class('btn btn-tiny musicbox-inline-btn'), h.Disabled(!model.isPlaying || model.isPaused)],
                [h.svg([h.Attribute('aria-hidden', 'true'), h.Attribute('focusable', 'false'), h.ViewBox('0 0 24 24'), h.Width('21'), h.Height('21'), h.Fill('currentColor')], [
                  h.rect([h.X('5'), h.Y('3'), h.Width('4'), h.Height('18'), h.Attribute('rx', '1')], []),
                  h.rect([h.X('15'), h.Y('3'), h.Width('4'), h.Height('18'), h.Attribute('rx', '1')], []),
                ])],
              ),
              h.button(
                [h.Id('musicbox-stop'), h.Attribute('aria-label', t('musicBoxStop', language)), h.OnClick(Stop()), h.Class('btn btn-tiny musicbox-inline-btn'), h.Disabled(!model.isPlaying)],
                [h.svg([h.Attribute('aria-hidden', 'true'), h.Attribute('focusable', 'false'), h.ViewBox('0 0 24 24'), h.Width('21'), h.Height('21'), h.Fill('currentColor')], [
                  h.rect([h.X('4'), h.Y('4'), h.Width('16'), h.Height('16'), h.Attribute('rx', '2')], []),
                ])],
              ),
              h.button(
                [
                  h.Id('musicbox-repeat'),
                  h.OnClick(CycleRepeatMode()),
                  h.Class(`btn btn-tiny musicbox-inline-btn repeat-mode-btn ${repeatModeClass[repeatMode]}`),
                  h.Attribute('aria-label', repeatModeLabel(repeatMode, language)),
                  h.Attribute('title', repeatModeLabel(repeatMode, language)),
                ],
                [renderRepeatIcon(h, repeatMode)],
              ),
            ]),
            h.div([h.Class('musicbox-dropdown')], [
              h.label([h.Class('musicbox-dropdown-label')], [t('musicBoxSpeed', language)]),
              h.div([h.Class('tempo-controls'), h.Attribute('dir', 'ltr')], [
                h.button(
                  [h.OnClick(TempoDown()), h.Attribute('aria-label', t('musicBoxSpeed', language) + ' −'), h.Class('btn btn-tiny'), h.Disabled(model.tempo <= 0.25)],
                  ['−'],
                ),
                h.span([h.Class('tempo-label'), h.Attribute('dir', 'ltr')], [`${model.tempo.toFixed(2)}×`]),
                h.button(
                  [h.OnClick(TempoUp()), h.Attribute('aria-label', t('musicBoxSpeed', language) + ' +'), h.Class('btn btn-tiny'), h.Disabled(model.tempo >= 3)],
                  ['+'],
                ),
              ]),
            ]),
            h.div([h.Class('musicbox-dropdown')], [
              h.label([h.Class('musicbox-dropdown-label')], [t('musicBoxTranspose', language)]),
              h.div([h.Class('tempo-controls'), h.Attribute('dir', 'ltr')], [
                h.button(
                  [h.OnClick(TransposeDown()), h.Attribute('aria-label', t('musicBoxTranspose', language) + ' −'), h.Class('btn btn-tiny'), h.Disabled(model.songTranspose <= MIN_TRANSPOSE)],
                  ['−'],
                ),
                h.span([h.Class('tempo-label'), h.Attribute('dir', 'ltr')], [`${model.songTranspose > 0 ? '+' : ''}${model.songTranspose}`]),
                h.button(
                  [h.OnClick(TransposeUp()), h.Attribute('aria-label', t('musicBoxTranspose', language) + ' +'), h.Class('btn btn-tiny'), h.Disabled(model.songTranspose >= MAX_TRANSPOSE)],
                  ['+'],
                ),
              ]),
            ]),
          ]),

          h.div([h.Class('musicbox-backing-controls')], [
          ...(musicalKey ? [h.p([h.Class('musicbox-key'), h.Role('status'), h.Attribute('aria-live', 'polite')], [
            tf(musicalKey.mode === 'major' ? 'musicBoxMajorKey' : 'musicBoxMinorKey', language, tonicLabel(musicalKey)),
          ])] : []),

          h.div([h.Class('musicbox-accompaniment')], [
            h.label([h.For('musicbox-accompaniment')], [t('musicBoxAccompaniment', language)]),
            h.select([
              h.Id('musicbox-accompaniment'),
              h.Class('musicbox-select'),
              h.Value(model.accompanimentStyle),
              h.OnChange(value => SetAccompanimentStyle({ value: value as AccompanimentStyle })),
            ], [
              h.option([h.Value('off'), h.Selected(model.accompanimentStyle === 'off')], [t('musicBoxAccompanimentOff', language)]),
              h.option([h.Value('chords'), h.Selected(model.accompanimentStyle === 'chords')], [t('musicBoxAccompanimentChords', language)]),
              h.option([h.Value('arpeggio'), h.Selected(model.accompanimentStyle === 'arpeggio')], [t('musicBoxAccompanimentArpeggio', language)]),
            ]),
          ]),

          ]),

          h.div(
            [
              h.Key(song?.key ?? 'lyrics'), h.Class('lyrics-box' + (model.lyricsExpanded ? '' : ' lyrics-box--compact')),
              h.Attribute('dir', 'ltr'), h.Attribute('role', 'group'),
              h.Attribute('aria-label', t(song?.instrumental ? 'musicBoxNotes' : 'musicBoxLyrics', language)),
              h.OnClick(ToggleLyrics()),
            ],
            (song?.lyrics ?? []).map((line, idx) =>
              line === ''
                ? h.div([h.Class('lyrics-gap')], [])
                : h.p([h.Class('lyrics-line'), h.Attribute('data-lyric-index', idx.toString())], [song?.instrumental ? guide(line) : line]),
              ),
            ),
          ]),

        h.div([h.Class('piano-controls'), h.Key('controls')], [
          h.button(
            [h.Id('octave-down'), h.OnClick(OctaveDown()), h.Attribute('aria-label', t('musicBoxOctave', language) + ' −'), h.Class('btn btn-tiny'), h.Disabled(model.octaveOffset <= MIN_OCTAVE)],
            ['−8'],
          ),
          h.span([h.Class('octave-indicator')], [model.octaveOffset > 0 ? `+${model.octaveOffset}` : `${model.octaveOffset}`]),
          h.button(
            [h.Id('octave-up'), h.OnClick(OctaveUp()), h.Attribute('aria-label', t('musicBoxOctave', language) + ' +'), h.Class('btn btn-tiny'), h.Disabled(model.octaveOffset >= MAX_OCTAVE)],
            ['+8'],
          ),
          h.span([h.Class('piano-range-label')], [t('musicBoxPianoRange', language)]),
          h.button(
            [h.OnClick(RemoveKey()), h.Attribute('aria-label', t('musicBoxPianoRange', language) + ' −'), h.Class('btn btn-tiny btn-key-dec'), h.Disabled(model.whiteKeys <= MIN_WHITE_KEYS)],
            ['−'],
          ),
          h.button(
            [h.OnClick(AddKey()), h.Attribute('aria-label', t('musicBoxPianoRange', language) + ' +'), h.Class('btn btn-tiny'), h.Disabled(model.whiteKeys >= MAX_WHITE_KEYS)],
            ['+'],
          ),
          h.select(
            [
              h.Value(model.bottomPanelMode),
              h.OnChange(v => SetBottomPanelMode({ value: parseBottomPanelMode(v) })),
              h.Class('musicbox-select bottom-panel-select'),
              h.Attribute('aria-label', t('musicBoxLower', language)),
            ],
            [
              h.option([h.Value('simple')], ['🎹']),
              h.option([h.Value('drums')], ['🎹🥁']),
              h.option([h.Value('keyboard')], ['🎹🎹']),
            ],
          ),
          h.select(
            [
              h.Value(model.selectedInstrument.toString()),
              h.OnChange(v => SetInstrument({ value: parseInt(v) })),
              h.Class('musicbox-select instrument-inline'),
              h.Attribute('aria-label', t('musicBoxInstrument', language)),
            ],
            [
              ...INSTRUMENTS.map((inst, i) =>
                h.option(
                  [h.Value(i.toString())],
                  [`${t(INST_TKEYS[inst.key]!, language)}`],
                ),
              ),
            ],
          ),
        ]),
        renderPiano(h, topWhite, topBlack, topKb.blacks, model.whiteKeys, 'top', 'piano-top'),
        h.div([h.Class('shift-controls-row'), h.Key('shift-row')], [
          h.div([h.Class('shift-controls')], [
            h.button(
              [h.OnClick(ShiftTop({ delta: -1 })), h.Attribute('aria-label', t('musicBoxUpperKeys', language) + ' −'), h.Class('btn btn-tiny'), h.Disabled(model.topShift <= -7)],
              ['−'],
            ),
            h.span([h.Class('shift-label')], [shiftStart('C4', model.topShift)]),
            h.button(
              [h.OnClick(ShiftTop({ delta: 1 })), h.Attribute('aria-label', t('musicBoxUpperKeys', language) + ' +'), h.Class('btn btn-tiny'), h.Disabled(model.topShift >= 7)],
              ['+'],
            ),
          ]),
          ...(model.bottomPanelMode === 'keyboard'
            ? [h.div([h.Class('shift-controls')], [
              h.button(
                [h.OnClick(ShiftBottom({ delta: -1 })), h.Attribute('aria-label', t('musicBoxLowerKeys', language) + ' −'), h.Class('btn btn-tiny'), h.Disabled(model.bottomShift <= -7)],
                ['−'],
              ),
              h.span([h.Class('shift-label')], [shiftStart('C3', model.bottomShift)]),
              h.button(
                [h.OnClick(ShiftBottom({ delta: 1 })), h.Attribute('aria-label', t('musicBoxLowerKeys', language) + ' +'), h.Class('btn btn-tiny'), h.Disabled(model.bottomShift >= 7)],
                ['+'],
              ),
            ])]
            : []),
        ]),
        ...(model.bottomPanelMode === 'keyboard'
          ? (() => {
            const bottomStart = shiftStart('C3', model.bottomShift)
            const botKb = buildKeyboard(bottomStart, model.whiteKeys, model.octaveOffset)
            const botWhite = botKb.keys.filter(k => k.type === 'white')
            const botBlack = botKb.keys.filter(k => k.type === 'black')
            return [
              renderPiano(h, botWhite, botBlack, botKb.blacks, model.whiteKeys, 'bot', 'piano-bot'),
            ]
          })()
          : []),
        ...(model.bottomPanelMode === 'drums'
          ? [renderDrumPad(h, model.drumVolume)]
          : []),
        h.div([h.Class('keybind-info'), h.Key('keybind'), h.Attribute('tabindex', '0'), h.Attribute('aria-label', t('musicBoxShortcuts', language))], [
          'i',
          h.div([h.Class('tooltip')], [t('musicBoxShortcuts', language)]),
        ]),
      ]),
    ],
  )
}

const renderDrumPad = (h: ReturnType<typeof html<Message>>, drumVolume: number) =>
  h.div([h.Class('drum-pad-panel'), h.Key('drum-pad')], [
    h.div([h.Class('drum-pad-grid')], DRUM_PAD_BUTTONS.map(({ kind, label }) =>
      h.button(
        [
          h.Class('drum-pad-button'),
          h.OnClick(DrumPadHit({ kind })),
          h.Disabled(clampDrumVolume(drumVolume) <= 0),
          h.Attribute('data-drum-kind', kind),
        ],
        [
          h.span([h.Class('drum-pad-kind')], [label]),
          h.span([h.Class('drum-pad-hint')], [kind]),
        ],
      ),
    )),
  ])

// ── Piano keyboard view helper ──────────────────────────────────────────

const pointerStream = createPianoPointerRuntime<Message>({
  document,
  noteOn: pitch => NoteOn({ pitch }),
  noteOff: pitch => NoteOff({ pitch }),
  stopNote: pitch => {
    const typedPitch = MUSICBOX_FREQUENCIES.pitch(pitch)
    if (typedPitch) audioRuntime.stopManualNote(typedPitch)
  },
})

const renderPiano = (
  h: ReturnType<typeof html<Message>>,
  whiteKeys: KeyDef[],
  blackKeys: KeyDef[],
  blacks: Record<string, number>,
  whiteCount: number,
  prefix: string,
  vnodeKey?: string,
) => {
  return h.div([
    h.Class('piano-container'),
    h.Style({ touchAction: 'none' }),
    ...(vnodeKey ? [h.Key(vnodeKey)] : []),
    h.OnMount({
      name: `piano-${prefix}`,
      f: pointerStream,
    }),
  ], [
    h.div([h.Class('piano-keys'), h.Style({ '--white-count': whiteCount.toString() })], [
      ...whiteKeys.map((k, i) =>
        h.div([
          h.Class(`piano-key piano-white${MUSICBOX_FREQUENCIES.get(k.pitch) ? '' : ' piano-key-disabled'}`),
          ...(MUSICBOX_FREQUENCIES.get(k.pitch) ? [h.Attribute('data-pitch', k.pitch)] : []),
          h.Key(`${prefix}-${k.pitch}`),
          h.Style({ left: `calc(${i} / ${whiteCount} * 100%)`, width: `calc(100% / ${whiteCount})` }),
        ], [
          h.div([h.Class('piano-key-glow')], []),
          h.div([h.Class('piano-key-label')], [k.pitch]),
        ]),
      ),
      ...blackKeys.map(k => {
        const boundary = blacks[k.pitch] ?? 1
        return h.div([
          h.Class(`piano-key piano-black${MUSICBOX_FREQUENCIES.get(k.pitch) ? '' : ' piano-key-disabled'}`),
          ...(MUSICBOX_FREQUENCIES.get(k.pitch) ? [h.Attribute('data-pitch', k.pitch)] : []),
          h.Key(`${prefix}-${k.pitch}`),
          h.Style({ left: `calc(${boundary} / ${whiteCount} * 100%)` }),
        ], [
          h.div([h.Class('piano-key-glow')], []),
        ])
      }),
    ]),
  ])
}
