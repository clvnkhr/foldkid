import { ClickedLandingGame, ClickedRandomGame, LandingGameNameSpoken, LandingRandomChosen, ClickedCharacterLab } from './message'
import { ClickedSoundSnacks, ClickedNumberBus, ClickedColorMixing, ClickedSequenceWords, ClickedTarot, ClickedEarlyLearning, ClickedStorybook, ClickedReadingLessons, ClickedSoundSwap } from './message'
import { PageSoundSnacks, PageNumberBus, PageColorMixing, PageSequenceWords, PageTarot, PageCharacterLab, PageEarlyLearning, PageStorybook, PageReadingLessons, PageSoundSwap } from './route'
import * as ColorMixing from './games/colorMixing'
import * as SequenceWords from './games/sequenceWords'
import * as Tarot from './games/tarot'
import { Effect, Match as M, Option, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { Document, html, type Html } from 'foldkit/html'

import { ApplyImport, CancelResetSettings, ClickedAudioTest, ClickedBsl, ClickedBubbles, ClickedBubbles3d, ClickedHandwriting, ClickedChineseHandwriting, ClickedDotShapes, ClickedShapeMatch, ClickedPicnicBasket, ClickedCounter, ClickedDarkMode, ClickedFindIt, ClickedGrowingNumbers, ClickedLanding, ClickedDraw, ClickedMagneticBlocks, ClickedMemory, ClickedMusicBox, ClickedPhonemeGarden, ClickedRps, ClickedShapeWorkshop, ClickedSpeakerCalculator, ClickedSettings, ClickedTalkingClock, ClickedTalkingKeyboard, ClickedWhackamole, ClickedPattern, ConfirmResetSettings, CopyExportData, DismissMessage, ExportSettings, ImportSettings, ImportedSettings, LandingDragEnded, LandingDragStarted, LandingDroppedOn, LandingSettingsDragEnded, LandingSettingsDragStarted, LandingSettingsDroppedOn, LandingToggleGameVisibility, ResetSettings, SetExportData, SetLanguage, SetSpeechPitch, SetSpeechRate, SettingsDragEnded, SettingsDragMoved, SettingsDragStarted, SettingsImportFailed, SettingsPersisted, SystemDarkModeChanged, ToggleMute, ToggleVoiceLog } from './message'

import { Page, PageAudioTest, PageBsl, PageBubbles, PageBubbles3d, PageHandwriting, PageChineseHandwriting, PageDotShapes, PageShapeMatch, PagePicnicBasket, PageCounter, PageFindIt, PageGrowingNumbers, PageLanding, PageDraw, PageMagneticBlocks, PageMemory, PageMusicBox, PagePhonemeGarden, PageRps, PageShapeWorkshop, PageSpeakerCalculator, PageTalkingClock, PageTalkingKeyboard, PageWhackamole, PagePattern } from './route'

import * as Handwriting from './games/handwriting'
import * as ChineseHandwriting from './games/chineseHandwriting'
import * as CharacterLab from './games/characterLab'
import * as DotShapes from './games/dotShapes'
import * as ShapeMatch from './games/shapeMatch'
import * as PicnicBasket from './games/picnicBasket'
import * as EarlyLearning from './games/earlyLearning'
import { EarlyLearningRoom, earlyLearningRooms } from './games/earlyLearningCatalogue'
import * as Storybook from './games/storybook'
import * as ReadingLessons from './games/readingLessons'
import * as SoundSwap from './games/soundSwap'
import * as SoundSnacks from './games/soundSnacks'
import * as NumberBus from './games/numberBus'
import { toyIcon } from './games/toyStage'
import * as FindIt from './games/findit'
import * as MusicBox from './games/musicbox'
import * as Counter from './games/counter'
import * as Bubbles from './games/bubbles'
import * as Bubbles3d from './games/bubbles3d'
import * as Draw from './games/draw'
import * as Memory from './games/memory'
import * as PhonemeGarden from './games/phonemeGarden'
import * as SpeakerCalculator from './games/speakerCalculator/main'
import * as Whackamole from './games/whackamole/main'
import * as Pattern from './games/pattern/main'
import * as Bsl from './games/bsl/main'
import * as Rps from './games/rps/main'
import * as MagneticBlocks from './games/magneticBlocks'
import * as TalkingKeyboard from './games/talkingKeyboard'
import * as TalkingClock from './games/talkingClock'
import * as GrowingNumbers from './games/growingNumbers'
import * as ShapeWorkshop from './games/shapeWorkshop'
import { LANDING_GAME_COUNT, LANDING_GAMES, view as landingView } from './pages/landing'
import { legacyLandingMap, mergeActivityOrder, mergeActivityVisibility } from './pages/landingEarlyLearningMigration'
import * as AudioTest from './pages/audiotest'
import { Language, normalizeLanguage, t, tf } from './i18n'
import { DEFAULT_SPEECH_PITCH, DEFAULT_SPEECH_RATE, speak } from './speech'
import { mountAudioFeedbackScope } from './audio'
import { mountVoiceDiagnostics } from './voiceDiagnostics'
import { pointerReorder } from './pointerReorder'
import { multitouchClickStream, withMultitouchClicks } from './multitouch'
import { mountOfflineAssets } from './offline'
import { settingsResizeStream } from './subscriptions'

const ICON_UNMUTED = '🔊'
const ICON_MUTED = '🔇'
const ICON_TEXT_MODE = '📝'
const ICON_VOICE_MODE = '🔊'

// PERSISTENCE

const STORAGE_KEY = 'foldkid-settings'
const SETTINGS_VERSION = 1
const DEFAULT_LANDING_ORDER = Array.from({ length: LANDING_GAME_COUNT }, (_, i) => i)
const LANDING_IDS = LANDING_GAMES.map(game => game.title as string)
const DEFAULT_LANDING_HIDDEN_GAMES = LANDING_GAMES.map(() => false)

const DarkModeValues = ['auto', 'light', 'dark'] as const
type DarkMode = typeof DarkModeValues[number]
const DarkModeType = S.Union([S.Literal('auto'), S.Literal('light'), S.Literal('dark')])
const SettingsOverlay = S.Union([S.Literal(''), S.Literal('export'), S.Literal('import')])

const PersistedSettingsSchema = S.Struct({
  version: S.optionalKey(S.Number),
  language: S.optionalKey(Language),
  darkMode: S.optionalKey(DarkModeType),
  muted: S.optionalKey(S.Boolean),
  voiceLogEnabled: S.optionalKey(S.Boolean),
  speechRate: S.optionalKey(S.Number),
  speechPitch: S.optionalKey(S.Number),
  counterDisplayMode: S.optionalKey(Counter.DisplayMode),
  findItAnyWins: S.optionalKey(S.Boolean),
  findItVoiceMode: S.optionalKey(S.Boolean),
  findItPairsMode: S.optionalKey(S.Boolean),
  findItEnabledPacks: S.optionalKey(S.Array(FindIt.EmojiPackKey)),
  // Legacy only: accepted so older saved settings/imports still decode, then ignored.
  bubblesPopLabel: S.optionalKey(S.Boolean),
  bubblesSayColor: S.optionalKey(S.Boolean),
  bubblesShapeMode: S.optionalKey(S.Boolean),
  drawTopN: S.optionalKey(S.Number),
  drawRecognitionMode: S.optionalKey(Draw.RecognitionMode),
  drawTargetOrderMode: S.optionalKey(Draw.TargetOrderMode),
  drawFreeMode: S.optionalKey(S.Boolean),
  drawIncludeSingle: S.optionalKey(S.Boolean),
  drawIncludePairs: S.optionalKey(S.Boolean),
  drawIncludeNumbers: S.optionalKey(S.Boolean),
  drawIncludeLetters: S.optionalKey(S.Boolean),
  rpsGigaChad: S.optionalKey(S.Boolean),
  magneticBlocksBreakSpeed: S.optionalKey(S.Number),
  talkingKeyboardEnabledPacks: S.optionalKey(S.Array(TalkingKeyboard.WordPackKey)),
  memoryEnabledPacks: S.optionalKey(S.Array(FindIt.EmojiPackKey)),
  musicBoxSongOrder: S.optionalKey(S.Array(S.Number)),
  musicBoxHiddenSongs: S.optionalKey(S.Array(S.Boolean)),
  musicBoxDrumVolume: S.optionalKey(S.Number),
  musicBoxAccompanimentStyle: S.optionalKey(S.Union([S.Literal('off'), S.Literal('chords'), S.Literal('arpeggio')])),
  musicBoxAccompanimentVolume: S.optionalKey(S.Number),
  landingCatalogue: S.optionalKey(S.Array(S.String)),
  landingOrder: S.optionalKey(S.Array(S.Number)),
  landingHiddenGames: S.optionalKey(S.Array(S.Boolean)),
})
type PersistedSettings = typeof PersistedSettingsSchema.Type

const SettingsExportSchema = S.Struct({
  version: S.Number,
  exportedAt: S.optionalKey(S.String),
  settings: PersistedSettingsSchema,
})

const decodePersistedSettings = S.decodeUnknownOption(PersistedSettingsSchema)
const decodeSettingsExport = S.decodeUnknownOption(SettingsExportSchema)

const loadSettings = (): Partial<PersistedSettings> => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return {}
    const decoded = decodePersistedSettings(JSON.parse(raw))
    return Option.isSome(decoded) ? decoded.value : {}
  } catch {
    return {}
  }
}

const isDarkMode = (value: string | undefined): value is DarkMode =>
  value !== undefined && (DarkModeValues as readonly string[]).includes(value)

const sanitizeDarkMode = (value: string | undefined, fallback: DarkMode): DarkMode =>
  isDarkMode(value) ? value : fallback

const sameStringArray = (a: readonly string[], b: readonly string[]): boolean =>
  a.length === b.length && a.every((value, index) => value === b[index])

const validCatalogue = (ids: readonly string[]): boolean =>
  ids.length > 0 && new Set(ids).size === ids.length && ids.every(id => LANDING_IDS.includes(id))

const isLandingOrder = (value: readonly number[] | undefined, ids?: readonly string[]): value is number[] =>
  Array.isArray(value) && value.length > 0 &&
  (ids ? validCatalogue(ids) && value.length === ids.length : value.length <= 38 || value.length === 47) &&
  new Set(value).size === value.length &&
  value.every(index => Number.isInteger(index) && index >= 0 && index < value.length)

const landingMap = (length: number, ids?: readonly string[]) =>
  ids ? ids.map(id => LANDING_IDS.indexOf(id)) : legacyLandingMap(length)

const normalizeLandingOrder = (order: readonly number[], ids?: readonly string[]): readonly number[] => {
  const merged = mergeActivityOrder(order, landingMap(order.length, ids))
  const included = new Set(merged)
  return [...merged, ...DEFAULT_LANDING_ORDER.filter(index => !included.has(index))]
}

const normalizeLandingHiddenGames = (value: readonly boolean[] | undefined, ids?: readonly string[]): boolean[] => {
  if (!Array.isArray(value) || (ids && !validCatalogue(ids))) return [...DEFAULT_LANDING_HIDDEN_GAMES]
  const map = landingMap(value.length, ids)
  const hidden = DEFAULT_LANDING_ORDER.map(index => mergeActivityVisibility(value, map, index))
  return hidden.every(Boolean) ? [...DEFAULT_LANDING_HIDDEN_GAMES] : hidden
}

const normalizeSongOrder = (value: readonly number[] | undefined, fallback: readonly number[]): number[] => {
  if (!Array.isArray(value)) return [...fallback]
  const seen = new Set<number>()
  const valid = value.filter((index): index is number => {
    if (!Number.isInteger(index) || index < 0 || index >= MusicBox.SONGS.length || seen.has(index)) return false
    seen.add(index)
    return true
  })
  const missing = MusicBox.SONGS
    .map((_, index) => index)
    .filter(index => !seen.has(index))
  return [...valid, ...missing]
}

const normalizeHiddenSongs = (value: readonly boolean[] | undefined): boolean[] => {
  const hidden = MusicBox.SONGS.map((_, index) => value?.[index] === true)
  return hidden.every(Boolean) ? MusicBox.SONGS.map(() => false) : hidden
}

const normalizeDrumVolume = (value: number | undefined, fallback: number): number =>
  value === undefined ? fallback : Math.min(1, Math.max(0, value))

const normalizeAccompanimentVolume = (value: number | undefined, fallback: number): number =>
  value !== undefined && Number.isFinite(value) ? Math.round(Math.min(1, Math.max(0, value)) * 100) / 100 : fallback

const moveArrayItem = <A>(items: readonly A[], from: number, to: number): A[] => {
  const next = [...items]
  const [moved] = next.splice(from, 1)
  if (moved !== undefined) next.splice(to, 0, moved)
  return next
}

const buildSettingsData = (model: Model): PersistedSettings => ({
  version: SETTINGS_VERSION,
  language: model.language,
  darkMode: model.darkMode,
  muted: model.muted,
  voiceLogEnabled: model.voiceLogEnabled,
  speechRate: model.speechRate,
  speechPitch: model.speechPitch,
  counterDisplayMode: model.counter.displayMode,
  findItAnyWins: model.findIt.anyWins,
  findItVoiceMode: model.findIt.voiceMode,
  findItPairsMode: model.findIt.pairsMode,
  findItEnabledPacks: model.findIt.enabledPacks,
  bubblesSayColor: model.bubbles.sayColor,
  bubblesShapeMode: model.bubbles.shapeMode,
  drawTopN: model.draw.topN,
  drawRecognitionMode: model.draw.recognitionMode,
  drawTargetOrderMode: model.draw.targetOrderMode,
  drawFreeMode: model.draw.freeMode,
  drawIncludeSingle: model.draw.includeSingle,
  drawIncludePairs: model.draw.includePairs,
  drawIncludeNumbers: model.draw.includeNumbers,
  drawIncludeLetters: model.draw.includeLetters,
  rpsGigaChad: model.rps.gigaChad,
  magneticBlocksBreakSpeed: model.magneticBlocks.breakSpeed,
  talkingKeyboardEnabledPacks: model.talkingKeyboard.enabledPacks,
  memoryEnabledPacks: model.memory.enabledPacks,
  musicBoxSongOrder: model.musicBox.songOrder,
  musicBoxHiddenSongs: model.musicBox.hiddenSongs,
  musicBoxDrumVolume: model.musicBox.drumVolume,
  musicBoxAccompanimentStyle: model.musicBox.accompanimentStyle,
  musicBoxAccompanimentVolume: model.musicBox.accompanimentVolume,
  landingCatalogue: LANDING_IDS,
  landingOrder: model.landingOrder,
  landingHiddenGames: model.landingHiddenGames,
})

const persistSettings = (model: Model): Command.Command<Message> => {
  const settings = buildSettingsData(model)
  return {
    name: 'PersistSettings',
    effect: Effect.sync(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
    }).pipe(Effect.as(SettingsPersisted())),
  }
}

const removeSettings = (): Command.Command<Message> => ({
  name: 'RemoveSettings',
  effect: Effect.sync(() => {
    localStorage.removeItem(STORAGE_KEY)
  }).pipe(Effect.as(SettingsPersisted())),
})

const copyExportCmd = (text: string): Command.Command<Message> => ({
  name: 'CopyExport',
  effect: Effect.sync(() => {
    navigator.clipboard.writeText(text).catch(() => {})
  }).pipe(Effect.as(DismissMessage())),
})

// MODEL

export const Model = S.Struct({
  page: Page,
  darkMode: DarkModeType,
  language: Language,
  showSettings: S.Boolean,
  muted: S.Boolean,
  voiceLogEnabled: S.Boolean,
  speechRate: S.Number,
  speechPitch: S.Number,
  musicBox: MusicBox.Model,
  counter: Counter.Model,
  findIt: FindIt.Model,
  bubbles: Bubbles.Model,
  bubbles3d: Bubbles3d.Model,
  handwriting: Handwriting.Model,
  chineseHandwriting: ChineseHandwriting.Model,
  characterLab: CharacterLab.Model,
  dotShapes: DotShapes.Model,
  shapeMatch: ShapeMatch.Model,
  picnicBasket: PicnicBasket.Model,
  colorMixing: ColorMixing.Model,
  sequenceWords: SequenceWords.Model,
  tarot: Tarot.Model,
  draw: Draw.Model,
  memory: Memory.Model,
  phonemeGarden: PhonemeGarden.Model,
  speakerCalculator: SpeakerCalculator.Model,
  whackamole: Whackamole.Model,
  pattern: Pattern.Model,
  bsl: Bsl.Model,
  rps: Rps.Model,
  magneticBlocks: MagneticBlocks.Model,
  talkingKeyboard: TalkingKeyboard.Model,
  talkingClock: TalkingClock.Model,
  growingNumbers: GrowingNumbers.Model,
  shapeWorkshop: ShapeWorkshop.Model,
  earlyLearning: EarlyLearning.Model,
  storybook: Storybook.Model,
  readingLessons: ReadingLessons.Model,
  soundSwap: SoundSwap.Model,
  soundSnacks: SoundSnacks.Model,
  numberBus: NumberBus.Model,
  settingsPanelWidth: S.Number,
  isDraggingSettings: S.Boolean,
  settingsDragStartMouseX: S.Number,
  showResetConfirm: S.Boolean,
  importExportMessage: S.String,
  exportData: S.String,
  settingsOverlay: SettingsOverlay,
  landingRandomToken: S.Number,
  landingOrder: S.Array(S.Number),
  landingHiddenGames: S.Array(S.Boolean),
  landingDragIndex: S.Number,
  landingDragSource: S.Union([S.Literal('landing'), S.Literal('settings'), S.Null]),
})

export type Model = typeof Model.Type

// MESSAGES

export const Message = S.Union([
  ClickedLanding,
  ClickedLandingGame,
  LandingGameNameSpoken,
  ClickedRandomGame,
  LandingRandomChosen,
  ClickedDarkMode,
  ClickedSettings,
  SetLanguage,
  SystemDarkModeChanged,
  ToggleMute,
  ToggleVoiceLog,
  SetSpeechRate,
  SetSpeechPitch,
  ClickedCounter,
  ClickedFindIt,
  ClickedBubbles,
  ClickedBubbles3d,
  Bubbles3d.ClickedPop,
  Bubbles3d.CreatedBubble,
  Bubbles3d.SelectedShape,
  Bubbles3d.NextShapePage,
  Bubbles3d.ClickedClear,
  Bubbles3d.ClearBubble,
  Bubbles3d.ClearCompleted,
  Bubbles3d.RendererReady,
  Bubbles3d.RendererFailed,
  Bubbles3d.SoundPlayed,
  ClickedHandwriting,
  ClickedChineseHandwriting,
  ChineseHandwriting.Message,
  ClickedCharacterLab,
  CharacterLab.Message,
  ClickedDotShapes,
  ClickedShapeMatch,
  ClickedPicnicBasket,
  ClickedColorMixing,
  ColorMixing.Message,
  ClickedSequenceWords,
  SequenceWords.Message,
  ClickedTarot,
  Tarot.Message,
  PicnicBasket.PickFood,
  PicnicBasket.FoodLanded,
  PicnicBasket.OrderRefreshReady,
  PicnicBasket.BasketArrived,
  PicnicBasket.Entered,
  PicnicBasket.SetLength,
  PicnicBasket.SetRemember,
  PicnicBasket.RepeatOrder,
  PicnicBasket.FeedbackFinished,
  ShapeMatch.PickHome,
  ShapeMatch.SetMode,
  ShapeMatch.MoveFinished,
  ShapeMatch.ReplacementReady,
  ShapeMatch.Entered,
  ShapeMatch.FeedbackFinished,
  DotShapes.ContactStarted,
  DotShapes.ContactMoved,
  DotShapes.ContactEnded,
  DotShapes.ContactCancelled,
  DotShapes.KeyboardPressed,
  DotShapes.SetStars,
  DotShapes.ChangedPicture,
  DotShapes.HeardPicture,
  DotShapes.Undo,
  DotShapes.Clear,
  DotShapes.SoundPlayed,
  Handwriting.SetMode,
  Handwriting.SetCase,
  Handwriting.SetStyle,
  Handwriting.SelectedTarget,
  Handwriting.NextTarget,
  Handwriting.NextTargetPage,
  Handwriting.RandomTarget,
  Handwriting.RandomTargetSelected,
  Handwriting.TargetSpoken,
  Handwriting.PreviousTarget,
  Handwriting.Restarted,
  Handwriting.PenStarted,
  Handwriting.PenMoved,
  Handwriting.PenEnded,
  Handwriting.PenCancelled,
  Handwriting.KeyboardPressed,
  Handwriting.KeyboardLifted,
  Handwriting.SoundPlayed,
  ClickedDraw,
  ClickedMusicBox,
  ClickedMemory,
  ClickedPhonemeGarden,
  ClickedAudioTest,
  AudioTest.FeedbackRequested,
  AudioTest.FeedbackFinished,
  ClickedSpeakerCalculator,
  ClickedWhackamole,
  ClickedPattern,
  ClickedBsl,
  ClickedRps,
  ClickedMagneticBlocks,
  ClickedTalkingKeyboard,
  ClickedTalkingClock,
  ClickedGrowingNumbers,
  ClickedShapeWorkshop,
  ClickedEarlyLearning,
  EarlyLearning.Message,
  ClickedStorybook,
  Storybook.Message,
  ClickedReadingLessons,
  ReadingLessons.Message,
  ClickedSoundSwap,
  SoundSwap.Message,
  ClickedSoundSnacks,
  SoundSnacks.Message,
  ClickedNumberBus,
  NumberBus.Message,
  GrowingNumbers.Message,
  ShapeWorkshop.Shuffle,
  ShapeWorkshop.Shuffled,
  ShapeWorkshop.DroppedPiece,
  ShapeWorkshop.TapPiece,
  ShapeWorkshop.PieceFlightFinished,
  ShapeWorkshop.NextPuzzle,
  ShapeWorkshop.PreviousPuzzle,
  ShapeWorkshop.ReplayPuzzle,
  ShapeWorkshop.SoundPlayed,
  MagneticBlocks.Message,
  TalkingKeyboard.PressedLetter,
  TalkingKeyboard.AskQuestion,
  TalkingKeyboard.SetWordPackEnabled,
  TalkingKeyboard.SoundPlayed,
  TalkingClock.SetTime,
  TalkingClock.WindToNow,
  TalkingClock.FinishWinding,
  TalkingClock.FinishWindSettling,
  TalkingClock.SpeakTime,
  TalkingClock.SetPhraseStyle,
  TalkingClock.CheckCurrentTime,
  TalkingClock.SoundPlayed,
  LandingDragStarted,
  LandingDroppedOn,
  LandingDragEnded,
  LandingSettingsDragStarted,
  LandingSettingsDroppedOn,
  LandingSettingsDragEnded,
  LandingToggleGameVisibility,
  Counter.PointerDown,
  Counter.PressCancelled,
  Counter.PressedIncrement,
  Counter.PressedDecrement,
  Counter.ClickedReset,
  Counter.SetDisplayMode,
  Counter.SetTiltGravity,
  FindIt.ClickedCell,
  FindIt.ClickedNext,
  FindIt.SetAnyWins,
  FindIt.SetVoiceMode,
  FindIt.SetPairsMode,
  FindIt.SetEmojiPackEnabled,
  FindIt.ReplayQuestion,
  FindIt.ClickedCollectionEmoji,
  FindIt.SetDragIndex,
  FindIt.DroppedOn,
  FindIt.DragEnded,
  FindIt.GridDragStarted,
  FindIt.GridDroppedOn,
  FindIt.GridDragEnded,
  FindIt.ClickedReset,
  FindIt.DismissTooltip,
  Bubbles.ClickedPop,
  Bubbles.ClickedReset,
  Bubbles.ClearBubble,
  Bubbles.ClearCompleted,
  Counter.SoundPlayed,
  FindIt.SoundPlayed,
  Bubbles.SoundPlayed,
  Bubbles.SetRainbowMode,
  Bubbles.SetSayColor,
  Bubbles.SetShapeMode,
  Bubbles.SetSelectedShape,
  Bubbles.NextShapePage,
  Bubbles.ClickedColor,
  Draw.BoardRecognized,
  Draw.SubmitBoard,
  Draw.NextRound,
  Draw.SkipTarget,
  Draw.ShuffleTarget,
  Draw.ClearBoard,
  Draw.SetTopN,
  Draw.SetRecognitionMode,
  Draw.SetTargetOrderMode,
  Draw.SetFreeMode,
  Draw.SetIncludeSingle,
  Draw.SetIncludePairs,
  Draw.SetIncludeNumbers,
  Draw.SetIncludeLetters,
  Draw.SetInkColor,
  Draw.SetBrushSize,
  Draw.RecognitionFailed,
  Memory.ClickedCard,
  Memory.ClickedReset,
  Memory.SetEmojiPackEnabled,
  Memory.BeginClosing,
  Memory.PreviewFinished,
  PhonemeGarden.Message,
  SpeakerCalculator.ClickedClear,
  SpeakerCalculator.ClickedClearEntry,
  SpeakerCalculator.ClickedDelete,
  SpeakerCalculator.ClickedDigit,
  SpeakerCalculator.ClickedOperator,
  SpeakerCalculator.ClickedDecimal,
  SpeakerCalculator.ClickedEquals,
  SpeakerCalculator.ClickedNegate,
  SpeakerCalculator.ClickedPercent,
  SpeakerCalculator.ClickedRandom,
  SpeakerCalculator.Rolled,
  SpeakerCalculator.ClickedSay,
  SpeakerCalculator.ClickedTheme,
  SpeakerCalculator.SpeakCompleted,
  Whackamole.ClickedHole,
  Whackamole.Tick,
  Whackamole.StartGame,
  Whackamole.SoundPlayed,
  Pattern.ClickedTile,
  Pattern.StartGame,
  Pattern.SoundPlayed,
  Pattern.ShowTile,
  Pattern.StartPlaying,
  Rps.Picked,
  Rps.StartGame,
  Rps.SoundPlayed,
  Rps.SetGigaChad,
  Bsl.ClickedLetter,
  Bsl.ClickedReset,
  Bsl.NextRound,
  Bsl.SoundPlayed,
  MusicBox.Play,
  MusicBox.Stop,
  MusicBox.SetSong,
  MusicBox.SetCollection,
  MusicBox.SetInstrument,
  MusicBox.SongEnded,
  MusicBox.PreviousSong,
  MusicBox.SkipSong,
  MusicBox.NoteOn,
  MusicBox.NoteOff,
  MusicBox.AddKey,
  MusicBox.RemoveKey,
  MusicBox.OctaveUp,
  MusicBox.OctaveDown,
  MusicBox.ToggleBottomKeyboard,
  MusicBox.SetBottomPanelMode,
  MusicBox.ShiftBottom,
  MusicBox.ShiftTop,
  MusicBox.TempoUp,
  MusicBox.TempoDown,
  MusicBox.ToggleLyrics,
  MusicBox.TogglePause,
  MusicBox.TransposeUp,
  MusicBox.TransposeDown,
  MusicBox.CycleRepeatMode,
  MusicBox.SetDrumVolume,
  MusicBox.SetAccompanimentStyle,
  MusicBox.SetAccompanimentVolume,
  MusicBox.DrumPadHit,
  MusicBox.ToggleSongVisibility,
  MusicBox.SongDragStarted,
  MusicBox.SongDroppedOn,
  MusicBox.SongDragEnded,
  SettingsPersisted,
  SettingsDragStarted,
  SettingsDragMoved,
  SettingsDragEnded,
  ResetSettings,
  ConfirmResetSettings,
  CancelResetSettings,
  ExportSettings,
  CopyExportData,
  ImportSettings,
  ImportedSettings,
  SettingsImportFailed,
  DismissMessage,
  SetExportData,
  ApplyImport,
])

export type Message = typeof Message.Type

// INIT

export const init = (): readonly [Model, ReadonlyArray<Command.Command<Message>>] => initialModel(loadSettings())

const initialModel = (saved: Partial<PersistedSettings>): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const language = normalizeLanguage(saved.language)
  const speechRate = saved.speechRate ?? DEFAULT_SPEECH_RATE
  const speechPitch = saved.speechPitch ?? DEFAULT_SPEECH_PITCH
  const pairsMode = saved.findItPairsMode ?? false
  const findItEnabledPacks = FindIt.normalizeEmojiPackKeys(saved.findItEnabledPacks)
  const findItInit = FindIt.init(pairsMode, findItEnabledPacks)
  const cmds: Command.Command<Message>[] = []
  const voiceMode = saved.findItVoiceMode ?? false
  if (voiceMode && !saved.findItAnyWins && !saved.muted) {
    cmds.push(speak(tf('whereIs', language, FindIt.emojiName(findItInit.target, language)), FindIt.SoundPlayed(), { rate: speechRate, pitch: speechPitch, lang: language }))
  }
  const musicBoxInit = MusicBox.init()
  const musicBoxSongOrder = normalizeSongOrder(saved.musicBoxSongOrder, musicBoxInit.songOrder)
  const musicBoxHiddenSongs = normalizeHiddenSongs(saved.musicBoxHiddenSongs)
  return [
    {
      page: PageLanding(),
      darkMode: sanitizeDarkMode(saved.darkMode, 'auto'),
      language,
      showSettings: false,
      muted: saved.muted ?? false,
      voiceLogEnabled: saved.voiceLogEnabled ?? false,
      speechRate,
      speechPitch,
      musicBox: {
        ...musicBoxInit,
        songOrder: musicBoxSongOrder,
        hiddenSongs: musicBoxHiddenSongs,
        selectedSong: musicBoxSongOrder.find(index => !musicBoxHiddenSongs[index]) ?? 0,
        drumVolume: normalizeDrumVolume(saved.musicBoxDrumVolume, musicBoxInit.drumVolume),
        accompanimentStyle: saved.musicBoxAccompanimentStyle ?? musicBoxInit.accompanimentStyle,
        accompanimentVolume: normalizeAccompanimentVolume(saved.musicBoxAccompanimentVolume, musicBoxInit.accompanimentVolume),
      },
      counter: {
        ...Counter.init,
        displayMode: saved.counterDisplayMode ?? Counter.init.displayMode,
      },
      findIt: { ...findItInit, anyWins: saved.findItAnyWins ?? false, voiceMode, pairsMode, enabledPacks: findItEnabledPacks },
      bubbles: {
        ...Bubbles.init(),
        sayColor: saved.bubblesSayColor ?? false,
        shapeMode: saved.bubblesShapeMode ?? false,
      },
      bubbles3d: Bubbles3d.init(),
      handwriting: Handwriting.init(),
      chineseHandwriting: ChineseHandwriting.init(),
      characterLab: CharacterLab.init(),
      dotShapes: DotShapes.init(),
      shapeMatch: ShapeMatch.init(),
      picnicBasket: PicnicBasket.init(),
      colorMixing: ColorMixing.init(),
      sequenceWords: SequenceWords.init(),
      tarot: Tarot.init(),
      draw: Draw.normalizeTargetForPool({
        ...Draw.init(),
        topN: Draw.normalizeTopN(saved.drawTopN),
        recognitionMode: saved.drawRecognitionMode ?? Draw.DEFAULT_RECOGNITION_MODE,
        targetOrderMode: saved.drawTargetOrderMode ?? Draw.DEFAULT_TARGET_ORDER_MODE,
        freeMode: saved.drawFreeMode ?? false,
        includeSingle: saved.drawIncludeSingle ?? true,
        includePairs: saved.drawIncludePairs ?? true,
        includeNumbers: saved.drawIncludeNumbers ?? true,
        includeLetters: saved.drawIncludeLetters ?? true,
      }),
      memory: Memory.init(saved.memoryEnabledPacks),
      phonemeGarden: PhonemeGarden.init(),
      speakerCalculator: SpeakerCalculator.init,
      whackamole: Whackamole.init,
      pattern: Pattern.init,
      bsl: Bsl.init(),
      rps: Rps.init,
      magneticBlocks: {
        ...MagneticBlocks.init,
        breakSpeed: MagneticBlocks.normalizeBreakSpeed(saved.magneticBlocksBreakSpeed ?? MagneticBlocks.init.breakSpeed),
      },
      talkingKeyboard: TalkingKeyboard.init(saved.talkingKeyboardEnabledPacks),
      talkingClock: TalkingClock.init(),
      growingNumbers: GrowingNumbers.init,
      shapeWorkshop: ShapeWorkshop.init,
      earlyLearning: EarlyLearning.init(),
      storybook: Storybook.init,
      readingLessons: ReadingLessons.init,
      soundSwap: SoundSwap.init,
      soundSnacks: SoundSnacks.init,
      numberBus: NumberBus.init,
      settingsPanelWidth: 150,
      isDraggingSettings: false,
      settingsDragStartMouseX: 0,
      showResetConfirm: false,
      importExportMessage: '',
      exportData: '',
      settingsOverlay: '',
      landingRandomToken: 0,
      landingOrder: isLandingOrder(saved.landingOrder, saved.landingCatalogue)
        ? normalizeLandingOrder(saved.landingOrder, saved.landingCatalogue)
        : [...DEFAULT_LANDING_ORDER],
      landingHiddenGames: normalizeLandingHiddenGames(saved.landingHiddenGames, saved.landingCatalogue),
      landingDragIndex: -1,
      landingDragSource: null,
    },
    cmds,
  ]
}

// UPDATE

const updateCounter = (
  model: Model,
  message: Counter.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Counter.update(model.counter, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, counter: next }, cmds]
}

const updateFindIt = (
  model: Model,
  message: FindIt.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = FindIt.update(model.findIt, message, model.muted, model.language, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, findIt: next }, cmds]
}

const updateMusicBox = (
  model: Model,
  message: MusicBox.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = MusicBox.update(model.musicBox, message)
  return [{ ...model, musicBox: MusicBox.withVisibleSong(next) }, cmds]
}

const updateBubbles3d = (
  model: Model,
  message: Bubbles3d.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Bubbles3d.update(model.bubbles3d, message, model.muted, model.language, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, bubbles3d: next }, cmds]
}

const updateHandwriting = (
  model: Model,
  message: Handwriting.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageHandwriting' && (message._tag.startsWith('HandwritingPen') || message._tag.startsWith('HandwritingKeyboard'))) return [model, []]
  const [next, commands] = Handwriting.update(model.handwriting, message, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, handwriting: next }, commands]
}

const updateChineseHandwriting = (
  model: Model,
  message: ChineseHandwriting.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageChineseHandwriting') return [model, []]
  const [next, commands] = ChineseHandwriting.update(model.chineseHandwriting, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, chineseHandwriting: next }, commands]
}

const updateCharacterLab = (model: Model, message: CharacterLab.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageCharacterLab') return [model, []]
  const [next, commands] = CharacterLab.update(model.characterLab, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [next === model.characterLab ? model : { ...model, characterLab: next }, commands]
}

const updateColorMixing = (model: Model, message: ColorMixing.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageColorMixing') return [model, []]
  const [next, commands] = ColorMixing.update(model.colorMixing, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch, lang: model.language })
  return [{ ...model, colorMixing: next }, commands]
}

const updateSequenceWords = (model: Model, message: SequenceWords.Message, introduction?: string): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageSequenceWords') return [model, []]
  const [next, commands] = SequenceWords.update(model.sequenceWords, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch, lang: model.language,
  }, introduction)
  return [{ ...model, sequenceWords: next }, commands]
}

const updateTarot = (model: Model, message: Tarot.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageTarot') return [model, []]
  const [next, commands] = Tarot.update(model.tarot, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch, lang: model.language })
  return [{ ...model, tarot: next }, commands]
}

const updateEarlyLearning = (
  model: Model, message: EarlyLearning.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (message._tag === 'EarlyLearningSoundPlayed' || model.page._tag !== 'PageEarlyLearning' ||
    message.room !== model.page.room || model.showSettings) return [model, []]
  const [earlyLearning, commands] = EarlyLearning.update(model.earlyLearning, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch,
  })
  return [earlyLearning === model.earlyLearning ? model : { ...model, earlyLearning }, commands]
}

const updateStorybook = (model: Model, message: Storybook.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageStorybook' || model.showSettings) return [model, []]
  const [storybook, commands] = Storybook.update(model.storybook, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch,
  })
  return [storybook === model.storybook ? model : { ...model, storybook }, commands]
}

const updateSoundSwap = (model: Model, message: SoundSwap.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageSoundSwap' || model.showSettings) return [model, []]
  const [soundSwap, commands] = SoundSwap.update(model.soundSwap, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch,
  })
  return [soundSwap === model.soundSwap ? model : { ...model, soundSwap }, commands]
}

const updateNumberBus = (model: Model, message: NumberBus.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageNumberBus' || model.showSettings) return [model, []]
  const [numberBus, commands] = NumberBus.update(model.numberBus, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch,
  })
  return [numberBus === model.numberBus ? model : { ...model, numberBus }, commands]
}

const updateSoundSnacks = (model: Model, message: SoundSnacks.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageSoundSnacks' || model.showSettings) return [model, []]
  const [soundSnacks, commands] = SoundSnacks.update(model.soundSnacks, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch,
  })
  return [soundSnacks === model.soundSnacks ? model : { ...model, soundSnacks }, commands]
}

const updateReadingLessons = (model: Model, message: ReadingLessons.Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageReadingLessons' || (model.showSettings && message._tag !== 'ReadingLessonsSettled')) return [model, []]
  const [readingLessons, commands] = ReadingLessons.update(model.readingLessons, message)
  return [readingLessons === model.readingLessons ? model : { ...model, readingLessons }, commands]
}

const updatePicnicBasket = (
  model: Model,
  message: PicnicBasket.Message,
  introduction?: string,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PagePicnicBasket') return [model, []]
  const [next, commands] = PicnicBasket.update(model.picnicBasket, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch, lang: model.language,
  }, introduction)
  return [{ ...model, picnicBasket: next }, commands]
}

const updateShapeMatch = (
  model: Model,
  message: ShapeMatch.Message,
  introduction?: string,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageShapeMatch') return [model, []]
  const [next, commands] = ShapeMatch.update(model.shapeMatch, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch, lang: model.language,
  }, introduction)
  return [{ ...model, shapeMatch: next }, commands]
}

const updateDotShapes = (
  model: Model,
  message: DotShapes.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageDotShapes' || model.showSettings) return [model, []]
  const [next, commands] = DotShapes.update(model.dotShapes, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch, lang: model.language,
  })
  return [{ ...model, dotShapes: next }, commands]
}

const updateBubbles = (
  model: Model,
  message: Bubbles.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Bubbles.update(model.bubbles, message, model.muted, model.language, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, bubbles: next }, cmds]
}

const updateDraw = (
  model: Model,
  message: Draw.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Draw.update(model.draw, message)
  return [{ ...model, draw: next }, cmds]
}

const updateMemory = (
  model: Model,
  message: Memory.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Memory.update(model.memory, message)
  return [{ ...model, memory: next }, cmds]
}

const updatePhonemeGarden = (
  model: Model,
  message: PhonemeGarden.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PagePhonemeGarden' || model.showSettings) return [model, []]
  const [next, cmds] = PhonemeGarden.update(model.phonemeGarden, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch,
  })
  return [model.phonemeGarden === next ? model : { ...model, phonemeGarden: next }, cmds]
}

const updateWhackamole = (
  model: Model,
  message: Whackamole.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Whackamole.update(model.whackamole, message, model.muted)
  return [{ ...model, whackamole: next }, cmds]
}

const updatePattern = (
  model: Model,
  message: Pattern.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Pattern.update(model.pattern, message, model.muted)
  return [{ ...model, pattern: next }, cmds]
}

const updateRps = (
  model: Model,
  message: Rps.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Rps.update(model.rps, message, model.muted)
  return [{ ...model, rps: next }, cmds]
}

const updateMagneticBlocks = (
  model: Model,
  message: MagneticBlocks.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageMagneticBlocks' &&
    (message._tag === 'MagneticBlocksCenterView' || message._tag === 'MagneticBlocksZoomView' ||
      message._tag === 'MagneticBlocksTappedGroup')) return [model, []]
  const [next, cmds] = MagneticBlocks.update(model.magneticBlocks, message, model.language, model.muted, {
    rate: model.speechRate, pitch: model.speechPitch, lang: model.language,
  })
  return [next === model.magneticBlocks ? model : { ...model, magneticBlocks: next }, cmds]
}

const updateTalkingKeyboard = (
  model: Model,
  message: TalkingKeyboard.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = TalkingKeyboard.update(model.talkingKeyboard, message, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, talkingKeyboard: next }, cmds]
}

const updateTalkingClock = (
  model: Model,
  message: TalkingClock.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = TalkingClock.update(model.talkingClock, message, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, talkingClock: next }, cmds]
}

const updateGrowingNumbers = (
  model: Model,
  message: GrowingNumbers.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageGrowingNumbers' || model.showSettings) return [model, []]
  const [next, cmds] = GrowingNumbers.update(model.growingNumbers, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, growingNumbers: next }, cmds]
}

const updateShapeWorkshop = (
  model: Model,
  message: ShapeWorkshop.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageShapeWorkshop' || model.showSettings) return [model, []]
  const [next, cmds] = ShapeWorkshop.update(model.shapeWorkshop, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, shapeWorkshop: next }, cmds]
}

const updateBsl = (
  model: Model,
  message: Bsl.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [next, cmds] = Bsl.update(model.bsl, message, model.muted, model.language, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, bsl: next }, cmds]
}

const updateSpeakerCalculator = (
  model: Model,
  message: SpeakerCalculator.Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (model.page._tag !== 'PageSpeakerCalculator' || model.showSettings) return [model, []]
  const [next, cmds] = SpeakerCalculator.update(model.speakerCalculator, message, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })
  return [{ ...model, speakerCalculator: next }, cmds]
}

const cycleDarkMode = (current: DarkMode): DarkMode => {
  if (current === 'auto') return 'light'
  if (current === 'light') return 'dark'
  return 'auto'
}

const applyImportData = (model: Model, s: PersistedSettings): Model => {
  const songOrder = normalizeSongOrder(s.musicBoxSongOrder, model.musicBox.songOrder)
  const hiddenSongs = normalizeHiddenSongs(s.musicBoxHiddenSongs ?? model.musicBox.hiddenSongs)
  const musicBox = MusicBox.withVisibleSong({ ...model.musicBox, songOrder, hiddenSongs })
  const findItAnyWins = s.findItAnyWins ?? model.findIt.anyWins
  const findItVoiceMode = s.findItVoiceMode ?? model.findIt.voiceMode
  const findItPairsMode = s.findItPairsMode ?? model.findIt.pairsMode
  const findItEnabledPacks = FindIt.normalizeEmojiPackKeys(s.findItEnabledPacks ?? model.findIt.enabledPacks)
  const shouldRegenerateFindIt = findItPairsMode !== model.findIt.pairsMode || !sameStringArray(findItEnabledPacks, model.findIt.enabledPacks)
  const importedFindIt = shouldRegenerateFindIt
    ? {
        ...FindIt.init(findItPairsMode, findItEnabledPacks),
        anyWins: findItAnyWins,
        voiceMode: findItVoiceMode,
        pairsMode: findItPairsMode,
        enabledPacks: findItEnabledPacks,
      }
    : {
        ...model.findIt,
        anyWins: findItAnyWins,
        voiceMode: findItVoiceMode,
        pairsMode: findItPairsMode,
        enabledPacks: findItEnabledPacks,
      }

  return {
    ...model,
    settingsOverlay: '',
    language: s.language ?? model.language,
    darkMode: sanitizeDarkMode(s.darkMode, model.darkMode),
    muted: s.muted ?? model.muted,
    speechRate: s.speechRate ?? model.speechRate,
    speechPitch: s.speechPitch ?? model.speechPitch,
    voiceLogEnabled: s.voiceLogEnabled ?? model.voiceLogEnabled,
    counter: {
      ...model.counter,
      displayMode: s.counterDisplayMode ?? model.counter.displayMode,
    },
    findIt: importedFindIt,
    bubbles: {
      ...model.bubbles,
      sayColor: s.bubblesSayColor ?? model.bubbles.sayColor,
      shapeMode: s.bubblesShapeMode ?? model.bubbles.shapeMode,
    },
    draw: Draw.normalizeTargetForPool({
      ...model.draw,
      topN: Draw.normalizeTopN(s.drawTopN ?? model.draw.topN),
      recognitionMode: s.drawRecognitionMode ?? model.draw.recognitionMode,
      targetOrderMode: s.drawTargetOrderMode ?? model.draw.targetOrderMode,
      freeMode: s.drawFreeMode ?? model.draw.freeMode,
      includeSingle: s.drawIncludeSingle ?? model.draw.includeSingle,
      includePairs: s.drawIncludePairs ?? model.draw.includePairs,
      includeNumbers: s.drawIncludeNumbers ?? model.draw.includeNumbers,
      includeLetters: s.drawIncludeLetters ?? model.draw.includeLetters,
    }),
    memory: s.memoryEnabledPacks === undefined
      ? model.memory
      : Memory.init(s.memoryEnabledPacks),
    rps: {
      ...model.rps,
      gigaChad: s.rpsGigaChad ?? model.rps.gigaChad,
    },
    magneticBlocks: {
      ...model.magneticBlocks,
      breakSpeed: MagneticBlocks.normalizeBreakSpeed(s.magneticBlocksBreakSpeed ?? model.magneticBlocks.breakSpeed),
    },
    phonemeGarden: model.phonemeGarden,
    talkingKeyboard: s.talkingKeyboardEnabledPacks === undefined
      ? model.talkingKeyboard
      : TalkingKeyboard.init(s.talkingKeyboardEnabledPacks),
    musicBox: {
      ...musicBox,
      drumVolume: normalizeDrumVolume(s.musicBoxDrumVolume, model.musicBox.drumVolume),
      accompanimentStyle: s.musicBoxAccompanimentStyle ?? model.musicBox.accompanimentStyle,
      accompanimentVolume: normalizeAccompanimentVolume(s.musicBoxAccompanimentVolume, model.musicBox.accompanimentVolume),
      dragIndex: -1,
    },
    landingOrder: isLandingOrder(s.landingOrder, s.landingCatalogue)
      ? normalizeLandingOrder(s.landingOrder, s.landingCatalogue)
      : model.landingOrder,
    landingHiddenGames: s.landingHiddenGames ? normalizeLandingHiddenGames(s.landingHiddenGames, s.landingCatalogue) : model.landingHiddenGames,
    landingDragIndex: -1,
    landingDragSource: null,
    showResetConfirm: false,
    importExportMessage: t('settingsImportSuccess', model.language),
  }
}

type ParseImportResult =
  | { readonly _tag: 'Success'; readonly value: PersistedSettings }
  | { readonly _tag: 'Invalid' }
  | { readonly _tag: 'VersionMismatch' }

const parseImportData = (data: string): ParseImportResult => {
  try {
    const parsed: unknown = JSON.parse(data)
    if (typeof parsed !== 'object' || parsed === null || !('version' in parsed)) {
      return { _tag: 'Invalid' }
    }
    if ((parsed as { version?: unknown }).version !== SETTINGS_VERSION) {
      return { _tag: 'VersionMismatch' }
    }
    const decoded = decodeSettingsExport(parsed)
    if (Option.isSome(decoded)) {
      const settings = decoded.value.settings
      if (settings.landingCatalogue && (!validCatalogue(settings.landingCatalogue) ||
        (settings.landingHiddenGames && settings.landingHiddenGames.length !== settings.landingCatalogue.length))) return { _tag: 'Invalid' }
      if (settings.landingOrder !== undefined && !isLandingOrder(settings.landingOrder, settings.landingCatalogue)) return { _tag: 'Invalid' }
      return { _tag: 'Success', value: settings }
    }
    return { _tag: 'Invalid' }
  } catch {
    return { _tag: 'Invalid' }
  }
}

const importSettingsResult = (
  model: Model,
  data: string,
  closeOverlay: boolean,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const close: Partial<Pick<Model, 'settingsOverlay'>> = closeOverlay ? { settingsOverlay: '' } : {}
  const parsed = parseImportData(data)
  switch (parsed._tag) {
    case 'VersionMismatch':
      return [{ ...model, ...close, importExportMessage: t('settingsImportVersionMismatch', model.language), showResetConfirm: false }, []]
    case 'Invalid':
      return [{ ...model, ...close, importExportMessage: t('settingsImportInvalid', model.language), showResetConfirm: false }, []]
    case 'Success': {
      const next = applyImportData(model, parsed.value)
      return [{ ...next, ...close }, [persistSettings(next)]]
    }
  }
}

const shouldRenderSettingsPanel = (model: Model): boolean =>
  model.showSettings || model.page._tag !== 'PageCharacterLab'

const audioFeedbackScope = (model: Model): string => JSON.stringify([
  model.page._tag, model.landingRandomToken, model.language, model.muted, model.speechRate, model.speechPitch,
])

const canLaunchLandingGame = (model: Model): boolean =>
  model.page._tag === 'PageLanding' && !model.showSettings && model.landingDragSource === null

const launchLandingGame = (model: Model, index: number): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (!canLaunchLandingGame(model) || !Number.isSafeInteger(index) || !model.landingOrder.includes(index) ||
    model.landingHiddenGames[index] === true) return [model, []]
  const game = LANDING_GAMES[index]
  if (!game) return [model, []]
  const title = model.muted ? undefined : t(game.title, model.language)
  const [next, commands] = _update(model, game.msg(), title)
  // Games with an opening cue include the title in the same utterance.
  const page = next.page._tag
  const hasOpeningCue = page === 'PageShapeMatch' || page === 'PagePicnicBasket' || page === 'PageSequenceWords'
  if (title === undefined || (hasOpeningCue && commands.length > 0)) return [next, commands]
  const spoken = LandingGameNameSpoken()
  const announcement = speak(title, spoken, { rate: model.speechRate, pitch: model.speechPitch, lang: model.language })
  const scope = audioFeedbackScope({ ...next, landingRandomToken: model.landingRandomToken + 1 })
  return [next, [{
    name: 'LandingSpeakGameName',
    effect: Effect.gen(function* () {
      yield* Render.afterCommit
      const app = typeof document === 'undefined' ? null : document.querySelector('[data-audio-feedback-scope]')
      if (app && app.getAttribute('data-audio-feedback-scope') !== scope) return spoken
      return yield* announcement.effect
    }).pipe(Effect.catchCause(() => Effect.succeed(spoken))),
  }, ...commands]]
}

const _update = (
  model: Model,
  message: Message,
  introduction?: string,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(
    M.withReturnType<
      readonly [Model, ReadonlyArray<Command.Command<Message>>]
    >(),
    M.tagsExhaustive({
      ClickedLanding: () => {
        const [next, commands] = model.page._tag === 'PageMusicBox' ? updateMusicBox(model, MusicBox.Stop()) : [model, []] as const
        return [{ ...next, page: PageLanding() }, commands]
      },
      ClickedLandingGame: msg => launchLandingGame(model, msg.index),
      LandingGameNameSpoken: () => [model, []],
      ClickedRandomGame: () => {
        if (!canLaunchLandingGame(model)) return [model, []]
        const token = model.landingRandomToken + 1
        return [{ ...model, landingRandomToken: token }, [{
          name: 'LandingPickRandomGame', effect: Effect.sync(() => LandingRandomChosen({ sample: Math.random(), token })),
        }]]
      },
      LandingRandomChosen: msg => {
        if (!canLaunchLandingGame(model) || !Number.isSafeInteger(msg.token) || msg.token !== model.landingRandomToken ||
          !Number.isFinite(msg.sample) || msg.sample < 0 || msg.sample >= 1) return [model, []]
        const visible = model.landingOrder.filter(index => LANDING_GAMES[index] && model.landingHiddenGames[index] !== true)
        const index = visible[Math.floor(msg.sample * visible.length)]
        return index === undefined ? [model, []] : launchLandingGame(model, index)
      },
      ClickedDarkMode: () => [
        { ...model, darkMode: cycleDarkMode(model.darkMode) },
        [],
      ],
      SystemDarkModeChanged: () => [{ ...model }, []],
      ClickedSettings: () => [{ ...model, showSettings: !model.showSettings, isDraggingSettings: false }, []],
      SetLanguage: (msg) => [{ ...model, language: msg.value }, []],
      ToggleMute: () => [{ ...model, muted: !model.muted }, []],
      ToggleVoiceLog: () => [{ ...model, voiceLogEnabled: !model.voiceLogEnabled }, []],
      SetSpeechRate: (msg) => [{ ...model, speechRate: msg.value }, []],
      SetSpeechPitch: (msg) => [{ ...model, speechPitch: msg.value }, []],
      ClickedCounter: () => [{ ...model, page: PageCounter() }, []],
      ClickedFindIt: () => [{ ...model, page: PageFindIt() }, []],
      ClickedBubbles: () => [{ ...model, page: PageBubbles() }, []],
      ClickedBubbles3d: () => [{ ...model, page: PageBubbles3d() }, []],
      ClickedHandwriting: () => [{ ...model, page: PageHandwriting() }, []],
      ClickedChineseHandwriting: () => [{ ...model, page: PageChineseHandwriting() }, []],
      ClickedCharacterLab: () => [{ ...model, page: PageCharacterLab() }, []],
      ClickedDotShapes: () => [{ ...model, page: PageDotShapes() }, []],
      ClickedShapeMatch: () => model.page._tag === 'PageShapeMatch'
        ? [model, []] : updateShapeMatch({ ...model, page: PageShapeMatch() }, ShapeMatch.Entered(), introduction),
      ClickedColorMixing: () => model.page._tag === 'PageColorMixing' ? [model, []] : updateColorMixing({ ...model, page: PageColorMixing() }, ColorMixing.Entered()),
      ClickedSequenceWords: () => model.page._tag === 'PageSequenceWords'
        ? [model, []] : updateSequenceWords({ ...model, page: PageSequenceWords() }, SequenceWords.Entered(), introduction),
      ClickedTarot: () => model.page._tag === 'PageTarot' ? [model, []] : updateTarot({ ...model, page: PageTarot() }, Tarot.Entered()),
      ColorMixingEntered: msg => updateColorMixing(model, msg),
      ColorMixingSeeded: msg => updateColorMixing(model, msg),
      ColorMixingSetLength: msg => updateColorMixing(model, msg),
      ColorMixingPick: msg => updateColorMixing(model, msg),
      ColorMixingRoundReady: msg => updateColorMixing(model, msg),
      SequenceWordsEntered: msg => updateSequenceWords(model, msg),
      SequenceWordsSeedReady: msg => updateSequenceWords(model, msg),
      SequenceWordsSetGroup: msg => updateSequenceWords(model, msg),
      SequenceWordsSetCount: msg => updateSequenceWords(model, msg),
      SequenceWordsToggleReference: msg => updateSequenceWords(model, msg),
      SequenceWordsPick: msg => updateSequenceWords(model, msg),
      SequenceWordsConnect: msg => updateSequenceWords(model, msg),
      SequenceWordsAdvance: msg => updateSequenceWords(model, msg),
      SequenceWordsSpoken: msg => updateSequenceWords(model, msg),
      TarotEntered: msg => updateTarot(model, msg),
      TarotSeedReady: msg => updateTarot(model, msg),
      TarotDrawRequested: msg => updateTarot(model, msg),
      TarotPreviousCard: msg => updateTarot(model, msg),
      TarotCardArrived: msg => updateTarot(model, msg),
      TarotSetMode: msg => updateTarot(model, msg),
      TarotNextReading: msg => updateTarot(model, msg),
      TarotShuffleFinished: msg => updateTarot(model, msg),
      TarotFeedbackFinished: msg => updateTarot(model, msg),
      ClickedEarlyLearning: ({ room }) => !EarlyLearningRoom.literals.includes(room) || (model.page._tag === 'PageEarlyLearning' && model.page.room === room)
        ? [model, []] : [{ ...model, page: PageEarlyLearning({ room }) }, []],
      EarlyLearningPicked: msg => updateEarlyLearning(model, msg),
      EarlyLearningReady: msg => updateEarlyLearning(model, msg),
      EarlyLearningNext: msg => updateEarlyLearning(model, msg),
      EarlyLearningSwitched: msg => updateEarlyLearning(model, msg),
      EarlyLearningSoundPlayed: () => [model, []],
      ClickedPicnicBasket: () => model.page._tag === 'PagePicnicBasket'
        ? [model, []] : updatePicnicBasket({ ...model, page: PagePicnicBasket() }, PicnicBasket.Entered(), introduction),
      PicnicBasketPickFood: msg => updatePicnicBasket(model, msg),
      PicnicBasketFoodLanded: msg => updatePicnicBasket(model, msg),
      PicnicBasketOrderRefreshReady: msg => updatePicnicBasket(model, msg),
      PicnicBasketBasketArrived: msg => updatePicnicBasket(model, msg),
      PicnicBasketEntered: msg => updatePicnicBasket(model, msg),
      PicnicBasketSetLength: msg => updatePicnicBasket(model, msg),
      PicnicBasketSetRemember: msg => updatePicnicBasket(model, msg),
      PicnicBasketRepeatOrder: msg => updatePicnicBasket(model, msg),
      PicnicBasketFeedbackFinished: msg => updatePicnicBasket(model, msg),
      ShapeMatchPickHome: msg => updateShapeMatch(model, msg),
      ShapeMatchSetMode: msg => updateShapeMatch(model, msg),
      ShapeMatchMoveFinished: msg => updateShapeMatch(model, msg),
      ShapeMatchReplacementReady: msg => updateShapeMatch(model, msg),
      ShapeMatchEntered: msg => updateShapeMatch(model, msg),
      ShapeMatchFeedbackFinished: msg => updateShapeMatch(model, msg),
      DotShapesContactStarted: (msg) => updateDotShapes(model, msg),
      DotShapesContactMoved: (msg) => updateDotShapes(model, msg),
      DotShapesContactEnded: (msg) => updateDotShapes(model, msg),
      DotShapesContactCancelled: (msg) => updateDotShapes(model, msg),
      DotShapesKeyboardPressed: (msg) => updateDotShapes(model, msg),
      DotShapesSetStars: msg => updateDotShapes(model, msg),
      DotShapesChangedPicture: msg => updateDotShapes(model, msg),
      DotShapesHeardPicture: msg => updateDotShapes(model, msg),
      DotShapesUndo: (msg) => updateDotShapes(model, msg),
      DotShapesClear: (msg) => updateDotShapes(model, msg),
      DotShapesSoundPlayed: (msg) => updateDotShapes(model, msg),
      CharacterLabDroppedCharacter: msg => updateCharacterLab(model, msg),
      CharacterLabChangedSearch: msg => updateCharacterLab(model, msg),
      CharacterLabNextPalette: msg => updateCharacterLab(model, msg),
      CharacterLabPreviousPalette: msg => updateCharacterLab(model, msg),
      CharacterLabNextCombiners: msg => updateCharacterLab(model, msg),
      CharacterLabPreviousCombiners: msg => updateCharacterLab(model, msg),
      CharacterLabRequestedRandom: msg => updateCharacterLab(model, msg),
      CharacterLabRandomChosen: msg => updateCharacterLab(model, msg),
      CharacterLabCollidedPieces: msg => updateCharacterLab(model, msg),
      CharacterLabCollidedGroup: msg => updateCharacterLab(model, msg),
      CharacterLabJoinChosen: msg => updateCharacterLab(model, msg),
      CharacterLabTappedPiece: msg => updateCharacterLab(model, msg),
      CharacterLabCleared: msg => updateCharacterLab(model, msg),
      CharacterLabSoundPlayed: msg => updateCharacterLab(model, msg),
      CharacterLabCharacterSpoken: msg => updateCharacterLab(model, msg),
      ChineseHandwritingSelectedTarget: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingSelectedCategory: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingSelectedGroup: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingNextTarget: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingPreviousTarget: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingNextTargetPage: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingPreviousTargetPage: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingRandomTarget: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingRandomTargetSelected: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingRestarted: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingPenStarted: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingPenMoved: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingPenEnded: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingPenCancelled: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingKeyboardPressed: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingKeyboardLifted: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingSoundPlayed: (msg) => updateChineseHandwriting(model, msg),
      ChineseHandwritingTargetSpoken: (msg) => updateChineseHandwriting(model, msg),
      HandwritingSetMode: (msg) => updateHandwriting(model, msg),
      HandwritingSetCase: (msg) => updateHandwriting(model, msg),
      HandwritingSetStyle: (msg) => updateHandwriting(model, msg),
      HandwritingSelectedTarget: (msg) => updateHandwriting(model, msg),
      HandwritingNextTarget: (msg) => updateHandwriting(model, msg),
      HandwritingNextTargetPage: (msg) => updateHandwriting(model, msg),
      HandwritingRandomTarget: (msg) => updateHandwriting(model, msg),
      HandwritingRandomTargetSelected: (msg) => updateHandwriting(model, msg),
      HandwritingTargetSpoken: (msg) => updateHandwriting(model, msg),
      HandwritingPreviousTarget: (msg) => updateHandwriting(model, msg),
      HandwritingRestarted: (msg) => updateHandwriting(model, msg),
      HandwritingPenStarted: (msg) => updateHandwriting(model, msg),
      HandwritingPenMoved: (msg) => updateHandwriting(model, msg),
      HandwritingPenEnded: (msg) => updateHandwriting(model, msg),
      HandwritingPenCancelled: (msg) => updateHandwriting(model, msg),
      HandwritingKeyboardPressed: (msg) => updateHandwriting(model, msg),
      HandwritingKeyboardLifted: (msg) => updateHandwriting(model, msg),
      HandwritingSoundPlayed: (msg) => updateHandwriting(model, msg),
      Bubbles3dClickedPop: (msg) => updateBubbles3d(model, msg),
      Bubbles3dCreatedBubble: (msg) => updateBubbles3d(model, msg),
      Bubbles3dSelectedShape: (msg) => updateBubbles3d(model, msg),
      Bubbles3dNextShapePage: (msg) => updateBubbles3d(model, msg),
      Bubbles3dClickedClear: (msg) => updateBubbles3d(model, msg),
      Bubbles3dClearBubble: (msg) => model.page._tag === 'PageBubbles3d' ? updateBubbles3d(model, msg) : [model, []],
      Bubbles3dClearCompleted: (msg) => model.page._tag === 'PageBubbles3d' ? updateBubbles3d(model, msg) : [model, []],
      Bubbles3dRendererReady: (msg) => updateBubbles3d(model, msg),
      Bubbles3dRendererFailed: (msg) => updateBubbles3d(model, msg),
      Bubbles3dSoundPlayed: (msg) => updateBubbles3d(model, msg),
      ClickedDraw: () => [{ ...model, page: PageDraw() }, []],
      ClickedMusicBox: () => [{ ...model, page: PageMusicBox() }, []],
      ClickedMemory: () => [{ ...model, page: PageMemory() }, []],
      ClickedPhonemeGarden: () => [{ ...model, page: PagePhonemeGarden() }, []],
      ClickedAudioTest: () => [{ ...model, page: PageAudioTest() }, []],
      AudioTestFeedbackRequested: msg => model.page._tag === 'PageAudioTest'
        ? [model, AudioTest.feedbackCommands(msg.kind, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch })]
        : [model, []],
      AudioTestFeedbackFinished: () => [model, []],
      ClickedSpeakerCalculator: () => [{ ...model, page: PageSpeakerCalculator() }, []],
      ClickedWhackamole: () => [{ ...model, page: PageWhackamole() }, []],
      ClickedPattern: () => [{ ...model, page: PagePattern() }, []],
      ClickedBsl: () => [{ ...model, page: PageBsl() }, []],
      ClickedRps: () => [{ ...model, page: PageRps() }, []],
      ClickedMagneticBlocks: () => [{ ...model, page: PageMagneticBlocks() }, []],
      ClickedTalkingKeyboard: () => [{ ...model, page: PageTalkingKeyboard() }, []],
      ClickedTalkingClock: () => [{ ...model, page: PageTalkingClock() }, []],
      ClickedStorybook: () => model.page._tag === 'PageStorybook' ? [model, []] : [{ ...model, page: PageStorybook() }, []],
      StorybookOpened: msg => updateStorybook(model, msg),
      StorybookClosed: msg => updateStorybook(model, msg),
      StorybookTurned: msg => updateStorybook(model, msg),
      StorybookReadAgain: msg => updateStorybook(model, msg),
      StorybookSpeechHandled: msg => updateStorybook(model, msg),
      ClickedReadingLessons: () => model.page._tag === 'PageReadingLessons' ? [model, []] : [{
        ...model, page: PageReadingLessons(), readingLessons: ReadingLessons.enter(model.readingLessons),
      }, []],
      ReadingLessonsSelected: msg => updateReadingLessons(model, msg),
      ReadingLessonsCollectionSelected: msg => updateReadingLessons(model, msg),
      ReadingLessonsPointed: msg => updateReadingLessons(model, msg),
      ReadingLessonsRetried: msg => updateReadingLessons(model, msg),
      ReadingLessonsZoomToggled: msg => updateReadingLessons(model, msg),
      ReadingLessonsGuideToggled: msg => updateReadingLessons(model, msg),
      ReadingLessonsSettled: msg => updateReadingLessons(model, msg),
      ClickedSoundSwap: () => model.page._tag === 'PageSoundSwap' ? [model, []] : [{ ...model, page: PageSoundSwap() }, []],
      SoundSwapSelected: msg => updateSoundSwap(model, msg),
      SoundSwapSwapped: msg => updateSoundSwap(model, msg),
      SoundSwapHint: msg => updateSoundSwap(model, msg),
      SoundSwapUndo: msg => updateSoundSwap(model, msg),
      SoundSwapHeard: msg => updateSoundSwap(model, msg),
      SoundSwapListen: msg => updateSoundSwap(model, msg),
      SoundSwapAdvanced: msg => updateSoundSwap(model, msg),
      SoundSwapMap: msg => updateSoundSwap(model, msg),
      SoundSwapBrowse: msg => updateSoundSwap(model, msg),
      SoundSwapStarted: msg => updateSoundSwap(model, msg),
      ClickedSoundSnacks: () => model.page._tag === 'PageSoundSnacks' ? [model, []] : [{ ...model, page: PageSoundSnacks() }, []],
      SoundSnacksPicked: msg => updateSoundSnacks(model, msg),
      SoundSnacksFed: msg => updateSoundSnacks(model, msg),
      SoundSnacksChanged: msg => updateSoundSnacks(model, msg),
      SoundSnacksListen: msg => updateSoundSnacks(model, msg),
      SoundSnacksShuffle: msg => updateSoundSnacks(model, msg),
      SoundSnacksServed: msg => updateSoundSnacks(model, msg),
      SoundSnacksHeard: msg => updateSoundSnacks(model, msg),
      ClickedNumberBus: () => model.page._tag === 'PageNumberBus' ? [model, []] : [{ ...model, page: PageNumberBus() }, []],
      NumberBusMoved: msg => updateNumberBus(model, msg),
      NumberBusChosen: msg => updateNumberBus(model, msg),
      NumberBusHint: msg => updateNumberBus(model, msg),
      NumberBusReset: msg => updateNumberBus(model, msg),
      NumberBusCounted: msg => updateNumberBus(model, msg),
      NumberBusArrived: msg => updateNumberBus(model, msg),
      NumberBusPresented: msg => updateNumberBus(model, msg),
      ClickedGrowingNumbers: () => [{ ...model, page: PageGrowingNumbers() }, []],
      ClickedShapeWorkshop: () => {
        const playing = { ...model, page: PageShapeWorkshop() }
        return model.shapeWorkshop.seed ? [playing, []] : updateShapeWorkshop(playing, ShapeWorkshop.Shuffle())
      },
      GrowingNumbersChooseGrowth: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersFinishGrowth: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersNextPuzzle: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersPreviousPuzzle: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersSelectedSequence: msg => updateGrowingNumbers(model, msg),
      GrowingNumbersSetMode: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersRestart: msg => updateGrowingNumbers(model, msg),
      GrowingNumbersRevealNext: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersSequenceScrolled: (msg) => updateGrowingNumbers(model, msg),
      GrowingNumbersSoundPlayed: (msg) => updateGrowingNumbers(model, msg),
      ShapeWorkshopShuffle: msg => updateShapeWorkshop(model, msg),
      ShapeWorkshopShuffled: msg => updateShapeWorkshop(model, msg),
      ShapeWorkshopDroppedPiece: msg => updateShapeWorkshop(model, msg),
      ShapeWorkshopTapPiece: (msg) => updateShapeWorkshop(model, msg),
      ShapeWorkshopPieceFlightFinished: (msg) => updateShapeWorkshop(model, msg),
      ShapeWorkshopNextPuzzle: (msg) => updateShapeWorkshop(model, msg),
      ShapeWorkshopPreviousPuzzle: (msg) => updateShapeWorkshop(model, msg),
      ShapeWorkshopReplayPuzzle: (msg) => updateShapeWorkshop(model, msg),
      ShapeWorkshopSoundPlayed: (msg) => updateShapeWorkshop(model, msg),
      MagneticBlocksSpawn: (msg) => updateMagneticBlocks(model, msg),
      MagneticBlocksRemove: (msg) => updateMagneticBlocks(model, msg),
      MagneticBlocksCenterView: (msg) => updateMagneticBlocks(model, msg),
      MagneticBlocksZoomView: (msg) => updateMagneticBlocks(model, msg),
      MagneticBlocksTappedGroup: (msg) => updateMagneticBlocks(model, msg),
      MagneticBlocksCountSpoken: (msg) => updateMagneticBlocks(model, msg),
      MagneticBlocksSetBreakSpeed: (msg) => updateMagneticBlocks(model, msg),
      TalkingKeyboardPressedLetter: (msg) => updateTalkingKeyboard(model, msg),
      TalkingKeyboardAskQuestion: (msg) => updateTalkingKeyboard(model, msg),
      TalkingKeyboardSetWordPackEnabled: (msg) => updateTalkingKeyboard(model, msg),
      TalkingKeyboardSoundPlayed: (msg) => updateTalkingKeyboard(model, msg),
      TalkingClockSetTime: (msg) => updateTalkingClock(model, msg),
      TalkingClockWindToNow: (msg) => updateTalkingClock(model, msg),
      TalkingClockFinishWinding: (msg) => updateTalkingClock(model, msg),
      TalkingClockFinishWindSettling: (msg) => updateTalkingClock(model, msg),
      TalkingClockSpeakTime: (msg) => updateTalkingClock(model, msg),
      TalkingClockSetPhraseStyle: (msg) => updateTalkingClock(model, msg),
      TalkingClockCheckCurrentTime: (msg) => updateTalkingClock(model, msg),
      TalkingClockSoundPlayed: (msg) => updateTalkingClock(model, msg),
      LandingDragStarted: (msg) => model.landingDragSource !== null || !Number.isInteger(msg.index) || msg.index < 0 || msg.index >= model.landingOrder.filter(i => !model.landingHiddenGames[i]).length
        ? [model, []] : [{ ...model, landingDragIndex: msg.index, landingDragSource: 'landing' }, []],
      LandingDroppedOn: (msg) => {
        if (model.landingDragSource !== 'landing') return [model, []]
        if (!Number.isInteger(msg.index) || msg.index < 0 || model.landingDragIndex < 0 || model.landingDragIndex === msg.index) return [{ ...model, landingDragIndex: -1, landingDragSource: null }, []]
        const visible = model.landingOrder.filter(i => !model.landingHiddenGames[i])
        const movedIdx = visible[model.landingDragIndex]
        const targetIdx = visible[msg.index]
        if (movedIdx === undefined || targetIdx === undefined) return [{ ...model, landingDragIndex: -1, landingDragSource: null }, []]
        const order = [...model.landingOrder]
        const fromPos = order.indexOf(movedIdx)
        const toPos = order.indexOf(targetIdx)
        if (fromPos < 0 || toPos < 0) return [{ ...model, landingDragIndex: -1, landingDragSource: null }, []]
        order.splice(fromPos, 1)
        order.splice(toPos, 0, movedIdx)
        const next = { ...model, landingOrder: order, landingDragIndex: -1, landingDragSource: null }
        return [next, [persistSettings(next)]]
      },
      LandingDragEnded: () => model.landingDragSource === 'landing' ? [{ ...model, landingDragIndex: -1, landingDragSource: null }, []] : [model, []],
      LandingSettingsDragStarted: (msg) => !shouldRenderSettingsPanel(model) || model.landingDragSource !== null || !Number.isInteger(msg.index) || msg.index < 0 || msg.index >= model.landingOrder.length
        ? [model, []] : [{ ...model, landingDragIndex: msg.index, landingDragSource: 'settings' }, []],
      LandingSettingsDroppedOn: (msg) => {
        if (model.landingDragSource !== 'settings') return [model, []]
        if (!Number.isInteger(msg.index) || msg.index < 0 || model.landingDragIndex < 0 || model.landingDragIndex === msg.index) return [{ ...model, landingDragIndex: -1, landingDragSource: null }, []]
        if (model.landingDragIndex >= model.landingOrder.length || msg.index >= model.landingOrder.length) return [{ ...model, landingDragIndex: -1, landingDragSource: null }, []]
        const next = { ...model, landingOrder: moveArrayItem(model.landingOrder, model.landingDragIndex, msg.index), landingDragIndex: -1, landingDragSource: null }
        return [next, []]
      },
      LandingSettingsDragEnded: () => model.landingDragSource === 'settings' ? [{ ...model, landingDragIndex: -1, landingDragSource: null }, []] : [model, []],
      LandingToggleGameVisibility: (msg) => {
        if (!Number.isInteger(msg.index) || msg.index < 0 || msg.index >= LANDING_GAME_COUNT) return [model, []]
        const hidden = [...model.landingHiddenGames]
        const currentlyHidden = hidden[msg.index] === true
        const visibleCount = model.landingOrder.filter(i => !hidden[i]).length
        if (!currentlyHidden && visibleCount <= 1) return [model, []]
        hidden[msg.index] = !currentlyHidden
        return [{ ...model, landingHiddenGames: hidden, landingDragIndex: -1, landingDragSource: null }, []]
      },
      CounterPointerDown: (msg) => updateCounter(model, msg),
      CounterPressCancelled: (msg) => updateCounter(model, msg),
      CounterPressedIncrement: (msg) => updateCounter(model, msg),
      CounterPressedDecrement: (msg) => updateCounter(model, msg),
      CounterClickedReset: (msg) => updateCounter(model, msg),
      CounterSetDisplayMode: (msg) => updateCounter(model, msg),
      CounterSetTiltGravity: (msg) => updateCounter(model, msg),
      FindItClickedCell: (msg) => updateFindIt(model, msg),
      FindItClickedNext: (msg) => updateFindIt(model, msg),
      FindItSetAnyWins: (msg) => updateFindIt(model, msg),
      FindItSetVoiceMode: (msg) => updateFindIt(model, msg),
      FindItSetPairsMode: (msg) => updateFindIt(model, msg),
      FindItSetEmojiPackEnabled: (msg) => updateFindIt(model, msg),
      FindItReplayQuestion: (msg) => updateFindIt(model, msg),
      FindItClickedCollectionEmoji: (msg) => updateFindIt(model, msg),
      FindItSetDragIndex: (msg) => updateFindIt(model, msg),
      FindItDroppedOn: (msg) => updateFindIt(model, msg),
      FindItDragEnded: (msg) => updateFindIt(model, msg),
      FindItGridDragStarted: (msg) => updateFindIt(model, msg),
      FindItGridDroppedOn: (msg) => updateFindIt(model, msg),
      FindItGridDragEnded: (msg) => updateFindIt(model, msg),
      FindItClickedReset: (msg) => updateFindIt(model, msg),
      FindItDismissTooltip: (msg) => updateFindIt(model, msg),
      BubblesClickedPop: (msg) => updateBubbles(model, msg),
      BubblesClickedReset: (msg) => updateBubbles(model, msg),
      BubblesClearBubble: (msg) => updateBubbles(model, msg),
      BubblesClearCompleted: (msg) => updateBubbles(model, msg),
      CounterSoundPlayed: (msg) => updateCounter(model, msg),
      FindItSoundPlayed: (msg) => updateFindIt(model, msg),
      BubblesSoundPlayed: (msg) => updateBubbles(model, msg),
      BubblesClickedColor: (msg) => updateBubbles(model, msg),
      BubblesSetRainbowMode: (msg) => updateBubbles(model, msg),
      BubblesSetSayColor: (msg) => updateBubbles(model, msg),
      BubblesSetShapeMode: (msg) => updateBubbles(model, msg),
      BubblesSetSelectedShape: (msg) => updateBubbles(model, msg),
      BubblesNextShapePage: (msg) => updateBubbles(model, msg),
      DrawBoardRecognized: (msg) => updateDraw(model, msg),
      DrawSubmitBoard: (msg) => updateDraw(model, msg),
      DrawNextRound: (msg) => updateDraw(model, msg),
      DrawSkipTarget: (msg) => updateDraw(model, msg),
      DrawShuffleTarget: (msg) => updateDraw(model, msg),
      DrawClearBoard: (msg) => updateDraw(model, msg),
      DrawSetTopN: (msg) => updateDraw(model, msg),
      DrawSetRecognitionMode: (msg) => updateDraw(model, msg),
      DrawSetTargetOrderMode: (msg) => updateDraw(model, msg),
      DrawSetFreeMode: (msg) => updateDraw(model, msg),
      DrawSetIncludeSingle: (msg) => updateDraw(model, msg),
      DrawSetIncludePairs: (msg) => updateDraw(model, msg),
      DrawSetIncludeNumbers: (msg) => updateDraw(model, msg),
      DrawSetIncludeLetters: (msg) => updateDraw(model, msg),
      DrawSetInkColor: (msg) => updateDraw(model, msg),
      DrawSetBrushSize: (msg) => updateDraw(model, msg),
      DrawRecognitionFailed: (msg) => updateDraw(model, msg),
      MemoryClickedCard: (msg) => updateMemory(model, msg),
      MemoryClickedReset: (msg) => updateMemory(model, msg),
      MemorySetEmojiPackEnabled: (msg) => updateMemory(model, msg),
      MemoryBeginClosing: (msg) => updateMemory(model, msg),
      MemoryPreviewFinished: (msg) => updateMemory(model, msg),
      PhonemeGardenPicked: msg => updatePhonemeGarden(model, msg),
      PhonemeGardenListen: msg => updatePhonemeGarden(model, msg),
      PhonemeGardenExample: msg => updatePhonemeGarden(model, msg),
      PhonemeGardenMode: msg => updatePhonemeGarden(model, msg),
      PhonemeGardenPage: msg => updatePhonemeGarden(model, msg),
      PhonemeGardenNext: msg => updatePhonemeGarden(model, msg),
      PhonemeGardenSoundPlayed: msg => updatePhonemeGarden(model, msg),
      ClickedClear: (msg) => updateSpeakerCalculator(model, msg),
      ClickedClearEntry: (msg) => updateSpeakerCalculator(model, msg),
      ClickedDelete: (msg) => updateSpeakerCalculator(model, msg),
      ClickedDigit: (msg) => updateSpeakerCalculator(model, msg),
      ClickedOperator: (msg) => updateSpeakerCalculator(model, msg),
      ClickedDecimal: (msg) => updateSpeakerCalculator(model, msg),
      ClickedEquals: (msg) => updateSpeakerCalculator(model, msg),
      ClickedNegate: (msg) => updateSpeakerCalculator(model, msg),
      ClickedPercent: (msg) => updateSpeakerCalculator(model, msg),
      ClickedRandom: (msg) => updateSpeakerCalculator(model, msg),
      SpeakerCalculatorRolled: (msg) => updateSpeakerCalculator(model, msg),
      ClickedSay: (msg) => updateSpeakerCalculator(model, msg),
      ClickedTheme: (msg) => updateSpeakerCalculator(model, msg),
      SpeakCompleted: (msg) => updateSpeakerCalculator(model, msg),
      WhackClickedHole: (msg) => updateWhackamole(model, msg),
      WhackTick: (msg) => updateWhackamole(model, msg),
      WhackStartGame: (msg) => updateWhackamole(model, msg),
      WhackSoundPlayed: (msg) => updateWhackamole(model, msg),
      PatClickedTile: (msg) => updatePattern(model, msg),
      PatStartGame: (msg) => updatePattern(model, msg),
      PatSoundPlayed: (msg) => updatePattern(model, msg),
      PatShowTile: (msg) => updatePattern(model, msg),
      PatStartPlaying: (msg) => updatePattern(model, msg),
      RpsPicked: (msg) => updateRps(model, msg),
      RpsStartGame: (msg) => updateRps(model, msg),
      RpsSoundPlayed: (msg) => updateRps(model, msg),
      RpsSetGigaChad: (msg) => updateRps(model, msg),
      BslClickedLetter: (msg) => updateBsl(model, msg),
      BslClickedReset: (msg) => updateBsl(model, msg),
      BslNextRound: (msg) => updateBsl(model, msg),
      BslSoundPlayed: (msg) => updateBsl(model, msg),
      MusicBoxPlay: (msg) => updateMusicBox(model, msg),
      MusicBoxStop: (msg) => updateMusicBox(model, msg),
      MusicBoxSetCollection: (msg) => updateMusicBox(model, msg),
      MusicBoxSetSong: (msg) => updateMusicBox(model, msg),
      MusicBoxSetInstrument: (msg) => updateMusicBox(model, msg),
      MusicBoxSongEnded: (msg) => updateMusicBox(model, msg),
      MusicBoxPreviousSong: (msg) => updateMusicBox(model, msg),
      MusicBoxSkipSong: (msg) => updateMusicBox(model, msg),
      MusicBoxNoteOn: (msg) => updateMusicBox(model, msg),
      MusicBoxNoteOff: (msg) => updateMusicBox(model, msg),
      MusicBoxAddKey: (msg) => updateMusicBox(model, msg),
      MusicBoxRemoveKey: (msg) => updateMusicBox(model, msg),
      MusicBoxOctaveUp: (msg) => updateMusicBox(model, msg),
      MusicBoxOctaveDown: (msg) => updateMusicBox(model, msg),
      MusicBoxShiftBottom: (msg) => updateMusicBox(model, msg),
      MusicBoxShiftTop: (msg) => updateMusicBox(model, msg),
      MusicBoxTempoUp: (msg) => updateMusicBox(model, msg),
      MusicBoxTempoDown: (msg) => updateMusicBox(model, msg),
      MusicBoxToggleBottomKeyboard: (msg) => updateMusicBox(model, msg),
      MusicBoxSetBottomPanelMode: (msg) => updateMusicBox(model, msg),
      MusicBoxToggleLyrics: (msg) => updateMusicBox(model, msg),
      MusicBoxTogglePause: (msg) => updateMusicBox(model, msg),
      MusicBoxTransposeUp: (msg) => updateMusicBox(model, msg),
      MusicBoxTransposeDown: (msg) => updateMusicBox(model, msg),
      MusicBoxCycleRepeatMode: (msg) => updateMusicBox(model, msg),
      MusicBoxSetDrumVolume: (msg) => updateMusicBox(model, msg),
      MusicBoxSetAccompanimentStyle: (msg) => updateMusicBox(model, msg),
      MusicBoxSetAccompanimentVolume: (msg) => updateMusicBox(model, msg),
      MusicBoxDrumPadHit: (msg) => updateMusicBox(model, msg),
      MusicBoxToggleSongVisibility: (msg) => updateMusicBox(model, msg),
      MusicBoxSongDragStarted: (msg) => updateMusicBox(model, msg),
      MusicBoxSongDroppedOn: (msg) => updateMusicBox(model, msg),
      MusicBoxSongDragEnded: (msg) => updateMusicBox(model, msg),
      SettingsDragStarted: (msg) => !shouldRenderSettingsPanel(model) || model.isDraggingSettings || !Number.isFinite(msg.screenX) ? [model, []] : [
        { ...model, isDraggingSettings: true, settingsDragStartMouseX: msg.screenX },
        [],
      ],
      SettingsDragMoved: (msg) => {
        if (!model.isDraggingSettings || !Number.isFinite(msg.screenX)) return [model, []]
        const delta = model.settingsDragStartMouseX - msg.screenX
        const newWidth = Math.max(60, Math.min(400, model.settingsPanelWidth + delta))
        return [{ ...model, settingsPanelWidth: newWidth, settingsDragStartMouseX: msg.screenX }, []]
      },
      SettingsDragEnded: () => {
        if (!model.isDraggingSettings) return [model, []]
        let next = { ...model, isDraggingSettings: false }
        if (model.settingsPanelWidth < 90) {
          next = { ...next, showSettings: false, settingsPanelWidth: 150 }
        }
        return [next, []]
      },
      SettingsPersisted: () => [model, []],
      ResetSettings: () => [{ ...model, showResetConfirm: true }, []],
      CancelResetSettings: () => [{ ...model, showResetConfirm: false }, []],
      ConfirmResetSettings: () => {
        const fresh = initialModel({})[0]
        return [
          { ...fresh, showSettings: model.showSettings, settingsPanelWidth: model.settingsPanelWidth, showResetConfirm: false, importExportMessage: t('settingsResetConfirm', model.language) },
          [removeSettings()],
        ]
      },
      ExportSettings: () => {
        const data = {
          version: SETTINGS_VERSION,
          exportedAt: new Date().toISOString(),
          settings: buildSettingsData(model),
        }
        return [{ ...model, settingsOverlay: 'export', exportData: JSON.stringify(data, null, 2), showResetConfirm: false, importExportMessage: '' }, []]
      },
      CopyExportData: () => [model, [copyExportCmd(model.exportData)]],
      ImportSettings: () => [{ ...model, settingsOverlay: 'import', exportData: '', showResetConfirm: false, importExportMessage: '' }, []],
      SetExportData: (msg) => [{ ...model, exportData: msg.value }, []],
      ImportedSettings: (msg) => importSettingsResult(model, msg.data, false),
      ApplyImport: () => importSettingsResult(model, model.exportData, true),
      SettingsImportFailed: () => [{ ...model, importExportMessage: t('settingsImportFailed', model.language) }, []],
      DismissMessage: () => [{ ...model, settingsOverlay: '', importExportMessage: '', exportData: '' }, []],
    }),
  )

export const PERSISTED_SETTINGS_MESSAGE_TAGS = [
  'ClickedDarkMode', 'SetLanguage', 'ToggleMute', 'ToggleVoiceLog', 'SetSpeechRate', 'SetSpeechPitch',
  'CounterSetDisplayMode',
  'FindItSetAnyWins', 'FindItSetVoiceMode', 'FindItSetPairsMode', 'FindItSetEmojiPackEnabled',
  'BubblesSetSayColor', 'BubblesSetShapeMode',
  'DrawSetTopN', 'DrawSetRecognitionMode', 'DrawSetTargetOrderMode', 'DrawSetFreeMode', 'DrawSetIncludeSingle', 'DrawSetIncludePairs', 'DrawSetIncludeNumbers', 'DrawSetIncludeLetters',
  'MemorySetEmojiPackEnabled', 'RpsSetGigaChad',
  'MagneticBlocksSetBreakSpeed',
  'TalkingKeyboardSetWordPackEnabled',
  'MusicBoxSetDrumVolume', 'MusicBoxSetAccompanimentStyle', 'MusicBoxSetAccompanimentVolume', 'MusicBoxToggleSongVisibility', 'MusicBoxSongDroppedOn',
  'LandingSettingsDroppedOn', 'LandingToggleGameVisibility',
] as const satisfies ReadonlyArray<Message['_tag']>

type PersistedSettingsMessageTag = typeof PERSISTED_SETTINGS_MESSAGE_TAGS[number]
type PersistedSettingsMessage = Extract<Message, { readonly _tag: PersistedSettingsMessageTag }>

const persistedSettingsMessageTags = new Set<Message['_tag']>(PERSISTED_SETTINGS_MESSAGE_TAGS)

export const shouldPersistSettings = (message: Message): boolean =>
  persistedSettingsMessageTags.has(message._tag)

export const update = (
  model: Model,
  message: Message,
): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  const [updated, commands] = _update(model, message)
  if (updated === model && (message._tag.startsWith('CharacterLab') || message._tag.startsWith('MagneticBlocks') ||
    message._tag === 'ClickedLandingGame' || message._tag === 'LandingGameNameSpoken')) return [model, commands]
  const interrupted = model.page._tag !== updated.page._tag || (model.showSettings && !updated.showSettings)
  const next = interrupted
    ? { ...updated, landingDragIndex: -1, landingDragSource: null, musicBox: { ...updated.musicBox, dragIndex: -1 } }
    : updated
  const pausedClear = model.page._tag === 'PageBubbles3d' && next.page._tag !== 'PageBubbles3d' && next.bubbles3d.clearing
    ? { ...next, bubbles3d: { ...next.bubbles3d, clearToken: next.bubbles3d.clearToken + 1 } }
    : next
  const interruptedWriting = model.page._tag === 'PageHandwriting' && pausedClear.page._tag !== 'PageHandwriting'
    ? { ...pausedClear, handwriting: Handwriting.interrupt(pausedClear.handwriting) }
    : pausedClear
  const interruptedChineseWriting = model.page._tag === 'PageChineseHandwriting' && interruptedWriting.page._tag !== 'PageChineseHandwriting'
    ? { ...interruptedWriting, chineseHandwriting: ChineseHandwriting.interrupt(interruptedWriting.chineseHandwriting) }
    : interruptedWriting
  const interruptedDots = model.page._tag === 'PageDotShapes' && (interruptedChineseWriting.page._tag !== 'PageDotShapes' ||
    !model.showSettings && interruptedChineseWriting.showSettings)
    ? { ...interruptedChineseWriting, dotShapes: DotShapes.interrupt(interruptedChineseWriting.dotShapes) }
    : interruptedChineseWriting
  const matchingContextChanged = model.muted !== interruptedDots.muted || model.language !== interruptedDots.language ||
    model.speechRate !== interruptedDots.speechRate || model.speechPitch !== interruptedDots.speechPitch
  const interruptedMatching = model.page._tag === 'PageShapeMatch' && (interruptedDots.page._tag !== 'PageShapeMatch' || matchingContextChanged)
    ? { ...interruptedDots, shapeMatch: ShapeMatch.interrupt(interruptedDots.shapeMatch) }
    : interruptedDots
  const interruptedPicnic = model.page._tag === 'PagePicnicBasket' && (interruptedMatching.page._tag !== 'PagePicnicBasket' || matchingContextChanged)
    ? { ...interruptedMatching, picnicBasket: PicnicBasket.interrupt(interruptedMatching.picnicBasket) }
    : interruptedMatching
  const leftStorybook = model.page._tag === 'PageStorybook' && interruptedPicnic.page._tag !== 'PageStorybook'
  // The full English editions have different plots and page counts from the short translations.
  const editionChanged = (model.language === 'en') !== (interruptedPicnic.language === 'en')
  const storybookInterrupted = (editionChanged && model.storybook.book !== null) || model.page._tag === 'PageStorybook' && (
    leftStorybook || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings)
  )
  const activeGamesInterrupted = {
    ...interruptedPicnic,
    speakerCalculator: model.page._tag === 'PageSpeakerCalculator' &&
      (interruptedPicnic.page._tag !== 'PageSpeakerCalculator' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? SpeakerCalculator.interrupt(interruptedPicnic.speakerCalculator) : interruptedPicnic.speakerCalculator,
    phonemeGarden: model.page._tag === 'PagePhonemeGarden' &&
      (interruptedPicnic.page._tag !== 'PagePhonemeGarden' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? PhonemeGarden.interrupt(interruptedPicnic.phonemeGarden) : interruptedPicnic.phonemeGarden,
    soundSwap: model.page._tag === 'PageSoundSwap' &&
      (interruptedPicnic.page._tag !== 'PageSoundSwap' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? SoundSwap.interrupt(interruptedPicnic.soundSwap) : interruptedPicnic.soundSwap,
    shapeWorkshop: model.page._tag === 'PageShapeWorkshop' &&
      (interruptedPicnic.page._tag !== 'PageShapeWorkshop' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? ShapeWorkshop.interrupt(interruptedPicnic.shapeWorkshop) : interruptedPicnic.shapeWorkshop,
    growingNumbers: model.page._tag === 'PageGrowingNumbers' &&
      (interruptedPicnic.page._tag !== 'PageGrowingNumbers' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? GrowingNumbers.interrupt(interruptedPicnic.growingNumbers) : interruptedPicnic.growingNumbers,
    soundSnacks: model.page._tag === 'PageSoundSnacks' &&
      (interruptedPicnic.page._tag !== 'PageSoundSnacks' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? SoundSnacks.interrupt(interruptedPicnic.soundSnacks) : interruptedPicnic.soundSnacks,
    numberBus: model.page._tag === 'PageNumberBus' &&
      (interruptedPicnic.page._tag !== 'PageNumberBus' || matchingContextChanged || (!model.showSettings && interruptedPicnic.showSettings))
      ? NumberBus.interrupt(interruptedPicnic.numberBus) : interruptedPicnic.numberBus,
    storybook: storybookInterrupted ? {
      ...interruptedPicnic.storybook,
      page: editionChanged ? 0 : interruptedPicnic.storybook.page,
      shelfBook: leftStorybook ? null : interruptedPicnic.storybook.shelfBook,
      revision: model.storybook.revision + 1,
    } : interruptedPicnic.storybook,
    earlyLearning: model.page._tag === 'PageEarlyLearning' &&
      (interruptedPicnic.page._tag !== 'PageEarlyLearning' || interruptedPicnic.page.room !== model.page.room ||
        (!model.showSettings && interruptedPicnic.showSettings))
      ? EarlyLearning.interrupt(interruptedPicnic.earlyLearning, model.page.room) : interruptedPicnic.earlyLearning,
    characterLab: model.page._tag === 'PageCharacterLab' && interruptedPicnic.page._tag !== 'PageCharacterLab' ? CharacterLab.interrupt(interruptedPicnic.characterLab) : interruptedPicnic.characterLab,
    colorMixing: model.page._tag === 'PageColorMixing' && (interruptedPicnic.page._tag !== 'PageColorMixing' || matchingContextChanged) ? ColorMixing.interrupt(interruptedPicnic.colorMixing) : interruptedPicnic.colorMixing,
    sequenceWords: model.page._tag === 'PageSequenceWords' && (interruptedPicnic.page._tag !== 'PageSequenceWords' || matchingContextChanged) ? SequenceWords.interrupt(interruptedPicnic.sequenceWords) : interruptedPicnic.sequenceWords,
    tarot: model.page._tag === 'PageTarot' && (interruptedPicnic.page._tag !== 'PageTarot' || matchingContextChanged) ? Tarot.interrupt(interruptedPicnic.tarot) : interruptedPicnic.tarot,
  }
  const result = [
    model.page._tag === 'PageCounter' && activeGamesInterrupted.page._tag !== 'PageCounter'
      ? { ...activeGamesInterrupted, counter: { ...activeGamesInterrupted.counter, presses: [], holding: false, pressedButton: null, pointerDownTime: 0 } }
      : activeGamesInterrupted,
    commands,
  ] as const
  // A changed speech context invalidates old effects. Restart pending entropy
  // requests as well, so an interrupted first round cannot stay loading forever.
  let ready: readonly [Model, ReadonlyArray<Command.Command<Message>>] = result
  if (matchingContextChanged && model.page._tag === ready[0].page._tag) {
    const resumed = ready[0].page._tag === 'PageColorMixing'
      ? updateColorMixing(ready[0], ColorMixing.Entered())
      : ready[0].page._tag === 'PageSequenceWords'
        ? updateSequenceWords(ready[0], SequenceWords.Entered())
        : ready[0].page._tag === 'PageTarot'
          ? updateTarot(ready[0], Tarot.Entered()) : [ready[0], []] as const
    ready = [resumed[0], [...ready[1], ...resumed[1]]]
  }
  if (model.page._tag !== ready[0].page._tag || message._tag === 'ConfirmResetSettings' || message._tag === 'ClickedSettings') {
    ready = [{ ...ready[0], landingRandomToken: model.landingRandomToken + 1 }, ready[1]]
  }
  if (shouldPersistSettings(message)) {
    return [ready[0], [...ready[1], persistSettings(ready[0])]]
  }
  return ready
}

// VIEW

const pageTitle = (model: Model): string =>
  M.value(model.page).pipe(
    M.withReturnType<string>(),
    M.tagsExhaustive({
      PageLanding: () => t('pageTitleLanding', model.language),
      PageEarlyLearning: ({ room }) => tf('pageTitleEarlyLearning', model.language,
        t(earlyLearningRooms[room].title, model.language), t('appName', model.language)),
      PageStorybook: () => t('pageTitleStorybook', model.language),
      PageReadingLessons: () => t('pageTitleReadingLessons', model.language),
      PageSoundSwap: () => t('pageTitleSoundSwap', model.language),
      PageSoundSnacks: () => t('pageTitleSoundSnacks', model.language),
      PageNumberBus: () => t('pageTitleNumberBus', model.language),
      PageCounter: () => t('pageTitleCounter', model.language),
      PageFindIt: () => t('pageTitleFindIt', model.language),
      PageBubbles: () => t('pageTitleBubbles', model.language),
      PageBubbles3d: () => t('pageTitleBubbles3d', model.language),
      PageHandwriting: () => t('pageTitleHandwriting', model.language),
      PageChineseHandwriting: () => t('pageTitleChineseHandwriting', model.language),
      PageCharacterLab: () => t('pageTitleCharacterLab', model.language),
      PageDotShapes: () => t('pageTitleDotShapes', model.language),
      PageShapeMatch: () => t('pageTitleShapeMatch', model.language),
      PagePicnicBasket: () => t('pageTitlePicnicBasket', model.language),
      PageColorMixing: () => t('pageTitleColorMixing', model.language),
      PageSequenceWords: () => t('pageTitleSequenceWords', model.language),
      PageTarot: () => t('pageTitleTarot', model.language),
      PageDraw: () => t('pageTitleDraw', model.language),
      PageMusicBox: () => t('pageTitleMusicBox', model.language),
      PageMemory: () => t('pageTitleMemoryCards', model.language),
      PagePhonemeGarden: () => t('pageTitlePhonemeGarden', model.language),
      PageAudioTest: () => t('pageTitleAudioTest', model.language),
      PageSpeakerCalculator: () => t('calculatorTitle', model.language),
      PageWhackamole: () => t('pageTitleWhackamole', model.language),
      PagePattern: () => t('pageTitlePattern', model.language),
      PageBsl: () => t('pageTitleBsl', model.language),
      PageRps: () => t('pageTitleRps', model.language),
      PageMagneticBlocks: () => t('pageTitleMagneticBlocks', model.language),
      PageTalkingKeyboard: () => t('pageTitleTalkingKeyboard', model.language),
      PageTalkingClock: () => t('pageTitleTalkingClock', model.language),
      PageGrowingNumbers: () => t('pageTitleGrowingNumbers', model.language),
      PageShapeWorkshop: () => t('pageTitleShapeWorkshop', model.language),
    }),
  )

const counterTiltPermissionStream = (element: Element): Stream.Stream<never> =>
  Stream.callback<never>(() => Effect.gen(function* () {
    yield* Effect.acquireRelease(
      Effect.sync(() => {
        const requestPermission = (): void => {
          if (element.getAttribute('data-tilt-enabled') === 'false') void Counter.requestCounterOrientationPermission()
        }
        element.addEventListener('click', requestPermission)
        return () => element.removeEventListener('click', requestPermission)
      }),
      cleanup => Effect.sync(cleanup),
    )
    return yield* Effect.never
  }))

export const appRuntimeStream = (element: Element): Stream.Stream<Message> => Stream.mergeAll([
  Stream.fromEventListener(window.matchMedia('(prefers-color-scheme: dark)'), 'change').pipe(
    Stream.map(() => SystemDarkModeChanged()),
  ),
  multitouchClickStream(element),
  mountAudioFeedbackScope(element),
  mountOfflineAssets(element),
], { concurrency: 'unbounded' })

const characterLabTouchNodes = new WeakMap<NonNullable<Html>, NonNullable<Html>>()

export const view = (model: Model): Document => {
  const h = html<Message>()
  const settingsOnClick = (message: PersistedSettingsMessage) => h.OnClick(message)
  const settingsOnDrop = (message: PersistedSettingsMessage) => h.OnDrop(message)
  const settingsOnInput = (toMessage: (value: string) => PersistedSettingsMessage) => h.OnInput(toMessage)

  const visibleSongCount = model.page._tag === 'PageMusicBox'
    ? model.musicBox.songOrder.filter(i => !model.musicBox.hiddenSongs[i]).length : 0
  const isLanding = model.page._tag === 'PageLanding'
  const playIcons = model.page._tag === 'PageNumberBus' || model.page._tag === 'PageSoundSnacks' || model.page._tag === 'PageSpeakerCalculator'
  const isDark = model.darkMode === 'dark' || (model.darkMode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)
  const darkLabel = model.darkMode === 'auto' ? '🌗' : model.darkMode === 'light' ? '☀️' : '🌙'

  return {
    title: pageTitle(model),
    body: withMultitouchClicks(h.div(
      [h.Class(`app${isDark ? ' dark' : ''}${model.page._tag === 'PageBubbles3d' ? ' app--bubbles3d' : ''} lang-${model.language}`),
        h.Attribute('data-audio-feedback-scope', audioFeedbackScope(model)), h.Attribute('data-audio-feedback-muted', String(model.muted)),
        ...(import.meta.env.MODE === 'voice-model' ? [h.Attribute('data-model-speech-language', model.language)] : []), h.OnMount({
        name: 'appRuntime',
        f: appRuntimeStream,
      })],
      [
          !isLanding
            ? h.div(
              [h.Class('nav-bar' + (model.page._tag === 'PageStorybook' ? ' storybook-nav'
                : model.page._tag === 'PageReadingLessons' ? ' reading-lessons-nav' : playIcons ? ' toy-nav' : ''))],
              [
                h.button(
                  [h.OnClick(ClickedLanding()), h.Class('back-btn'), ...(playIcons ? [h.AriaLabel(t('backToGames', model.language))] : [])],
                  [playIcons ? toyIcon(h, 'home') : t('backToGames', model.language)],
                ),
                h.div([h.Class('nav-right')], [
                  h.button(
                    [h.OnClick(ClickedSettings()), h.Class('back-btn'), ...(playIcons ? [h.AriaLabel(t('settings', model.language))] : [])],
                    ['⚙'],
                  ),
                  h.button(
                    [h.OnClick(ClickedDarkMode()), h.Class('back-btn'), ...(playIcons ? [h.AriaLabel(t('display', model.language))] : [])],
                    [darkLabel],
                  ),
                ]),
              ],
            )
            : h.div(
              [h.Class('nav-bar nav-bar--landing')],
              [
                h.div([h.Class('nav-right')], [
                  h.button(
                    [h.OnClick(ClickedSettings()), h.Class('back-btn')],
                    ['⚙'],
                  ),
                  h.button(
                    [h.OnClick(ClickedDarkMode()), h.Class('back-btn')],
                    [darkLabel],
                  ),
                ]),
              ],
            ),
        shouldRenderSettingsPanel(model) ? h.div([h.Key('settings-panel'), h.Class('settings-panel'), h.Style({ display: model.showSettings ? '' : 'none', width: `${model.settingsPanelWidth}px` })], [
          h.div([
            h.Class('settings-drag-handle'),
            h.OnMount({ name: 'settingsResize', f: settingsResizeStream }),
          ], ['⠿']),
          h.div([h.Class('settings-header')], [
            h.h2([], [t('settings', model.language)]),
            h.button(
              [h.OnClick(ClickedSettings()), h.Class('settings-close')],
              ['✕'],
            ),
          ]),
          h.div([h.Class('setting-section')], [
            h.h3([], [t('language', model.language)]),
            h.div([h.Class('lang-buttons')], [
              ...[
                ['en', t('langEn', model.language)] as const,
                ['zh', t('langZh', model.language)] as const,
                ['fr', t('langFr', model.language)] as const,
                ['de', t('langDe', model.language)] as const,
                ['fa', t('langFa', model.language)] as const,
                ['ms', t('langMs', model.language)] as const,
                ['zh-HK', t('langZhHK', model.language)] as const,
                ['ja', t('langJa', model.language)] as const,
              ].map(([val, label]) =>
                h.button(
                  [
                    h.Class(val === model.language ? 'btn btn-primary' : 'btn btn-secondary'),
                    settingsOnClick(SetLanguage({ value: val })),
                  ],
                  [label],
                ),
              ),
            ]),
          ]),
          h.div([h.Class('setting-section')], [
            h.div([h.Class('setting-section-row')], [
              h.h3([], [t('sound', model.language)]),
              h.button(
                [
                  h.Class('mute-toggle'),
                  settingsOnClick(ToggleMute()),
                ],
                [model.muted ? ICON_MUTED : ICON_UNMUTED],
              ),
            ]),
            h.div([h.Class('setting-row')], [
              h.label([], [t('speechRate', model.language)]),
              h.div([h.Class('slider-row')], [
                h.input([
                  h.Type('range'),
                  h.Min('0.2'),
                  h.Max('3'),
                  h.Step('0.1'),
                  h.Value(model.speechRate.toString()),
                  settingsOnInput((v) => SetSpeechRate({ value: parseFloat(v) })),
                ]),
                h.span([], [model.speechRate.toFixed(1)]),
              ]),
            ]),
            h.div([h.Class('setting-row')], [
              h.label([], [t('speechPitch', model.language)]),
              h.div([h.Class('slider-row')], [
                h.input([
                  h.Type('range'),
                  h.Min('0.2'),
                  h.Max('4'),
                  h.Step('0.1'),
                  h.Value(model.speechPitch.toString()),
                  settingsOnInput((v) => SetSpeechPitch({ value: parseFloat(v) })),
                ]),
                h.span([], [model.speechPitch.toFixed(1)]),
              ]),
            ]),
            import.meta.env.MODE === 'voice-model' ? h.div([h.Class('lang-buttons')], [
              h.button([
                h.Type('button'),
                h.Class(model.voiceLogEnabled ? 'btn btn-primary' : 'btn btn-secondary'),
                h.Attribute('aria-label', t('voiceLog', model.language)),
                h.Attribute('aria-pressed', String(model.voiceLogEnabled)),
                settingsOnClick(ToggleVoiceLog()),
              ], [
                h.span([h.Attribute('aria-hidden', 'true')], [model.voiceLogEnabled ? '✓ ' : '○ ']),
                t('voiceLog', model.language),
              ]),
            ]) : null,
          ]),
          model.page._tag === 'PageCounter'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('counterTitle', model.language)]),
              h.div([h.Class('setting-row')], [
                h.label([], [t('display', model.language)]),
                h.div([h.Class('lang-buttons')], [
                  ...([
                    ['number', '123'] as const,
                    ['word', 'Word'] as const,
                    ['both', 'Both'] as const,
                  ] as const).map(([val, label]) =>
                    h.button(
                      [
                        h.Class(val === model.counter.displayMode ? 'btn btn-primary' : 'btn btn-secondary'),
                        settingsOnClick(Counter.SetDisplayMode({ value: val })),
                      ],
                      [label],
                    ),
                  ),
                ]),
              ]),
              h.div([h.Class('lang-buttons')], [
                h.button(
                  [
                    h.Class(model.counter.tiltGravity ? 'btn btn-primary' : 'btn btn-secondary'),
                    h.Attribute('data-tilt-enabled', String(model.counter.tiltGravity)),
                    h.OnClick(Counter.SetTiltGravity({ value: !model.counter.tiltGravity })),
                    h.OnMount({ name: 'counterTiltPermission', f: counterTiltPermissionStream }),
                  ],
                  [t('counterTiltGravity', model.language)],
                ),
              ]),
            ])
            : null,
          model.page._tag === 'PageFindIt'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('findItTitle', model.language)]),
              h.div([h.Class('lang-buttons')], [
                ...[
                  [false, t('findMode', model.language)] as const,
                  [true, t('anyMode', model.language)] as const,
                ].map(([val, label]) =>
                  h.button(
                    [
                      h.Class(val === model.findIt.anyWins ? 'btn btn-primary' : 'btn btn-secondary'),
                      settingsOnClick(FindIt.SetAnyWins({ value: val })),
                    ],
                    [label],
                  ),
                ),
              ]),
              h.div([h.Class('lang-buttons'), h.Style({ marginTop: '0.5rem' })], [
                h.button(
                  [h.Class(!model.findIt.voiceMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(FindIt.SetVoiceMode({ value: false }))],
                  [ICON_TEXT_MODE],
                ),
                h.button(
                  [h.Class(model.findIt.voiceMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(FindIt.SetVoiceMode({ value: true }))],
                  [`${ICON_VOICE_MODE} ${t('voiceMode', model.language)}`],
                ),
              ]),
              h.div([h.Class('lang-buttons'), h.Style({ marginTop: '0.5rem' })], [
                h.button(
                  [h.Class(!model.findIt.pairsMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(FindIt.SetPairsMode({ value: false }))],
                  [t('singleMode', model.language)],
                ),
                h.button(
                  [h.Class(model.findIt.pairsMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(FindIt.SetPairsMode({ value: true }))],
                  [t('pairsMode', model.language)],
                ),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([], [t('findItEmojiPacks', model.language)]),
                h.div([h.Class('emoji-pack-buttons')], [
                  ...FindIt.EMOJI_PACKS.map((pack) => {
                    const enabled = model.findIt.enabledPacks.includes(pack.key)
                    const isLastEnabled = enabled && model.findIt.enabledPacks.length === 1
                    return h.button(
                      [
                        h.Class(enabled ? 'btn btn-primary emoji-pack-btn' : 'btn btn-secondary emoji-pack-btn'),
                        h.Disabled(isLastEnabled),
                        settingsOnClick(FindIt.SetEmojiPackEnabled({ key: pack.key, value: !enabled })),
                      ],
                      [
                        h.span([h.Class('emoji-pack-sample')], [pack.sample]),
                        h.span([], [t(pack.labelKey, model.language)]),
                      ],
                    )
                  }),
                ]),
              ]),
            ])
            : null,
          model.page._tag === 'PageBubbles'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('bubblesTitle', model.language)]),
              h.div([h.Class('lang-buttons')], [
                h.button(
                  [h.Class(model.bubbles.sayColor ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Bubbles.SetSayColor({ value: !model.bubbles.sayColor }))],
                  [t('sayColor', model.language)],
                ),
              ]),
              h.div([h.Class('lang-buttons')], [
                h.button(
                  [h.Class(model.bubbles.shapeMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Bubbles.SetShapeMode({ value: !model.bubbles.shapeMode }))],
                  [t('shapeMode', model.language)],
                ),
              ]),
            ])
            : null,
          model.page._tag === 'PageTalkingKeyboard'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('talkingKeyboardTitle', model.language)]),
              h.div([h.Class('setting-row')], [
                h.label([], [t('talkingKeyboardWordPacks', model.language)]),
                h.div([h.Class('emoji-pack-buttons')], [
                  ...TalkingKeyboard.WORD_PACKS.map((pack) => {
                    const enabled = model.talkingKeyboard.enabledPacks.includes(pack.key)
                    const isLastEnabled = enabled && model.talkingKeyboard.enabledPacks.length === 1
                    return h.button(
                      [
                        h.Class(enabled ? 'btn btn-primary emoji-pack-btn' : 'btn btn-secondary emoji-pack-btn'),
                        h.Disabled(isLastEnabled),
                        settingsOnClick(TalkingKeyboard.SetWordPackEnabled({ key: pack.key, value: !enabled })),
                      ],
                      [
                        h.span([h.Class('emoji-pack-sample')], [pack.sample]),
                        h.span([], [t(pack.labelKey, model.language)]),
                      ],
                    )
                  }),
                ]),
              ]),
            ])
            : null,
          model.page._tag === 'PageDraw'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('drawTitle', model.language)]),
              h.div([h.Class('setting-row')], [
                h.label([], ['Recognizer']),
                h.div([h.Class('lang-buttons')], [
                  h.button(
                    [h.Class(model.draw.recognitionMode === 'model' ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetRecognitionMode({ value: 'model' }))],
                    ['Model'],
                  ),
                  h.button(
                    [h.Class(model.draw.recognitionMode === 'template' ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetRecognitionMode({ value: 'template' }))],
                    ['Template'],
                  ),
                ]),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([], ['Play mode']),
                h.div([h.Class('lang-buttons')], [
                  h.button(
                    [h.Class(!model.draw.freeMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetFreeMode({ value: false }))],
                    ['Prompt'],
                  ),
                  h.button(
                    [h.Class(model.draw.freeMode ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetFreeMode({ value: true }))],
                    ['Free mode'],
                  ),
                ]),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([], ['Question order']),
                h.div([h.Class('lang-buttons')], [
                  h.button(
                    [h.Class(model.draw.targetOrderMode === 'shuffle' ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetTargetOrderMode({ value: 'shuffle' }))],
                    ['Shuffle'],
                  ),
                  h.button(
                    [h.Class(model.draw.targetOrderMode === 'ordered' ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetTargetOrderMode({ value: 'ordered' }))],
                    ['In order'],
                  ),
                ]),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([], ['Question length']),
                h.div([h.Class('lang-buttons')], [
                  h.button(
                    [h.Class(model.draw.includeSingle ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetIncludeSingle({ value: !model.draw.includeSingle }))],
                    ['Singles'],
                  ),
                  h.button(
                    [h.Class(model.draw.includePairs ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetIncludePairs({ value: !model.draw.includePairs }))],
                    ['Pairs'],
                  ),
                ]),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([], ['Question pool']),
                h.div([h.Class('lang-buttons')], [
                  h.button(
                    [h.Class(model.draw.includeNumbers ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetIncludeNumbers({ value: !model.draw.includeNumbers }))],
                    ['Numbers'],
                  ),
                  h.button(
                    [h.Class(model.draw.includeLetters ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Draw.SetIncludeLetters({ value: !model.draw.includeLetters }))],
                    ['Letters'],
                  ),
                ]),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([], ['Top predictions']),
                h.div([h.Class('slider-row')], [
                  h.input([
                    h.Type('range'),
                    h.Min(Draw.MIN_TOP_N.toString()),
                    h.Max(Draw.MAX_TOP_N.toString()),
                    h.Step('1'),
                    h.Value(model.draw.topN.toString()),
                    settingsOnInput((v) => Draw.SetTopN({ value: parseFloat(v) })),
                  ]),
                  h.span([], [model.draw.topN.toString()]),
                ]),
              ]),
            ])
            : null,
          model.page._tag === 'PageBsl'
    ? h.div([h.Class('setting-section')], [
      h.h3([], [t('bslTitle', model.language)]),
    ])
    : null,
          model.page._tag === 'PageRps'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('rpsTitle', model.language)]),
              h.div([h.Class('lang-buttons')], [
                h.button(
                  [h.Class(!model.rps.gigaChad ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Rps.SetGigaChad({ value: false }))],
                  ['Normal'],
                ),
                h.button(
                  [h.Class(model.rps.gigaChad ? 'btn btn-primary' : 'btn btn-secondary'), settingsOnClick(Rps.SetGigaChad({ value: true }))],
                  [t('rpsGigaChad', model.language)],
                ),
              ]),
            ])
            : null,
          model.page._tag === 'PageMagneticBlocks'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('magneticBlocksTitle', model.language)]),
              h.div([h.Class('setting-row')], [
                h.label([], [t('magneticBlocksPullSpeed', model.language)]),
                h.div([h.Class('slider-row')], [
                  h.input([
                    h.Type('range'),
                    h.Min(MagneticBlocks.MIN_BREAK_SPEED.toString()),
                    h.Max(MagneticBlocks.MAX_BREAK_SPEED.toString()),
                    h.Step('25'),
                    h.Value(model.magneticBlocks.breakSpeed.toString()),
                    settingsOnInput((v) => MagneticBlocks.SetBreakSpeed({ value: parseFloat(v) })),
                  ]),
                  h.span([], [`${model.magneticBlocks.breakSpeed} px/s`]),
                ]),
              ]),
            ])
            : null,
          model.page._tag === 'PageMemory'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('memoryCardsTitle', model.language)]),
              h.div([h.Class('setting-row')], [
                h.label([], [t('findItEmojiPacks', model.language)]),
                h.div([h.Class('emoji-pack-buttons')], [
                  ...FindIt.EMOJI_PACKS.map((pack) => {
                    const enabled = model.memory.enabledPacks.includes(pack.key)
                    const isLastEnabled = enabled && model.memory.enabledPacks.length === 1
                    return h.button(
                      [
                        h.Class(enabled ? 'btn btn-primary emoji-pack-btn' : 'btn btn-secondary emoji-pack-btn'),
                        h.Disabled(isLastEnabled),
                        settingsOnClick(Memory.SetEmojiPackEnabled({ key: pack.key, value: !enabled })),
                      ],
                      [
                        h.span([h.Class('emoji-pack-sample')], [pack.sample]),
                        h.span([], [t(pack.labelKey, model.language)]),
                      ],
                    )
                  }),
                ]),
              ]),
            ])
            : null,
          model.page._tag === 'PageMusicBox'
            ? h.div([h.Class('setting-section')], [
              h.h3([], [t('musicBoxTitle', model.language)]),
              h.div([h.Class('setting-row')], [
                h.label([h.For('musicbox-drum-volume')], [t('musicBoxDrumVolume', model.language)]),
                h.div([h.Class('slider-row')], [
                  h.input([
                    h.Id('musicbox-drum-volume'),
                    h.Type('range'),
                    h.Min('0'),
                    h.Max('1'),
                    h.Step('0.05'),
                    h.Value(model.musicBox.drumVolume.toString()),
                    settingsOnInput((v) => MusicBox.SetDrumVolume({ value: parseFloat(v) })),
                  ]),
                  h.span([], [`${Math.round(model.musicBox.drumVolume * 100)}%`]),
                ]),
              ]),
              h.div([h.Class('setting-row')], [
                h.label([h.For('musicbox-accompaniment-volume')], [t('musicBoxAccompanimentVolume', model.language)]),
                h.div([h.Class('slider-row')], [
                  h.input([
                    h.Id('musicbox-accompaniment-volume'),
                    h.Type('range'), h.Min('0'), h.Max('1'), h.Step('0.05'),
                    h.Value(model.musicBox.accompanimentVolume.toString()),
                    settingsOnInput(value => MusicBox.SetAccompanimentVolume({ value: parseFloat(value) })),
                  ]),
                  h.span([], [new Intl.NumberFormat(model.language, { style: 'percent', maximumFractionDigits: 0 }).format(model.musicBox.accompanimentVolume)]),
                ]),
              ]),
              h.div([
                h.Class('settings-song-list'),
                h.OnMount(pointerReorder<Message>({
                  name: 'musicBoxSongPointerReorder',
                  itemSelector: '.settings-song-item',
                  handleSelector: '.settings-song-drag',
                  start: index => MusicBox.SongDragStarted({ index }),
                  drop: index => MusicBox.SongDroppedOn({ index }),
                  end: () => MusicBox.SongDragEnded(),
                })),
              ], [
                ...model.musicBox.songOrder
                  .filter(songIdx => songIdx < MusicBox.SONGS.length && MusicBox.SONGS[songIdx] !== undefined)
                  .map((songIdx, displayIdx) => {
                    const song = MusicBox.SONGS[songIdx]!
                    const isHidden = model.musicBox.hiddenSongs[songIdx]
                    const isLastVisibleSong = !isHidden && visibleSongCount <= 1
                    const isDragged = model.musicBox.dragIndex === displayIdx
                    const songKey = MusicBox.SONG_TKEYS[song.key]
                    return h.div(
                      [
                        h.Key(songIdx.toString()),
                        h.Class('settings-song-item' + (isHidden ? ' settings-song-item--hidden' : '') + (isDragged ? ' settings-song-item--dragging' : '')),
                        h.DataAttribute('drag-index', displayIdx.toString()),
                        h.Attribute('draggable', 'true'),
                        h.OnDragStart(MusicBox.SongDragStarted({ index: displayIdx })),
                        h.AllowDrop(),
                        settingsOnDrop(MusicBox.SongDroppedOn({ index: displayIdx })),
                        h.OnDragEnd(MusicBox.SongDragEnded()),
                      ],
                      [
                        h.span([h.Class('settings-song-drag')], ['⠿']),
                        h.span([h.Class('settings-song-name')], [
                          `${song.emoji} ${t(songKey ?? 'musicBoxTwinkle', model.language)}`,
                        ]),
                        h.button(
                          [h.Class('btn btn-tiny'), h.Disabled(isLastVisibleSong), settingsOnClick(MusicBox.ToggleSongVisibility({ index: songIdx }))],
                          [isHidden ? t('musicBoxShow', model.language) : t('musicBoxHide', model.language)],
                        ),
                    ],
                  )
                }),
              ]),
            ])
            : null,
          h.div([h.Class('setting-section settings-actions')], [
            h.h3([], [t('settingsGames', model.language)]),
            h.div([
              h.Class('settings-song-list'),
              h.OnMount(pointerReorder<Message>({
                name: 'landingSettingsPointerReorder',
                itemSelector: '.settings-song-item',
                handleSelector: '.settings-song-drag',
                start: index => LandingSettingsDragStarted({ index }),
                drop: index => LandingSettingsDroppedOn({ index }),
                end: () => LandingSettingsDragEnded(),
              })),
            ], [
              ...model.landingOrder
                .filter(gameIdx => gameIdx < LANDING_GAMES.length && LANDING_GAMES[gameIdx] !== undefined)
                .map((gameIdx, displayIdx) => {
                  const game = LANDING_GAMES[gameIdx]!
                  const isHidden = model.landingHiddenGames[gameIdx] === true
                  const isLastVisibleGame = !isHidden && model.landingOrder.filter(i => !model.landingHiddenGames[i]).length <= 1
                  const isDragged = model.landingDragSource === 'settings' && model.landingDragIndex === displayIdx
                  return h.div(
                    [
                      h.Key(`game-${gameIdx}`),
                      h.Class('settings-song-item' + (isHidden ? ' settings-song-item--hidden' : '') + (isDragged ? ' settings-song-item--dragging' : '')),
                      h.DataAttribute('drag-index', displayIdx.toString()),
                      h.Attribute('draggable', 'true'),
                      h.OnDragStart(LandingSettingsDragStarted({ index: displayIdx })),
                      h.AllowDrop(),
                      settingsOnDrop(LandingSettingsDroppedOn({ index: displayIdx })),
                      h.OnDragEnd(LandingSettingsDragEnded()),
                    ],
                    [
                      h.span([h.Class('settings-song-drag')], ['⠿']),
                      h.span([h.Class('settings-song-name')], [
                        `${game.emoji} ${t(game.title, model.language)}`,
                      ]),
                      h.button(
                        [h.Class('btn btn-tiny'), h.Disabled(isLastVisibleGame), settingsOnClick(LandingToggleGameVisibility({ index: gameIdx }))],
                        [isHidden ? t('musicBoxShow', model.language) : t('musicBoxHide', model.language)],
                      ),
                    ],
                  )
                }),
            ]),
            model.showResetConfirm
              ? h.div([h.Class('reset-confirm')], [
                h.p([h.Class('reset-confirm-text')], [t('settingsReset', model.language)]),
                h.div([h.Class('lang-buttons')], [
                  h.button(
                    [h.OnClick(ConfirmResetSettings()), h.Class('btn btn-danger')],
                    [t('confirm', model.language)],
                  ),
                  h.button(
                    [h.OnClick(CancelResetSettings()), h.Class('btn btn-secondary')],
                    [t('cancel', model.language)],
                  ),
                ]),
              ])
              : null,
            h.div([h.Class('lang-buttons')], [
              h.button(
                [h.OnClick(ResetSettings()), h.Class('btn btn-secondary')],
                [t('settingsReset', model.language)],
              ),
              h.button(
                [h.OnClick(ExportSettings()), h.Class('btn btn-secondary')],
                [t('settingsExport', model.language)],
              ),
              h.button(
                [h.OnClick(ImportSettings()), h.Class('btn btn-secondary')],
                [t('settingsImport', model.language)],
              ),
            ]),
            model.importExportMessage
              ? h.div([h.Class('settings-message'), h.OnClick(DismissMessage())], [model.importExportMessage])
              : null,
          ]),
          import.meta.env.MODE === 'voice-model'
            ? h.p([h.Class('settings-note voice-credits')], [
              t('mandarinRecordings', model.language), ' · ',
              h.a([h.Href('https://github.com/hugolpz/audio-cmn'), h.Target('_blank')], ['Audio-CMN']),
              ' (2015) · Chen Wang, Yue Tan, Nicolas Vion, Hugo Pierre Lopez · ',
              h.a([h.Href('https://creativecommons.org/licenses/by-sa/4.0/'), h.Target('_blank')], ['CC BY-SA 4.0']),
            ])
            : h.p([h.Class('settings-note')], [t('voiceNote', model.language)]),
        ]) : null,
          M.value(model.page).pipe(
            M.tagsExhaustive({
              PageEarlyLearning: ({ room }) => EarlyLearning.view(model.earlyLearning, room, model.language, model.muted, model.showSettings),
              PageStorybook: () => Storybook.view(model.storybook, model.language, model.muted),
              PageReadingLessons: () => ReadingLessons.view(model.readingLessons, model.language),
              PageSoundSwap: () => SoundSwap.view(model.soundSwap, model.language),
              PageSoundSnacks: () => SoundSnacks.view(model.soundSnacks, model.language, model.muted),
              PageNumberBus: () => NumberBus.view(model.numberBus, model.language),
              PageLanding: () => landingView([...model.landingOrder], model.landingHiddenGames, model.language, model.landingDragSource === 'landing' ? model.landingDragIndex : -1),
              PageCounter: () => Counter.view(model.counter, model.language),
              PageFindIt: () => FindIt.view(model.findIt, model.language),
              PageBubbles: () => Bubbles.view(model.bubbles, model.language),
              PageBubbles3d: () => Bubbles3d.view(model.bubbles3d, model.language),
              PageHandwriting: () => Handwriting.view(model.handwriting, model.language),
              PageChineseHandwriting: () => ChineseHandwriting.view(model.chineseHandwriting, model.language, model.muted),
              PageCharacterLab: () => CharacterLab.view(model.characterLab, model.language, model.muted),
              PageDotShapes: () => DotShapes.view(model.dotShapes, model.language, model.muted),
              PageShapeMatch: () => ShapeMatch.view(model.shapeMatch, model.language),
              PagePicnicBasket: () => PicnicBasket.view(model.picnicBasket, model.language),
              PageColorMixing: () => ColorMixing.view(model.colorMixing, model.language),
              PageSequenceWords: () => SequenceWords.view(model.sequenceWords, model.language),
              PageTarot: () => Tarot.view(model.tarot, model.language),
              PageDraw: () => Draw.view(model.draw),
              PageMusicBox: () => MusicBox.view(model.musicBox, model.language),
              PageMemory: () => Memory.view(model.memory, model.language),
              PagePhonemeGarden: () => PhonemeGarden.view(model.phonemeGarden, model.language),
              PageAudioTest: () => AudioTest.view(model.language, model.muted),
              PageSpeakerCalculator: () => SpeakerCalculator.view(model.speakerCalculator, model.language, model.muted),
              PageWhackamole: () => Whackamole.view(model.whackamole, model.language),
      PagePattern: () => Pattern.view(model.pattern, model.language),
      PageBsl: () => Bsl.view(model.bsl, model.language),
      PageRps: () => Rps.view(model.rps, model.language),
      PageMagneticBlocks: () => MagneticBlocks.view(model.magneticBlocks, model.language, model.muted, { rate: model.speechRate, pitch: model.speechPitch, lang: model.language }),
      PageTalkingKeyboard: () => TalkingKeyboard.view(model.talkingKeyboard, model.language),
      PageTalkingClock: () => TalkingClock.view(model.talkingClock),
      PageGrowingNumbers: () => GrowingNumbers.view(model.growingNumbers, model.language),
      PageShapeWorkshop: () => ShapeWorkshop.view(model.shapeWorkshop, model.language),
    }),
          ),
          import.meta.env.MODE === 'voice-model' && model.voiceLogEnabled ? h.aside([
            h.Key('voice-log'), h.Class('voice-log'), h.Attribute('dir', 'ltr'),
            h.OnMount({ name: 'voiceDiagnostics', f: mountVoiceDiagnostics }),
          ], [
            h.details([], [
              h.summary([], [t('voiceLog', model.language)]),
              h.div([h.Class('voice-log-problem')], []),
              h.pre([h.Class('voice-log-history'), h.Attribute('tabindex', '0')], []),
            ]),
            h.pre([h.Class('voice-log-latest'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite')], []),
          ]) : null,
          model.settingsOverlay
            ? h.div([
              h.Style({
                position: 'fixed', inset: '0', background: 'rgba(0,0,0,0.5)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                zIndex: '1000',
              }),
            ], [
              h.div([
                h.Style({
                  background: '#fff', borderRadius: '8px', padding: '1.5rem',
                  maxWidth: '90vw', maxHeight: '90vh', display: 'flex',
                  flexDirection: 'column', gap: '1rem', minWidth: '300px',
                }),
              ], [
                ...(model.settingsOverlay === 'export'
                  ? [
                    h.h3([h.Style({ margin: '0' })], [t('settingsExportSuccess', model.language)]),
                    h.textarea([
                      h.Value(model.exportData),
                      h.Readonly(true),
                      h.Style({ width: '100%', minHeight: '300px', fontFamily: 'monospace', fontSize: '12px', resize: 'vertical', boxSizing: 'border-box' }),
                    ], []),
                    h.div([h.Style({ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' })], [
                      h.button([h.OnClick(CopyExportData()), h.Class('btn btn-primary')], [t('settingsCopy', model.language)]),
                      h.button([h.OnClick(DismissMessage()), h.Class('btn btn-secondary')], [t('cancel', model.language)]),
                    ]),
                  ]
                  : model.settingsOverlay === 'import'
                    ? [
                      h.h3([h.Style({ margin: '0' })], [t('settingsImport', model.language)]),
                      h.textarea([
                        h.Value(model.exportData),
                        h.OnInput((v) => SetExportData({ value: v })),
                        h.Placeholder('Paste settings JSON here...'),
                        h.Style({ width: '100%', minHeight: '300px', fontFamily: 'monospace', fontSize: '12px', resize: 'vertical', boxSizing: 'border-box' }),
                      ], []),
                      h.div([h.Style({ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' })], [
                        h.button([h.OnClick(ApplyImport()), h.Class('btn btn-primary')], [t('settingsImport', model.language)]),
                        h.button([h.OnClick(DismissMessage()), h.Class('btn btn-secondary')], [t('cancel', model.language)]),
                      ]),
                    ]
                    : []),
              ]),
            ])
            : null,
        ],
      ), model.page._tag === 'PageCharacterLab' ? characterLabTouchNodes : undefined),
    };
  }
