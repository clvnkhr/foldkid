import { ClickedLandingGame, ClickedRandomGame, LandingGameNameSpoken, LandingRandomChosen, SettingsDragMoved, SettingsDragStarted } from './message'
import { ClickedColorMixing, ClickedSequenceWords, ClickedTarot } from './message'
import * as ColorMixing from './games/colorMixing'
import * as PhonemeGarden from './games/phonemeGarden'
import * as SoundSwap from './games/soundSwap'
import * as Calc from './games/speakerCalculator/main'
import * as NumberBus from './games/numberBus'
import * as SoundSnacks from './games/soundSnacks'
import * as SequenceWords from './games/sequenceWords'
import * as Tarot from './games/tarot'
import { Effect, Fiber, Option, Schema as S, Stream } from 'effect'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { Scene, Story } from 'foldkit/test'
import * as Main from './main'
import * as Counter from './games/counter'
import * as FindIt from './games/findit'
import * as Bubbles from './games/bubbles'
import * as Bubbles3d from './games/bubbles3d'
import * as ChineseHandwriting from './games/chineseHandwriting'
import * as CharacterLab from './games/characterLab'
import { CHINESE_HANDWRITING_CATEGORIES } from './games/chineseHandwritingGroups'
import * as Handwriting from './games/handwriting'
import * as DotShapes from './games/dotShapes'
import * as ShapeMatch from './games/shapeMatch'
import * as PicnicBasket from './games/picnicBasket'
import { ClickedHandwriting, ClickedChineseHandwriting, ClickedCharacterLab, ClickedDotShapes, ClickedShapeMatch, ClickedPicnicBasket } from './message'
import { t, tf, translations } from './i18n'
import * as Draw from './games/draw'
import * as Memory from './games/memory'
import * as MusicBox from './games/musicbox'
import * as Rps from './games/rps/main'
import * as MagneticBlocks from './games/magneticBlocks'
import * as TalkingKeyboard from './games/talkingKeyboard'
import * as GrowingNumbers from './games/growingNumbers'
import * as ShapeWorkshop from './games/shapeWorkshop'
import { LANDING_GAME_COUNT, LANDING_GAMES } from './pages/landing'
import { ApplyImport, ClickedLanding, ClickedCounter, ClickedFindIt, ClickedBubbles, ClickedBubbles3d, ClickedDarkMode, ClickedGrowingNumbers, ClickedMagneticBlocks, ClickedMemory, ClickedMusicBox, ClickedSettings, ClickedShapeWorkshop, ClickedTalkingKeyboard, ConfirmResetSettings, ExportSettings, ImportedSettings, LandingDragEnded, LandingDragStarted, LandingDroppedOn, LandingSettingsDragEnded, LandingSettingsDragStarted, LandingSettingsDroppedOn, LandingToggleGameVisibility, SetExportData, SetLanguage, SetSpeechPitch, SetSpeechRate, SettingsDragEnded, SettingsPersisted, ToggleMute, ToggleVoiceLog } from './message'

const resolveSettings = [{ name: 'PersistSettings' }, SettingsPersisted()] as const
const resolveBubblesChime = [{ name: 'PlayChime' }, Bubbles.SoundPlayed()] as const
const resolveBubblesSpeak = [{ name: 'Speak' }, Bubbles.SoundPlayed()] as const
const resolveBubbles3dChime = [{ name: 'Bubbles3dPlayChime' }, Bubbles3d.SoundPlayed()] as const
const resolveBubbles3dSpeak = [{ name: 'Bubbles3dSpeakCreation' }, Bubbles3d.SoundPlayed()] as const
const resolveGameName = [{ name: 'LandingSpeakGameName' }, LandingGameNameSpoken()] as const
const STORAGE_KEY = 'foldkid-settings'
const initialShapeMatchHome = ShapeMatch.init().targetIndex
const segmentEmoji = (emoji: string): string[] =>
  [...new Intl.Segmenter().segment(emoji)].map(segment => segment.segment)

interface SpokenUtterance {
  readonly text: string
  readonly rate: number
  readonly pitch: number
  readonly lang: string
}

const withSpeechMock = async (run: (spoken: SpokenUtterance[]) => Promise<void>): Promise<void> => {
  const originalSpeechSynthesis = globalThis.speechSynthesis
  const originalUtterance = globalThis.SpeechSynthesisUtterance
  const spoken: SpokenUtterance[] = []

  globalThis.speechSynthesis = {
    getVoices: () => [],
    cancel: () => {},
    speak: (utterance: SpeechSynthesisUtterance) => {
      spoken.push({
        text: utterance.text,
        rate: utterance.rate,
        pitch: utterance.pitch,
        lang: utterance.lang,
      })
      setTimeout(() => utterance.onend?.(new Event('end') as SpeechSynthesisEvent), 0)
    },
    pending: false,
    speaking: false,
    paused: false,
    onvoiceschanged: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    pause: () => {},
    resume: () => {},
  } as unknown as SpeechSynthesis
  globalThis.SpeechSynthesisUtterance = class MockUtterance {
    text: string
    rate = 1
    pitch = 1
    lang = 'en'
    voice: SpeechSynthesisVoice | null = null
    onstart: (() => void) | null = null
    onend: (() => void) | null = null
    onerror: ((e: SpeechSynthesisErrorEvent) => void) | null = null
    onpause: (() => void) | null = null
    onresume: (() => void) | null = null
    onmark: ((e: SpeechSynthesisEvent) => void) | null = null
    onboundary: ((e: SpeechSynthesisEvent) => void) | null = null
    constructor(text: string) { this.text = text }
  } as unknown as typeof SpeechSynthesisUtterance

  try {
    await run(spoken)
  } finally {
    globalThis.speechSynthesis = originalSpeechSynthesis
    globalThis.SpeechSynthesisUtterance = originalUtterance
  }
}

const makeStorage = (): Storage => {
  const store = new Map<string, string>()
  return {
    get length() {
      return store.size
    },
    clear: () => store.clear(),
    getItem: (key: string) => store.get(key) ?? null,
    key: (index: number) => [...store.keys()][index] ?? null,
    removeItem: (key: string) => { store.delete(key) },
    setItem: (key: string, value: string) => { store.set(key, value) },
  }
}

beforeEach(() => {
  if (!globalThis.localStorage || typeof globalThis.localStorage.clear !== 'function') {
    Object.defineProperty(globalThis, 'localStorage', {
      value: makeStorage(),
      configurable: true,
    })
  }
  localStorage.clear()
})

describe('landing catalogue migration', () => {
  const previousCount = 21
  const previousOrder = Array.from({ length: previousCount }, (_, index) => index).reverse()
  const previousHidden = Array.from({ length: previousCount }, (_, index) => index === 2 || index === 6)
  const migratedOrder = [...previousOrder, ...Array.from({ length: LANDING_GAME_COUNT - previousCount }, (_, index) => previousCount + index)]
  const migratedHidden = [...previousHidden, ...Array.from({ length: LANDING_GAME_COUNT - previousCount }, () => false)]
  const malformedOrders = [
    { label: 'empty', order: [] },
    { label: 'duplicate', order: previousOrder.map((index, position) => position === 0 ? 0 : index) },
    { label: 'gap', order: previousOrder.filter(index => index !== 2) },
    { label: 'out-of-range', order: previousOrder.map((index, position) => position === 0 ? LANDING_GAME_COUNT : index) },
    { label: 'negative', order: previousOrder.map((index, position) => position === 0 ? -1 : index) },
    { label: 'fractional', order: previousOrder.map((index, position) => position === 0 ? 0.5 : index) },
    { label: 'oversized', order: Array.from({ length: LANDING_GAME_COUNT + 2 }, (_, index) => index) },
  ]

  it('loads a historical reversed order and visibility without changing existing game indices', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1,
      language: 'fr',
      landingOrder: previousOrder,
      landingHiddenGames: previousHidden,
    }))
    const [loaded, commands] = Main.init()

    expect(loaded.language).toBe('fr')
    expect(loaded.landingOrder).toEqual(migratedOrder)
    expect(loaded.landingHiddenGames).toEqual(migratedHidden)
    expect(loaded.landingHiddenGames[previousCount]).toBe(false)
    expect(LANDING_GAMES[2]?.title).toBe('bubblesTitle')
    expect(LANDING_GAMES[18]?.title).toBe('handwritingTitle')
    expect(LANDING_GAMES[19]?.title).toBe('dotShapesTitle')
    expect(LANDING_GAMES[20]?.title).toBe('shapeMatchTitle')
    expect(LANDING_GAMES[previousCount]?.title).toBe('picnicBasketTitle')
    expect(commands).toHaveLength(0)
  })

  it.each([17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 33, 34, 35, 36, 38])('appends all missing games to a complete historical catalogue of %s games', count => {
    const order = Array.from({ length: count }, (_, index) => index).reverse()
    const hidden = Array.from({ length: count }, (_, index) => index === 2)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingOrder: order, landingHiddenGames: hidden }))
    const [loaded] = Main.init()
    const kept = order.filter(index => index !== 28).map(index => index > 28 ? index - 1 : index)
    expect(loaded.landingOrder).toEqual([...kept, ...LANDING_GAMES.map((_, i) => i).slice(kept.length)])
    expect(loaded.landingHiddenGames).toEqual(LANDING_GAMES.map((_, i) => i === 2))
  })

  it('folds the old activity cards into room cards at their first position and keeps shared visibility', () => {
    const preferred = [46, 27, 12, 29, 31, 34, 41]
    const original = Array.from({ length: 47 }, (_, index) => index)
    const order = [...preferred, ...original.filter(index => !preferred.includes(index))]
    const hidden = original.map(index => [2, 27, 28, 34, 37, 38, 40].includes(index))
    const settings = { landingOrder: order, landingHiddenGames: hidden }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))

    const [loaded] = Main.init()
    expect(loaded.landingOrder).toEqual([31, 27, 12, 28, 29, 30, ...original.slice(0, 27).filter(index => index !== 12), 32, 33, 34, 35, 36])
    expect(loaded.landingHiddenGames).toEqual(loaded.landingOrder.map((_, index) => index === 2 || index === 27))

    localStorage.clear()
    const [imported] = Main.update(Main.init()[0], ImportedSettings({ data: JSON.stringify({ version: 1, settings }) }))
    expect(imported.landingOrder).toEqual(loaded.landingOrder)
    expect(imported.landingHiddenGames).toEqual(loaded.landingHiddenGames)
  })

  it('migrates the first ten activities and makes the subsequently added rooms reachable', () => {
    const order = Array.from({ length: 37 }, (_, index) => index).reverse()
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingOrder: order, landingHiddenGames: order.map(() => false) }))
    const [loaded] = Main.init()
    expect(loaded.landingOrder).toEqual([29, 28, 27, ...order.slice(10), 30, 31, 32, 33, 34, 35, 36])
    expect(loaded.landingHiddenGames.every(hidden => !hidden)).toBe(true)
  })

  it('imports, persists, exports and reimports the old catalogue order with the new game appended', async () => {
    const legacyExport = JSON.stringify({
      version: 1,
      settings: { language: 'ja', landingOrder: previousOrder, landingHiddenGames: previousHidden },
    })
    const [imported, commands] = Main.update(createModel(), ImportedSettings({ data: legacyExport }))
    expect(imported.language).toBe('ja')
    expect(imported.landingOrder).toEqual(migratedOrder)
    expect(imported.landingHiddenGames).toEqual(migratedHidden)
    expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
    const command = commands[0]
    if (!command) throw new Error('missing PersistSettings command')
    expect(await Effect.runPromise(command.effect)).toEqual(SettingsPersisted())
    const [loaded] = Main.init()
    expect(loaded.landingOrder).toEqual(migratedOrder)
    expect(loaded.landingHiddenGames).toEqual(migratedHidden)

    const [exported, exportCommands] = Main.update(imported, ExportSettings())
    const data = JSON.parse(exported.exportData) as { version: number; settings: { landingOrder: number[]; landingHiddenGames: boolean[] } }
    expect(data.version).toBe(1)
    expect(data.settings.landingOrder).toEqual(migratedOrder)
    expect(data.settings.landingHiddenGames).toEqual(migratedHidden)
    expect(exportCommands).toHaveLength(0)
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ImportedSettings({ data: exported.exportData })),
      Story.model(model => {
        expect(model.language).toBe('ja')
        expect(model.landingOrder).toEqual(migratedOrder)
        expect(model.landingHiddenGames).toEqual(migratedHidden)
      }),
      Story.Command.resolveAll(resolveSettings),
      Story.Command.expectNone(),
    )
  })

  it.each(malformedOrders)('falls back to the default order for a saved $label', ({ order }) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingOrder: order }))
    const [loaded] = Main.init()
    expect(loaded.landingOrder).toEqual(Array.from({ length: LANDING_GAME_COUNT }, (_, index) => index))
  })

  it.each([36, 38])('removes only the retired room from the %i-card layout and preserves hidden games', length => {
    const reverse = Array.from({ length }, (_, i) => length - 1 - i)
    const hidden = Array.from({ length }, (_, i) => [28, 29, 33, 35].includes(i))
    const order = [...Array.from({ length: length - 1 }, (_, i) => length - 2 - i), ...migratedOrder.filter(i => i >= length - 1).sort((a,b) => a-b)]
    const flags = LANDING_GAMES.map((_, i) => [28, 32, 34].includes(i))
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingOrder: reverse, landingHiddenGames: hidden }))
    const [loaded] = Main.init()
    expect(loaded.landingOrder).toEqual(order)
    expect(loaded.landingHiddenGames).toEqual(flags)
    const [saved] = Main.update(loaded, ExportSettings())
    expect(JSON.parse(saved.exportData).settings.landingCatalogue).toEqual(LANDING_GAMES.map(g => g.title))
    const [restored] = Main.update(createModel(), ImportedSettings({ data: saved.exportData }))
    expect(restored.landingOrder).toEqual(order)
    expect(restored.landingHiddenGames).toEqual(flags)
  })

  it('resolves a tagged permutation by name and rejects ambiguous settings atomically', () => {
    const keys = LANDING_GAMES.map(g => g.title).reverse()
    const initial = createModel()
    const request = (landingCatalogue: string[]) => Main.update(initial, ImportedSettings({ data: JSON.stringify({
      version: 1, settings: { language: 'de', landingCatalogue, landingOrder: keys.map((_,i) => i),
        landingHiddenGames: keys.map((_,i) => i === 1) },
    }) }))
    const [reordered] = request(keys)
    expect(reordered.landingOrder).toEqual(keys.map((_,i) => keys.length - 1 - i))
    expect(reordered.landingHiddenGames.at(-2)).toBe(true)
    for (const bad of [[keys[1]!, ...keys.slice(1)], ['unknown', ...keys.slice(1)], keys.slice(1)]) {
      const [model, commands] = request(bad)
      expect(model.language).toBe(initial.language)
      expect(model.landingOrder).toEqual(initial.landingOrder)
      expect(commands).toEqual([])
    }
  })

  it('keeps a current complete permutation and visibility unchanged', () => {
    const order = [...migratedOrder].reverse()
    const hidden = migratedHidden.map((_, index) => index === previousCount || index === 31)
    const landingCatalogue = LANDING_GAMES.map(game => game.title)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingCatalogue, landingOrder: order, landingHiddenGames: hidden }))
    const [loaded] = Main.init()
    expect(loaded.landingOrder).toEqual(order)
    expect(loaded.landingHiddenGames).toEqual(hidden)
  })

  it('fills missing visibility flags from catalogue defaults', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingHiddenGames: [true, false] }))
    const [loaded] = Main.init()
    expect(loaded.landingHiddenGames).toEqual(LANDING_GAMES.map((_, index) => index === 0))
    expect(loaded.landingHiddenGames[previousCount]).toBe(false)
  })

  it('keeps every old game hidden while showing the new game', () => {
    const oldHidden = previousOrder.map(() => true)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingOrder: previousOrder, landingHiddenGames: oldHidden }))
    const [loaded] = Main.init()
    expect(loaded.landingHiddenGames).toEqual([...oldHidden, ...Array.from({ length: LANDING_GAME_COUNT - previousCount }, () => false)])
    expect(loaded.landingHiddenGames.some(hidden => !hidden)).toBe(true)
  })

  it('restores visibility defaults if a saved catalogue hides every current game', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ landingCatalogue: LANDING_GAMES.map(game => game.title), landingHiddenGames: migratedOrder.map(() => true) }))
    const [loaded] = Main.init()
    expect(loaded.landingHiddenGames).toEqual(LANDING_GAMES.map(() => false))
    expect(loaded.landingHiddenGames.some(hidden => !hidden)).toBe(true)
  })

  it('imports old hidden flags without exposing previously hidden games', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: {
        landingOrder: previousOrder, landingHiddenGames: previousOrder.map(() => true),
      } }) })),
      Story.model(model => {
        expect(model.landingOrder).toEqual(migratedOrder)
        expect(model.landingHiddenGames).toEqual([...previousOrder.map(() => true), ...Array.from({ length: LANDING_GAME_COUNT - previousCount }, () => false)])
      }),
      Story.Command.resolveAll(resolveSettings),
      Story.Command.expectNone(),
    )
  })

  it.each(malformedOrders)('rejects an imported $label without partially changing settings', ({ order }) => {
    const base = { ...createModel(), language: 'ja' as const, muted: true, landingOrder: migratedOrder, landingHiddenGames: migratedHidden }
    Story.story(
      Main.update,
      Story.with(base),
      Story.message(ImportedSettings({ data: JSON.stringify({
        version: 1,
        settings: { language: 'fr', muted: false, landingOrder: order, landingHiddenGames: previousHidden.map(() => false) },
      }) })),
      Story.model(model => {
        expect(model.language).toBe('ja')
        expect(model.muted).toBe(true)
        expect(model.landingOrder).toEqual(base.landingOrder)
        expect(model.landingHiddenGames).toEqual(base.landingHiddenGames)
        expect(model.importExportMessage).toBeTruthy()
      }),
      Story.Command.expectNone(),
    )
  })
})

describe('Music Box accompaniment preferences', () => {
  it('adds explicit chord accompaniment defaults to legacy saved settings', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, language: 'fr', musicBoxDrumVolume: 0.35 }))
    const [loaded] = Main.init()
    expect(loaded.language).toBe('fr')
    expect(loaded.musicBox.drumVolume).toBe(0.35)
    expect(loaded.musicBox.accompanimentStyle).toBe('chords')
    expect(loaded.musicBox.accompanimentVolume).toBe(0.45)
  })

  it.each(['off', 'chords', 'arpeggio'] as const)('loads the saved %s accompaniment style', style => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicBoxAccompanimentStyle: style, musicBoxAccompanimentVolume: 0.627 }))
    const [loaded] = Main.init()
    expect(loaded.musicBox.accompanimentStyle).toBe(style)
    expect(loaded.musicBox.accompanimentVolume).toBe(0.63)
  })

  it.each([
    { raw: '-3', expected: 0 }, { raw: '4', expected: 1 }, { raw: '0.456', expected: 0.46 },
    { raw: '1e309', expected: 0.45 }, { raw: '-1e309', expected: 0.45 },
  ])('normalizes saved accompaniment volume $raw', ({ raw, expected }) => {
    localStorage.setItem(STORAGE_KEY, `{"musicBoxAccompanimentVolume":${raw}}`)
    const [loaded] = Main.init()
    expect(loaded.musicBox.accompanimentVolume).toBe(expected)
  })

  it.each([
    { raw: '-3', expected: 0 }, { raw: '4', expected: 1 }, { raw: '0.456', expected: 0.46 },
    { raw: '1e309', expected: 0.21 }, { raw: '-1e309', expected: 0.21 },
  ])('normalizes imported volume $raw and keeps the current style', ({ raw, expected }) => {
    const initial = createModel()
    Story.story(
      Main.update, Story.with({ ...initial, musicBox: { ...initial.musicBox, accompanimentStyle: 'off', accompanimentVolume: 0.21 } }),
      Story.message(ImportedSettings({ data: `{"version":1,"settings":{"musicBoxAccompanimentVolume":${raw}}}` })),
      Story.model(model => {
        expect(model.musicBox.accompanimentStyle).toBe('off')
        expect(model.musicBox.accompanimentVolume).toBe(expected)
      }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('preserves accompaniment choices when an import omits them', () => {
    const initial = createModel()
    Story.story(
      Main.update, Story.with({ ...initial, musicBox: { ...initial.musicBox, accompanimentStyle: 'arpeggio', accompanimentVolume: 0.23 } }),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: { language: 'ja' } }) })),
      Story.model(model => {
        expect(model.language).toBe('ja')
        expect(model.musicBox.accompanimentStyle).toBe('arpeggio')
        expect(model.musicBox.accompanimentVolume).toBe(0.23)
      }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('roundtrips accompaniment style and volume without changing settings version', async () => {
    const initial = createModel()
    const customized = { ...initial, musicBox: { ...initial.musicBox, accompanimentStyle: 'arpeggio' as const, accompanimentVolume: 0.3 } }
    const [exported, exportCommands] = Main.update(customized, ExportSettings())
    const data = JSON.parse(exported.exportData) as { version: number; settings: { musicBoxAccompanimentStyle: string; musicBoxAccompanimentVolume: number } }
    expect(data.version).toBe(1)
    expect(data.settings.musicBoxAccompanimentStyle).toBe('arpeggio')
    expect(data.settings.musicBoxAccompanimentVolume).toBe(0.3)
    expect(exportCommands).toHaveLength(0)
    const [imported, commands] = Main.update(createModel(), ImportedSettings({ data: exported.exportData }))
    expect(imported.musicBox.accompanimentStyle).toBe('arpeggio')
    expect(imported.musicBox.accompanimentVolume).toBe(0.3)
    expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
    const persist = commands[0]
    if (!persist) throw new Error('missing PersistSettings command')
    expect(await Effect.runPromise(persist.effect)).toEqual(SettingsPersisted())
    const [loaded] = Main.init()
    expect(loaded.musicBox.accompanimentStyle).toBe('arpeggio')
    expect(loaded.musicBox.accompanimentVolume).toBe(0.3)
  })

  it.each([
    { musicBoxAccompanimentStyle: 'strum' }, { musicBoxAccompanimentStyle: false },
    { musicBoxAccompanimentVolume: 'loud' }, { musicBoxAccompanimentVolume: null },
  ])('rejects malformed accompaniment imports atomically: %j', malformed => {
    const initial = createModel()
    const base = { ...initial, language: 'ja' as const, muted: true,
      musicBox: { ...initial.musicBox, accompanimentStyle: 'arpeggio' as const, accompanimentVolume: 0.3 },
    }
    Story.story(
      Main.update, Story.with(base),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: { language: 'fr', muted: false, ...malformed } }) })),
      Story.model(model => {
        expect(model.language).toBe(base.language)
        expect(model.muted).toBe(base.muted)
        expect(model.musicBox).toEqual(base.musicBox)
        expect(model.importExportMessage).toBe(t('settingsImportInvalid', base.language))
      }),
      Story.Command.expectNone(),
    )
  })

  it('decodes each accompaniment preference event at the root schema boundary', () => {
    const decode = S.decodeUnknownOption(Main.Message)
    for (const value of ['off', 'chords', 'arpeggio'] as const) {
      expect(decode(MusicBox.SetAccompanimentStyle({ value }))).toEqual(Option.some(MusicBox.SetAccompanimentStyle({ value })))
    }
    expect(decode(MusicBox.SetAccompanimentVolume({ value: 0.35 }))).toEqual(Option.some(MusicBox.SetAccompanimentVolume({ value: 0.35 })))
    expect(Option.isNone(decode({ _tag: 'MusicBoxSetAccompanimentStyle', value: 'strum' }))).toBe(true)
    expect(Option.isNone(decode({ _tag: 'MusicBoxSetAccompanimentVolume', value: 'quiet' }))).toBe(true)
  })

  it.each([false, true])('delegates accompaniment choices while preserving core Music Box audio with mute=%s', muted => {
    Story.story(
      Main.update, Story.with({ ...createModel(), muted }),
      Story.message(MusicBox.SetAccompanimentStyle({ value: 'arpeggio' })),
      Story.Command.resolveAll(resolveSettings),
      Story.message(MusicBox.SetAccompanimentVolume({ value: 0.3 })),
      Story.Command.resolveAll(resolveSettings),
      Story.model(model => {
        expect(model.musicBox.accompanimentStyle).toBe('arpeggio')
        expect(model.musicBox.accompanimentVolume).toBe(0.3)
      }),
      Story.message(MusicBox.Play()),
      Story.model(model => { expect(model.musicBox.isPlaying).toBe(true) }),
      Story.Command.resolveAll([{ name: 'PlayMusicBox' }, MusicBox.SongEnded({ playbackId: 1 })]),
      Story.model(model => { expect(model.musicBox.isPlaying).toBe(false) }),
      Story.Command.expectNone(),
    )
  })

  it.each([false, true])('stops Music Box playback when returning home and ignores its stale completion with paused=%s', async paused => {
    const initial = createModel()
    const [opened] = Main.update({ ...initial, musicBox: {
      ...initial.musicBox, accompanimentStyle: 'arpeggio', accompanimentVolume: 0.3, repeatMode: 'loop',
    } }, ClickedMusicBox())
    const [playing, playbackCommands] = Main.update(opened, MusicBox.Play())
    const [active] = paused ? Main.update(playing, MusicBox.TogglePause()) : [playing, []] as const
    expect(active.musicBox.isPlaying).toBe(true)
    expect(active.musicBox.isPaused).toBe(paused)
    expect(playbackCommands.map(command => command.name)).toEqual(['PlayMusicBox'])
    const [stopped, commands] = Main.update(active, ClickedLanding())
    expect(stopped.page._tag).toBe('PageLanding')
    expect(stopped.musicBox.isPlaying).toBe(false)
    expect(stopped.musicBox.isPaused).toBe(false)
    expect(stopped.musicBox.accompanimentStyle).toBe('arpeggio')
    expect(stopped.musicBox.accompanimentVolume).toBe(0.3)
    expect(commands).toHaveLength(0)
    const playback = playbackCommands[0]
    if (!playback) throw new Error('missing PlayMusicBox command')
    const staleCompletion = await Effect.runPromise(playback.effect)
    expect(staleCompletion).toEqual(MusicBox.SongEnded({ playbackId: 1 }))
    Story.story(
      Main.update, Story.with(stopped),
      Story.message(staleCompletion),
      Story.model(model => { expect(model).toEqual(stopped) }),
      Story.message(ClickedMusicBox()),
      Story.model(model => { expect(model.musicBox.isPlaying).toBe(false); expect(model.musicBox.isPaused).toBe(false) }),
      Story.Command.expectNone(),
    )
  })

  it.each(['fr', 'fa'] as const)('renders a labelled accompaniment volume slider and persists input in %s', language => {
    const [opened] = Main.update({ ...createModel(), language, showSettings: true }, ClickedMusicBox())
    const slider = Scene.role('slider', { name: t('musicBoxAccompanimentVolume', language) })
    Scene.scene(
      { update: Main.update, view: Main.view }, Scene.with(opened),
      Scene.Mount.resolveAll(
        [{ name: 'appRuntime' }, SettingsPersisted()],
        [{ name: 'settingsResize' }, SettingsDragEnded()],
        [{ name: 'musicBoxSongPointerReorder' }, MusicBox.SongDragEnded()],
        [{ name: 'landingSettingsPointerReorder' }, LandingSettingsDragEnded()],
        [{ name: 'piano-top' }, MusicBox.NoteOff({ pitch: 'C4' })],
      ),
      Scene.expect(slider).toHaveAttr('min', '0'), Scene.expect(slider).toHaveAttr('max', '1'),
      Scene.expect(slider).toHaveValue('0.45'),
      Scene.type(slider, '0.6'),
      Scene.expect(slider).toHaveValue('0.6'),
      Scene.expect(Scene.text(new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 0 }).format(0.6))).toExist(),
      Scene.Command.resolveAll(resolveSettings), Scene.Command.expectNone(),
    )
  })
})

describe('Music Box catalogue migration', () => {
  it('keeps saved Christmas preferences when appending the new nursery books', () => {
    const order = Array.from({ length: 181 }, (_, i) => 180 - i)
    const hidden = order.map((_, i) => i === 180 || i === 21)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicBoxSongOrder: order, musicBoxHiddenSongs: hidden }))
    const [loaded] = Main.init()
    expect(loaded.musicBox.songOrder.slice(0, 181)).toEqual(order)
    expect(loaded.musicBox.hiddenSongs.slice(0, 181)).toEqual(hidden)
    expect(loaded.musicBox.songOrder.slice(181)).toEqual(MusicBox.SONGS.map((_, i) => i).slice(181))
    expect(loaded.musicBox.hiddenSongs.slice(181).some(Boolean)).toBe(false)
    expect(loaded.musicBox.selectedSong).toBe(179)
  })

  it('keeps a 21-song library intact and stays in Christmas after hiding a playing song', () => {
    const existing = Array.from({ length: 21 }, (_, i) => 20 - i)
    const hidden = existing.map((_, i) => i === 20)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicBoxSongOrder: existing, musicBoxHiddenSongs: hidden }))
    const [initial] = Main.init()
    expect(initial.musicBox.songOrder.slice(0, 21)).toEqual(existing)
    expect(initial.musicBox.hiddenSongs.slice(0, 21)).toEqual(hidden)
    expect(initial.musicBox.selectedSong).toBe(19)
    const [filtered] = Main.update(initial, MusicBox.SetCollection({ value: 'christmas' }))
    expect(filtered.musicBox.selectedSong).toBe(21)
    Story.story(Main.update, Story.with({ ...filtered, musicBox: { ...filtered.musicBox, isPlaying: true } }),
      Story.message(MusicBox.ToggleSongVisibility({ index: 21 })),
      Story.model(model => { expect(model.musicBox.selectedSong).toBe(21) }),
      Story.Command.resolveAll(resolveSettings),
      Story.message(MusicBox.Stop()),
      Story.model(model => {
        expect(model.musicBox.collection).toBe('christmas')
        expect(model.musicBox.selectedSong).toBe(22)
      }),
      Story.Command.expectNone(),
    )
  })

  const legacyOrder = [10, 2, 0, 8, 5, 1, 9, 6, 3, 7, 4]
  const legacyHidden = [false, true, false, true, false, false, true, false, true, false, true]
  const appended = MusicBox.SONGS.map((_, i) => i).slice(11)
  const migratedOrder = [...legacyOrder, ...appended]
  const migratedHidden = [...legacyHidden, ...appended.map(() => false)]

  it('loads an 11-song custom order and visibility while appending newer songs', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      version: 1, language: 'fr', musicBoxSongOrder: legacyOrder,
      musicBoxHiddenSongs: legacyHidden, musicBoxDrumVolume: 0.35,
    }))
    const [loaded, commands] = Main.init()
    expect(MusicBox.SONGS.length).toBeGreaterThan(181)
    expect(loaded.language).toBe('fr')
    expect(loaded.musicBox.songOrder).toEqual(migratedOrder)
    expect(loaded.musicBox.hiddenSongs).toEqual(migratedHidden)
    expect(loaded.musicBox.drumVolume).toBe(0.35)
    expect(loaded.musicBox.selectedSong).toBe(2)
    expect(MusicBox.SONGS[loaded.musicBox.songOrder[0]!]!.key).toBe('birthday')
    expect(MusicBox.SONGS[loaded.musicBox.songOrder[11]!]!.key).toBe('baaBaa')
    expect(commands).toHaveLength(0)
  })

  it('keeps all 11 historically hidden songs hidden while making the additions available', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicBoxSongOrder: legacyOrder, musicBoxHiddenSongs: legacyOrder.map(() => true) }))
    const [loaded] = Main.init()
    expect(loaded.musicBox.songOrder).toEqual(migratedOrder)
    expect(loaded.musicBox.hiddenSongs).toEqual([...legacyOrder.map(() => true), ...appended.map(() => false)])
    expect(loaded.musicBox.songOrder.filter(index => !loaded.musicBox.hiddenSongs[index])).toEqual(appended)
    expect(loaded.musicBox.selectedSong).toBe(11)
  })

  it('imports, persists, exports, and reloads a legacy 11-song preference fixture', async () => {
    const legacy = JSON.stringify({ version: 1, settings: {
      language: 'ja', musicBoxSongOrder: legacyOrder, musicBoxHiddenSongs: legacyHidden, musicBoxDrumVolume: 0.4,
    } })
    const [imported, commands] = Main.update(createModel(), ImportedSettings({ data: legacy }))
    expect(imported.musicBox.songOrder).toEqual(migratedOrder)
    expect(imported.musicBox.hiddenSongs).toEqual(migratedHidden)
    expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
    const persist = commands[0]
    if (!persist) throw new Error('missing PersistSettings command')
    expect(await Effect.runPromise(persist.effect)).toEqual(SettingsPersisted())
    const [loaded] = Main.init()
    expect(loaded.musicBox.songOrder).toEqual(migratedOrder)
    expect(loaded.musicBox.hiddenSongs).toEqual(migratedHidden)
    expect(loaded.musicBox.drumVolume).toBe(0.4)

    const [exported, exportCommands] = Main.update(imported, ExportSettings())
    const data = JSON.parse(exported.exportData) as { version: number; settings: { musicBoxSongOrder: number[]; musicBoxHiddenSongs: boolean[] } }
    expect(data.version).toBe(1)
    expect(data.settings.musicBoxSongOrder).toEqual(migratedOrder)
    expect(data.settings.musicBoxHiddenSongs).toEqual(migratedHidden)
    expect(exportCommands).toHaveLength(0)
    localStorage.clear()
    Story.story(
      Main.update, Story.with(createModel()),
      Story.message(ImportedSettings({ data: exported.exportData })),
      Story.model(model => {
        expect(model.musicBox.songOrder).toEqual(migratedOrder)
        expect(model.musicBox.hiddenSongs).toEqual(migratedHidden)
        expect(model.musicBox.drumVolume).toBe(0.4)
      }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('preserves current song preferences when importing settings that omit them', () => {
    const base = createModel()
    const order = [...migratedOrder].reverse()
    const hidden = migratedHidden.map((_, index) => index === 1 || index === 19)
    Story.story(
      Main.update, Story.with({ ...base, musicBox: { ...base.musicBox, songOrder: order, hiddenSongs: hidden } }),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: { language: 'fr' } }) })),
      Story.model(model => {
        expect(model.language).toBe('fr')
        expect(model.musicBox.songOrder).toEqual(order)
        expect(model.musicBox.hiddenSongs).toEqual(hidden)
      }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('roundtrips reordered and hidden additions through export, import, persistence, and reload', async () => {
    const initial = createModel()
    const order = [20, 11, ...migratedOrder.filter(index => index !== 20 && index !== 11)]
    const hidden = migratedHidden.map((_, index) => index === 1 || index === 13 || index === 20)
    const customized = { ...initial, musicBox: { ...initial.musicBox, songOrder: order, hiddenSongs: hidden } }
    const [exported] = Main.update(customized, ExportSettings())
    const [imported, commands] = Main.update(createModel(), ImportedSettings({ data: exported.exportData }))
    expect(imported.musicBox.songOrder).toEqual(order)
    expect(imported.musicBox.hiddenSongs).toEqual(hidden)
    expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
    const persist = commands[0]
    if (!persist) throw new Error('missing PersistSettings command')
    expect(await Effect.runPromise(persist.effect)).toEqual(SettingsPersisted())
    const [loaded] = Main.init()
    expect(loaded.musicBox.songOrder).toEqual(order)
    expect(loaded.musicBox.hiddenSongs).toEqual(hidden)
    expect(MusicBox.SONGS[loaded.musicBox.songOrder[0]!]!.key).toBe('boPeep')
  })

  it('allows an explicit empty visibility list to show every song', () => {
    const base = createModel()
    Story.story(
      Main.update, Story.with({ ...base, musicBox: { ...base.musicBox, hiddenSongs: migratedHidden } }),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: { musicBoxHiddenSongs: [] } }) })),
      Story.model(model => { expect(model.musicBox.hiddenSongs).toEqual(MusicBox.SONGS.map(() => false)) }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('selects the first visible addition if an idle import hides the previously selected song', () => {
    Story.story(
      Main.update, Story.with(createModel()),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: {
        musicBoxSongOrder: legacyOrder, musicBoxHiddenSongs: legacyOrder.map(() => true),
      } }) })),
      Story.model(model => {
        expect(model.musicBox.selectedSong).toBe(11)
        expect(model.musicBox.hiddenSongs[model.musicBox.selectedSong]).toBe(false)
      }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('keeps a visible idle selection when importing a different order', () => {
    const initial = createModel()
    Story.story(
      Main.update, Story.with({ ...initial, musicBox: { ...initial.musicBox, selectedSong: 4 } }),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: { musicBoxSongOrder: migratedOrder } }) })),
      Story.model(model => { expect(model.musicBox.selectedSong).toBe(4) }),
      Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
    )
  })

  it('keeps the currently playing song during an import and selects a visible song once stopped', () => {
    const initial = createModel()
    Story.story(
      Main.update, Story.with({ ...initial, musicBox: { ...initial.musicBox, selectedSong: 0, isPlaying: true } }),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: {
        musicBoxSongOrder: legacyOrder, musicBoxHiddenSongs: legacyOrder.map(() => true),
      } }) })),
      Story.model(model => { expect(model.musicBox.selectedSong).toBe(0); expect(model.musicBox.isPlaying).toBe(true) }),
      Story.Command.resolveAll(resolveSettings),
      Story.message(MusicBox.Stop()),
      Story.model(model => {
        expect(model.musicBox.isPlaying).toBe(false)
        expect(model.musicBox.selectedSong).toBe(11)
        expect(model.musicBox.hiddenSongs[model.musicBox.selectedSong]).toBe(false)
      }),
      Story.Command.expectNone(),
    )
  })

  it.each(['load', 'import'])('restores visible defaults if %s hides the entire current catalogue', source => {
    const hidden = MusicBox.SONGS.map(() => true)
    if (source === 'load') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicBoxHiddenSongs: hidden }))
      const [loaded] = Main.init()
      expect(loaded.musicBox.hiddenSongs).toEqual(MusicBox.SONGS.map(() => false))
    } else {
      Story.story(
        Main.update, Story.with(createModel()),
        Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: { musicBoxHiddenSongs: hidden } }) })),
        Story.model(model => { expect(model.musicBox.hiddenSongs).toEqual(MusicBox.SONGS.map(() => false)) }),
        Story.Command.resolveAll(resolveSettings), Story.Command.expectNone(),
      )
    }
  })

  it('normalizes malformed numeric saved song indices without losing valid preferences', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ musicBoxSongOrder: [10, 10, MusicBox.SONGS.length, 2, -1, 0, 1.5], musicBoxHiddenSongs: legacyHidden }))
    const [loaded] = Main.init()
    expect(loaded.musicBox.songOrder).toEqual([10, 2, 0, 1, 3, 4, 5, 6, 7, 8, 9, ...appended])
    expect(loaded.musicBox.hiddenSongs).toEqual(migratedHidden)
    expect(new Set(loaded.musicBox.songOrder).size).toBe(MusicBox.SONGS.length)
  })

  it.each([
    { musicBoxSongOrder: ['10', 2] }, { musicBoxSongOrder: 'birthday' },
    { musicBoxHiddenSongs: [false, 'true'] }, { musicBoxHiddenSongs: null },
  ])('rejects malformed song preferences atomically: %j', malformed => {
    const initial = createModel()
    const base = { ...initial, language: 'ja' as const, muted: true,
      musicBox: { ...initial.musicBox, songOrder: migratedOrder, hiddenSongs: migratedHidden, drumVolume: 0.3 },
    }
    Story.story(
      Main.update, Story.with(base),
      Story.message(ImportedSettings({ data: JSON.stringify({ version: 1, settings: {
        language: 'fr', muted: false, musicBoxDrumVolume: 0.9, ...malformed,
      } }) })),
      Story.model(model => {
        expect(model.language).toBe(base.language)
        expect(model.muted).toBe(base.muted)
        expect(model.musicBox).toEqual(base.musicBox)
        expect(model.importExportMessage).toBe(t('settingsImportInvalid', base.language))
      }),
      Story.Command.expectNone(),
    )
  })
})

describe('settings persistence', () => {
  const settingsMessages: Array<{ label: string; msg: Main.Message; resolves?: ReadonlyArray<readonly [{ readonly name: string }, Main.Message]> }> = [
    { label: 'ClickedDarkMode', msg: ClickedDarkMode() },
    { label: 'SetLanguage', msg: SetLanguage({ value: 'fr' }) },
    { label: 'ToggleMute', msg: ToggleMute() },
    { label: 'ToggleVoiceLog', msg: ToggleVoiceLog() },
    { label: 'SetSpeechRate', msg: SetSpeechRate({ value: 1.2 }) },
    { label: 'SetSpeechPitch', msg: SetSpeechPitch({ value: 0.9 }) },
    { label: 'CounterSetDisplayMode', msg: Counter.SetDisplayMode({ value: 'both' }) },
    { label: 'FindItSetAnyWins', msg: FindIt.SetAnyWins({ value: true }) },
    { label: 'FindItSetVoiceMode', msg: FindIt.SetVoiceMode({ value: true }) },
    { label: 'FindItSetPairsMode', msg: FindIt.SetPairsMode({ value: true }) },
    { label: 'FindItSetEmojiPackEnabled', msg: FindIt.SetEmojiPackEnabled({ key: 'numbers', value: false }) },
    { label: 'BubblesSetSayColor', msg: Bubbles.SetSayColor({ value: true }) },
    { label: 'BubblesSetShapeMode', msg: Bubbles.SetShapeMode({ value: true }) },
    { label: 'DrawSetTopN', msg: Draw.SetTopN({ value: 7 }) },
    { label: 'DrawSetRecognitionMode', msg: Draw.SetRecognitionMode({ value: 'template' }) },
    { label: 'DrawSetTargetOrderMode', msg: Draw.SetTargetOrderMode({ value: 'ordered' }) },
    { label: 'DrawSetFreeMode', msg: Draw.SetFreeMode({ value: true }) },
    { label: 'DrawSetIncludeSingle', msg: Draw.SetIncludeSingle({ value: false }) },
    { label: 'DrawSetIncludePairs', msg: Draw.SetIncludePairs({ value: false }) },
    { label: 'DrawSetIncludeNumbers', msg: Draw.SetIncludeNumbers({ value: false }) },
    { label: 'DrawSetIncludeLetters', msg: Draw.SetIncludeLetters({ value: false }) },
    {
      label: 'MemorySetEmojiPackEnabled',
      msg: Memory.SetEmojiPackEnabled({ key: 'numbers', value: false }),
      resolves: [
        [{ name: 'MemoryOpeningReveal' }, Memory.BeginClosing({ token: 1 })],
        [{ name: 'MemoryOpeningFlip' }, Memory.PreviewFinished({ token: 1 })],
      ],
    },
    { label: 'RpsSetGigaChad', msg: Rps.SetGigaChad({ value: true }) },
    { label: 'MagneticBlocksSetBreakSpeed', msg: MagneticBlocks.SetBreakSpeed({ value: 875 }) },
    { label: 'TalkingKeyboardSetWordPackEnabled', msg: TalkingKeyboard.SetWordPackEnabled({ key: 'animals', value: false }) },
    { label: 'MusicBoxSetDrumVolume', msg: MusicBox.SetDrumVolume({ value: 0.35 }) },
    { label: 'MusicBoxSetAccompanimentStyle', msg: MusicBox.SetAccompanimentStyle({ value: 'arpeggio' }) },
    { label: 'MusicBoxSetAccompanimentVolume', msg: MusicBox.SetAccompanimentVolume({ value: 0.35 }) },
    { label: 'MusicBoxToggleSongVisibility', msg: MusicBox.ToggleSongVisibility({ index: 1 }) },
    { label: 'MusicBoxSongDroppedOn', msg: MusicBox.SongDroppedOn({ index: 1 }) },
    { label: 'LandingSettingsDroppedOn', msg: LandingSettingsDroppedOn({ index: 1 }) },
    { label: 'LandingToggleGameVisibility', msg: LandingToggleGameVisibility({ index: 1 }) },
  ]

  const nonSettingsMessages: Array<{ label: string; msg: Main.Message; resolves?: ReadonlyArray<readonly [{ readonly name: string }, Main.Message]> }> = [
    { label: 'ClickedLanding', msg: ClickedLanding() },
    { label: 'ClickedCounter', msg: ClickedCounter() },
    { label: 'ClickedFindIt', msg: ClickedFindIt() },
    { label: 'ClickedBubbles', msg: ClickedBubbles() },
    { label: 'ClickedBubbles3d', msg: ClickedBubbles3d() },
    { label: 'Bubbles3dClickedPop', msg: Bubbles3d.ClickedPop({ id: 0, revision: 0 }) },
    { label: 'Bubbles3dCreatedBubble', msg: Bubbles3d.CreatedBubble({ shape: 'sphere', color: '#FF4757', duration: 0, revision: 0, creationId: 0 }), resolves: [resolveBubbles3dChime, resolveBubbles3dSpeak] },
    { label: 'Bubbles3dSelectedShape', msg: Bubbles3d.SelectedShape({ shape: 'cube' }) },
    { label: 'Bubbles3dNextShapePage', msg: Bubbles3d.NextShapePage() },
    { label: 'Bubbles3dClickedClear', msg: Bubbles3d.ClickedClear() },
    { label: 'Bubbles3dClearBubble', msg: Bubbles3d.ClearBubble({ id: 0, revision: 0, token: 0 }) },
    { label: 'Bubbles3dClearCompleted', msg: Bubbles3d.ClearCompleted({ revision: 0, token: 0 }) },
    { label: 'Bubbles3dRendererReady', msg: Bubbles3d.RendererReady({ revision: 0 }) },
    { label: 'Bubbles3dRendererFailed', msg: Bubbles3d.RendererFailed({ revision: 0 }) },
    { label: 'Bubbles3dSoundPlayed', msg: Bubbles3d.SoundPlayed() },
    { label: 'ClickedHandwriting', msg: ClickedHandwriting() },
    { label: 'ClickedChineseHandwriting', msg: ClickedChineseHandwriting() },
    { label: 'ChineseHandwritingNextTarget', msg: ChineseHandwriting.NextTarget() },
    { label: 'ChineseHandwritingRestarted', msg: ChineseHandwriting.Restarted() },
    { label: 'ClickedDotShapes', msg: ClickedDotShapes() },
    { label: 'ClickedPicnicBasket', msg: ClickedPicnicBasket(), resolves: [[{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: 0, token: 1 })]] },
    { label: 'PicnicBasketEntered', msg: PicnicBasket.Entered() },
    { label: 'PicnicBasketPickFood', msg: PicnicBasket.PickFood({ food: 'apple', round: 0, token: 0 }) },
    { label: 'PicnicBasketFoodLanded', msg: PicnicBasket.FoodLanded({ round: 0, token: 0 }) },
    { label: 'PicnicBasketOrderRefreshReady', msg: PicnicBasket.OrderRefreshReady({ round: 0, token: 0 }) },
    { label: 'PicnicBasketBasketArrived', msg: PicnicBasket.BasketArrived({ round: 0, token: 0 }) },
    { label: 'PicnicBasketSetLength', msg: PicnicBasket.SetLength({ length: 2 }) },
    { label: 'PicnicBasketSetRemember', msg: PicnicBasket.SetRemember({ remember: false }) },
    { label: 'PicnicBasketRepeatOrder', msg: PicnicBasket.RepeatOrder({ round: 0, token: 0 }) },
    { label: 'PicnicBasketFeedbackFinished', msg: PicnicBasket.FeedbackFinished({ round: 0, token: 0 }) },
    { label: 'ClickedShapeMatch', msg: ClickedShapeMatch(), resolves: [[{ name: 'ShapeMatchFeedback' }, ShapeMatch.FeedbackFinished({ round: 0, token: 1 })]] },
    { label: 'ShapeMatchPickHome', msg: ShapeMatch.PickHome({ index: initialShapeMatchHome, round: 0, token: 0 }) },
    { label: 'ShapeMatchSetMode', msg: ShapeMatch.SetMode({ mode: 'simple' }) },
    { label: 'ShapeMatchMoveFinished', msg: ShapeMatch.MoveFinished({ round: 0, token: 0 }) },
    { label: 'ShapeMatchReplacementReady', msg: ShapeMatch.ReplacementReady({ round: 0, token: 0 }) },
    { label: 'ShapeMatchEntered', msg: ShapeMatch.Entered() },
    { label: 'ShapeMatchFeedbackFinished', msg: ShapeMatch.FeedbackFinished({ round: 0, token: 0 }) },
    { label: 'DotShapesContactStarted', msg: DotShapes.ContactStarted({ id: 0, x: 20, y: 30, dotId: null, revision: 0 }) },
    { label: 'DotShapesContactMoved', msg: DotShapes.ContactMoved({ id: 0, x: 25, y: 35, revision: 0 }) },
    { label: 'DotShapesContactEnded', msg: DotShapes.ContactEnded({ id: 0, x: 25, y: 35, moved: false, revision: 0 }) },
    { label: 'DotShapesContactCancelled', msg: DotShapes.ContactCancelled({ id: 0, revision: 0 }) },
    { label: 'DotShapesKeyboardPressed', msg: DotShapes.KeyboardPressed({ key: 'Enter', dotId: null, shift: false, revision: 0 }) },
    { label: 'DotShapesUndo', msg: DotShapes.Undo() },
    { label: 'DotShapesClear', msg: DotShapes.Clear() },
    { label: 'DotShapesSoundPlayed', msg: DotShapes.SoundPlayed() },
    { label: 'HandwritingSetMode', msg: Handwriting.SetMode({ mode: 'words' }) },
    { label: 'HandwritingSetCase', msg: Handwriting.SetCase({ letterCase: 'lower' }) },
    { label: 'HandwritingSetStyle', msg: Handwriting.SetStyle({ style: 'cursive' }) },
    { label: 'HandwritingSelectedTarget', msg: Handwriting.SelectedTarget({ index: 1 }) },
    { label: 'HandwritingNextTarget', msg: Handwriting.NextTarget() },
    { label: 'HandwritingPreviousTarget', msg: Handwriting.PreviousTarget() },
    { label: 'HandwritingNextTargetPage', msg: Handwriting.NextTargetPage() },
    { label: 'HandwritingRandomTarget', msg: Handwriting.RandomTarget(), resolves: [[{ name: 'HandwritingChooseRandomTarget' }, Handwriting.RandomTargetSelected({ index: 1, revision: 0, request: 1 })]] },
    { label: 'HandwritingRandomTargetSelected', msg: Handwriting.RandomTargetSelected({ index: 1, revision: 0, request: 1 }) },
    { label: 'HandwritingTargetSpoken', msg: Handwriting.TargetSpoken() },
    { label: 'HandwritingRestarted', msg: Handwriting.Restarted() },
    { label: 'HandwritingPenStarted', msg: Handwriting.PenStarted({ id: 0, x: 20, y: 120, revision: 0 }) },
    { label: 'HandwritingPenMoved', msg: Handwriting.PenMoved({ id: 0, points: [{ x: 25, y: 105 }], revision: 0 }) },
    { label: 'HandwritingPenEnded', msg: Handwriting.PenEnded({ id: 0, revision: 0 }) },
    { label: 'HandwritingPenCancelled', msg: Handwriting.PenCancelled({ id: 0, revision: 0 }) },
    { label: 'HandwritingKeyboardPressed', msg: Handwriting.KeyboardPressed({ key: 'ArrowUp', revision: 0 }) },
    { label: 'HandwritingKeyboardLifted', msg: Handwriting.KeyboardLifted({ revision: 0 }) },
    { label: 'HandwritingSoundPlayed', msg: Handwriting.SoundPlayed() },
    { label: 'ClickedMemory', msg: ClickedMemory() },
    { label: 'ClickedGrowingNumbers', msg: ClickedGrowingNumbers() },
    { label: 'ClickedShapeWorkshop', msg: ClickedShapeWorkshop(), resolves: [
      [{ name: 'ShapeWorkshopShuffleDeck' }, ShapeWorkshop.Shuffled({ revision: 1, seed: 93 })],
    ] },
    {
      label: 'GrowingNumbersChooseGrowth',
      msg: GrowingNumbers.ChooseGrowth({ amount: 1 }),
    },
    {
      label: 'GrowingNumbersRevealNext',
      msg: GrowingNumbers.RevealNext(),
    },
    {
      label: 'ShapeWorkshopTapPiece',
      msg: ShapeWorkshop.TapPiece({ index: 0 }),
    },
    { label: 'CounterPointerDown', msg: Counter.PointerDown({ timeStamp: 0, button: 'inc' }) },
    { label: 'CounterPressCancelled', msg: Counter.PressCancelled({ pointerId: 1 }) },
    { label: 'FindItClickedCell', msg: FindIt.ClickedCell({ id: 0 }) },
    { label: 'BubblesClickedPop', msg: Bubbles.ClickedPop({ id: 0 }) },
    { label: 'MemoryClickedCard', msg: Memory.ClickedCard({ id: 0 }) },
    { label: 'CounterSetTiltGravity', msg: Counter.SetTiltGravity({ value: true }) },
    { label: 'BubblesClickedColor', msg: Bubbles.ClickedColor({ color: 'rainbow', duration: 500 }), resolves: [resolveBubblesChime, resolveBubblesSpeak] },
    { label: 'BubblesSetRainbowMode', msg: Bubbles.SetRainbowMode({ value: true }) },
    { label: 'BubblesNextShapePage', msg: Bubbles.NextShapePage() },
    { label: 'MusicBoxNoteOn', msg: MusicBox.NoteOn({ pitch: 'C4' }) },
    { label: 'MusicBoxSetBottomPanelMode', msg: MusicBox.SetBottomPanelMode({ value: 'drums' }) },
    { label: 'MusicBoxDrumPadHit', msg: MusicBox.DrumPadHit({ kind: 'kick' }) },
    { label: 'MagneticBlocksSpawn', msg: MagneticBlocks.SpawnBlocks() },
    { label: 'MagneticBlocksRemove', msg: MagneticBlocks.RemoveBlock() },
    { label: 'MagneticBlocksCenterView', msg: MagneticBlocks.CenterView() },
    { label: 'MagneticBlocksZoomView', msg: MagneticBlocks.ZoomView({ direction: 'in' }) },
    { label: 'TalkingKeyboardAskQuestion', msg: TalkingKeyboard.AskQuestion(), resolves: [[{ name: 'Speak' }, TalkingKeyboard.SoundPlayed()]] },
  ]

  it('keeps the persisted message tag list aligned with persistence tests', () => {
    expect(Main.PERSISTED_SETTINGS_MESSAGE_TAGS).toEqual(settingsMessages.map(({ msg }) => msg._tag))
  })

  for (const { label, msg, resolves } of settingsMessages) {
    it(`persists settings on ${label}`, () => {
      expect(Main.shouldPersistSettings(msg)).toBe(true)
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(msg),
        Story.Command.resolveAll(...(resolves ?? []), resolveSettings),
        Story.Command.expectNone(),
      )
    })
  }

  for (const { label, msg, resolves } of nonSettingsMessages) {
    it(`does not persist settings on ${label}`, () => {
      expect(Main.shouldPersistSettings(msg)).toBe(false)
      if (resolves) {
        Story.story(
          Main.update,
          Story.with(createModel()),
          Story.message(msg),
          Story.Command.resolveAll(...resolves),
          Story.Command.expectNone(),
        )
      } else {
        Story.story(
          Main.update,
          Story.with(createModel()),
          Story.message(msg),
          Story.Command.expectNone(),
        )
      }
    })
  }
})

describe('Picnic Basket integration', () => {
  // User input and navigation can arrive while an animation command is pending.
  const whilePending = (message: Main.Message) => (simulation: Story.StorySimulation<Main.Model, Main.Message>) => {
    expect(simulation.commands.length).toBeGreaterThan(0)
    const [model, commands] = Main.update(simulation.model, message)
    return { ...simulation, model, commands: [...simulation.commands, ...commands] }
  }

  it('opens with localized titles, three foods and memory clues while retaining its initialized menu', () => {
    for (const language of Object.keys(translations) as Array<keyof typeof translations>) {
      const initial = { ...createModel(), language, muted: true }
      const [opened, commands] = Main.update(initial, ClickedPicnicBasket())
      expect(opened.page._tag).toBe('PagePicnicBasket')
      expect(opened.picnicBasket).toEqual({ ...PicnicBasket.init(), token: 1 })
      expect(opened.picnicBasket.choices).toBe(initial.picnicBasket.choices)
      expect(opened.picnicBasket.order).toBe(initial.picnicBasket.order)
      expect(Main.view(opened).title).toBe(t('pageTitlePicnicBasket', language))
      expect(commands).toEqual([])
      expect(Main.update(opened, ClickedPicnicBasket())).toEqual([opened, []])
    }
  })

  it.each([2, 3] as const)('continues through forty %s-food orders and resolves every move, celebration, arrival and announcement', length => {
    let current = { ...createModel(), muted: false }
    Story.story(
      Main.update, Story.with(current), Story.message(ClickedPicnicBasket()),
      Story.Command.resolveAll([{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: 0, token: 1 })]),
      ...(length === 2 ? [
        Story.message(PicnicBasket.SetLength({ length: 2 })),
        Story.Command.resolveAll([{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: 1, token: 2 })]),
      ] : []),
      Story.model(model => { current = model }), Story.Command.expectNone(),
    )
    const startingRound = current.picnicBasket.round
    for (let turn = 0; turn < 40; turn++) {
      for (let step = 0; step < length; step++) {
        const before = current.picnicBasket
        const receipt = { round: before.round, token: before.token + 1 }
        const finalFood = step === length - 1
        Story.story(
          Main.update, Story.with(current),
          Story.message(PicnicBasket.PickFood({ food: before.order[step]!, round: before.round, token: before.token })),
          Story.model(model => {
            expect(model.picnicBasket).toMatchObject({ status: 'moving', step, token: receipt.token })
            expect(model.picnicBasket.order).toEqual(before.order)
          }),
          Story.Command.expectExact({ name: 'PicnicBasketMoveFood' }),
          Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded(receipt)]),
          ...(finalFood ? [
            Story.model((model: Main.Model) => { expect(model.picnicBasket).toMatchObject({ status: 'complete', step: length }) }),
            Story.Command.expectExact({ name: 'PicnicBasketRefreshAfterOrder' }),
            Story.Command.resolveAll([{ name: 'PicnicBasketRefreshAfterOrder' }, PicnicBasket.OrderRefreshReady(receipt)]),
            Story.model((model: Main.Model) => {
              expect(model.picnicBasket).toMatchObject({ status: 'arriving', step: 0, round: before.round + 1, token: receipt.token + 1, clue: true, feedbackPending: false })
              expect(model.picnicBasket.rngSeed).not.toBe(before.rngSeed)
            }),
            Story.Command.expectExact({ name: 'PicnicBasketArrive' }),
            Story.Command.resolveAll([{ name: 'PicnicBasketArrive' }, PicnicBasket.BasketArrived({ round: before.round + 1, token: receipt.token + 1 })]),
            Story.model((model: Main.Model) => { expect(model.picnicBasket).toMatchObject({ status: 'packing', step: 0, feedbackPending: true }) }),
            Story.Command.resolveAll([{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: before.round + 1, token: receipt.token + 1 })]),
          ] : [
            Story.model((model: Main.Model) => { expect(model.picnicBasket).toMatchObject({ status: 'packing', step: step + 1, clue: false }) }),
            Story.Command.resolveAll([{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished(receipt)]),
          ]),
          Story.model(model => {
            expect(model.picnicBasket.feedbackPending).toBe(false)
            expect(model.picnicBasket.choices).toHaveLength(6)
            expect(new Set(model.picnicBasket.choices).size).toBe(6)
            expect(model.picnicBasket.order).toHaveLength(length)
            expect(new Set(model.picnicBasket.order).size).toBe(length)
            expect(model.picnicBasket.order.every(food => model.picnicBasket.choices.includes(food))).toBe(true)
            current = model
          }), Story.Command.expectNone(),
        )
      }
    }
    expect(current.picnicBasket.round).toBe(startingRound + 40)
    expect(current.picnicBasket).toMatchObject({ step: 0, status: 'packing' })
  })

  it.each([false, true])('forwards root mute to entry and per-food feedback without delaying packing: %s', muted => {
    const food = PicnicBasket.init().order[0]!
    Story.story(
      Main.update, Story.with({ ...createModel(), muted }), Story.message(ClickedPicnicBasket()),
      Story.model(model => { expect(model.picnicBasket.feedbackPending).toBe(!muted) }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll([{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: 0, token: 1 })]),
      Story.message(PicnicBasket.PickFood({ food, round: 0, token: 1 })),
      Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
      Story.model(model => { expect(model.picnicBasket).toMatchObject({ step: 1, status: 'packing', feedbackPending: !muted }) }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll([{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: 0, token: 2 })]),
      Story.Command.expectNone(),
    )
  })

  it('passes root language, mute, rate and pitch to entry and food selection', () => {
    const base = { ...createModel(), language: 'fr' as const, muted: true, speechRate: 1.4, speechPitch: 1.8 }
    const delegated = vi.spyOn(PicnicBasket, 'update')
    try {
      const [opened] = Main.update(base, ClickedPicnicBasket())
      expect(delegated).toHaveBeenCalledWith(base.picnicBasket, PicnicBasket.Entered(), 'fr', true, { rate: 1.4, pitch: 1.8, lang: 'fr' }, undefined)
      const message = PicnicBasket.PickFood({ food: opened.picnicBasket.order[0]!, round: 0, token: 1 })
      const [moving, commands] = Main.update(opened, message)
      expect(delegated).toHaveBeenLastCalledWith(opened.picnicBasket, message, 'fr', true, { rate: 1.4, pitch: 1.8, lang: 'fr' }, undefined)
      expect(moving.picnicBasket.status).toBe('moving')
      expect(commands.map(command => command.name)).toEqual(['PicnicBasketMoveFood'])
    } finally {
      delegated.mockRestore()
    }
  })

  it.each([false, true])('announces the full localized order on entry with root speech preferences (landing card: %s)', async fromLanding => {
    await withSpeechMock(async spoken => {
      const index = LANDING_GAMES.findIndex(game => game.title === 'picnicBasketTitle')
      const message = fromLanding ? ClickedLandingGame({ index }) : ClickedPicnicBasket()
      const [opened, commands] = Main.update({ ...createModel(), language: 'fr', speechRate: 1.4, speechPitch: 1.8 }, message)
      const card = document.createElement('div')
      card.className = 'picnic-basket-card'
      card.dataset.picnicRound = String(opened.picnicBasket.round)
      card.dataset.picnicToken = String(opened.picnicBasket.token)
      document.body.append(card)
      try {
        expect(commands.map(command => command.name)).toEqual(['PicnicBasketFeedback'])
        const command = commands[0]
        if (!command) throw new Error('missing PicnicBasketFeedback command')
        const result = await Effect.runPromise(command.effect)
        expect(result).toEqual(PicnicBasket.FeedbackFinished({ round: 0, token: 1 }))
        expect(Main.update(opened, result)[0].picnicBasket.feedbackPending).toBe(false)
        const order = PicnicBasket.remainingOrderText(opened.picnicBasket, 'fr')
        const text = fromLanding ? `${t('picnicBasketTitle', 'fr')}. ${order}` : order
        expect(spoken).toEqual([{ text, rate: 1.4, pitch: 1.8, lang: 'fr' }])
      } finally {
        card.remove()
      }
    })
  })

  it('keeps packed foods and their order when picture clues change, and repeats only the remainder', () => {
    const food = PicnicBasket.init().order[0]!
    let current = { ...createModel(), muted: true }
    Story.story(
      Main.update, Story.with(current), Story.message(ClickedPicnicBasket()),
      Story.message(PicnicBasket.PickFood({ food, round: 0, token: 1 })),
      Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
      Story.model(model => { expect(model.picnicBasket).toMatchObject({ step: 1, clue: false }); current = model }),
      Story.message(PicnicBasket.SetRemember({ remember: false })),
      Story.model(model => { expect(model.picnicBasket).toMatchObject({ step: 1, remember: false, clue: true }) }),
      Story.message(PicnicBasket.SetRemember({ remember: true })),
      Story.model(model => { expect(model.picnicBasket).toMatchObject({ step: 1, remember: true, clue: false }) }),
      Story.message(PicnicBasket.RepeatOrder({ round: 0, token: 4 })),
      Story.model(model => {
        expect(model.picnicBasket).toMatchObject({ step: 1, clue: true, token: 5 })
        expect(model.picnicBasket.order).toEqual(current.picnicBasket.order)
        const names = model.picnicBasket.order.slice(1).map(id => t(PicnicBasket.FOODS.find(item => item.id === id)!.labelKey, 'en'))
        expect(PicnicBasket.remainingOrderText(model.picnicBasket, 'en')).toBe(tf('picnicBasketOrder', 'en', names[0]!, names[1]!, ''))
      }), Story.Command.expectNone(),
    )
  })

  it.each(['moving', 'complete'] as const)('settles %s packing on navigation and rejects late or off-page results', phase => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedPicnicBasket())
    const child = { ...opened.picnicBasket, step: phase === 'complete' ? 2 : 0 }
    const initial = { ...opened, picnicBasket: child }
    let departed = child
    Story.story(
      Main.update, Story.with(initial),
      Story.message(PicnicBasket.PickFood({ food: child.order[child.step]!, round: 0, token: 1 })),
      ...(phase === 'complete' ? [Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })])] : []),
      whilePending(ClickedLanding()),
      Story.model(model => {
        expect(model.page._tag).toBe('PageLanding')
        expect(model.picnicBasket).toMatchObject({ status: 'packing', step: phase === 'complete' ? 0 : 1, round: phase === 'complete' ? 1 : 0, token: 3, feedbackPending: false })
        departed = model.picnicBasket
      }),
      phase === 'complete'
        ? Story.Command.resolveAll([{ name: 'PicnicBasketRefreshAfterOrder' }, PicnicBasket.OrderRefreshReady({ round: 0, token: 2 })])
        : Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
      ...[
        PicnicBasket.Entered(), PicnicBasket.PickFood({ food: child.order[0]!, round: 0, token: 3 }),
        PicnicBasket.FoodLanded({ round: 0, token: 3 }), PicnicBasket.OrderRefreshReady({ round: 0, token: 3 }),
        PicnicBasket.BasketArrived({ round: 0, token: 3 }),
        PicnicBasket.SetLength({ length: 2 }), PicnicBasket.SetRemember({ remember: false }),
        PicnicBasket.RepeatOrder({ round: 0, token: 3 }), PicnicBasket.FeedbackFinished({ round: 0, token: 3 }),
      ].map(message => Story.message(message)),
      Story.model(model => { expect(model.picnicBasket).toEqual(departed) }),
      Story.message(ClickedPicnicBasket()),
      Story.model(model => { expect(model.picnicBasket).toEqual({ ...departed, token: 4 }) }),
      Story.message(PicnicBasket.FoodLanded({ round: 0, token: 2 })),
      Story.message(PicnicBasket.OrderRefreshReady({ round: 0, token: 2 })),
      Story.message(PicnicBasket.BasketArrived({ round: 0, token: 2 })),
      Story.message(PicnicBasket.FeedbackFinished({ round: 0, token: 2 })),
      Story.model(model => { expect(model.picnicBasket).toEqual({ ...departed, token: 4 }) }), Story.Command.expectNone(),
    )
  })

  it('invalidates pending entry feedback when the root sound or language settings change', () => {
    for (const message of [ToggleMute(), SetLanguage({ value: 'fr' }), SetSpeechRate({ value: 1.4 }), SetSpeechPitch({ value: 1.8 })]) {
      Story.story(
        Main.update, Story.with(createModel()), Story.message(ClickedPicnicBasket()),
        Story.model(model => { expect(model.picnicBasket.feedbackPending).toBe(true) }),
        whilePending(message),
        Story.model(model => { expect(model.picnicBasket).toMatchObject({ token: 2, feedbackPending: false }) }),
        Story.Command.resolveAll(
          [{ name: 'PicnicBasketFeedback' }, PicnicBasket.FeedbackFinished({ round: 0, token: 1 })], resolveSettings,
        ),
        Story.model(model => { expect(model.picnicBasket).toMatchObject({ token: 2, feedbackPending: false, step: 0 }) }),
        Story.Command.expectNone(),
      )
    }
  })

  it('keeps the fresh basket locked until arrival finishes and ignores stale or duplicate arrival receipts', () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedPicnicBasket())
    const ready = { ...opened, picnicBasket: { ...opened.picnicBasket, step: 2 } }
    let arriving = ready.picnicBasket
    Story.story(
      Main.update, Story.with(ready),
      Story.message(PicnicBasket.PickFood({ food: ready.picnicBasket.order[2]!, round: 0, token: 1 })),
      Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
      Story.Command.resolveAll([{ name: 'PicnicBasketRefreshAfterOrder' }, PicnicBasket.OrderRefreshReady({ round: 0, token: 2 })]),
      Story.model(model => {
        arriving = model.picnicBasket
        expect(arriving).toMatchObject({ status: 'arriving', round: 1, token: 3, step: 0, feedbackPending: false })
      }),
      (simulation: Story.StorySimulation<Main.Model, Main.Message>) => whilePending(PicnicBasket.PickFood({ food: simulation.model.picnicBasket.order[0]!, round: 1, token: 3 }))(simulation),
      whilePending(PicnicBasket.RepeatOrder({ round: 1, token: 3 })),
      whilePending(PicnicBasket.Entered()),
      whilePending(PicnicBasket.FoodLanded({ round: 1, token: 3 })),
      whilePending(PicnicBasket.OrderRefreshReady({ round: 1, token: 3 })),
      whilePending(PicnicBasket.BasketArrived({ round: 0, token: 2 })),
      whilePending(PicnicBasket.BasketArrived({ round: 1, token: 2 })),
      Story.model(model => { expect(model.picnicBasket).toEqual(arriving) }),
      Story.Command.expectExact({ name: 'PicnicBasketArrive' }),
      Story.Command.resolveAll([{ name: 'PicnicBasketArrive' }, PicnicBasket.BasketArrived({ round: 1, token: 3 })]),
      Story.model(model => { expect(model.picnicBasket).toEqual({ ...arriving, status: 'packing' }) }),
      Story.message(PicnicBasket.BasketArrived({ round: 1, token: 3 })),
      Story.model(model => { expect(model.picnicBasket).toEqual({ ...arriving, status: 'packing' }) }),
      Story.Command.expectNone(),
    )
  })

  it('settles an arriving basket on navigation without generating another order or accepting its late receipt', () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedPicnicBasket())
    const ready = { ...opened, picnicBasket: { ...opened.picnicBasket, step: 2 } }
    let arriving = ready.picnicBasket
    let departed = ready.picnicBasket
    Story.story(
      Main.update, Story.with(ready),
      Story.message(PicnicBasket.PickFood({ food: ready.picnicBasket.order[2]!, round: 0, token: 1 })),
      Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
      Story.Command.resolveAll([{ name: 'PicnicBasketRefreshAfterOrder' }, PicnicBasket.OrderRefreshReady({ round: 0, token: 2 })]),
      Story.model(model => { arriving = model.picnicBasket }),
      whilePending(ClickedLanding()),
      Story.model(model => {
        expect(model.page._tag).toBe('PageLanding')
        departed = model.picnicBasket
        expect(departed).toEqual({ ...arriving, status: 'packing', token: 4 })
        expect(departed.order).toBe(arriving.order)
        expect(departed.choices).toBe(arriving.choices)
      }),
      Story.Command.resolveAll([{ name: 'PicnicBasketArrive' }, PicnicBasket.BasketArrived({ round: 1, token: 3 })]),
      Story.message(PicnicBasket.BasketArrived({ round: 1, token: 4 })),
      Story.model(model => { expect(model.picnicBasket).toEqual(departed) }),
      Story.message(ClickedPicnicBasket()),
      Story.message(PicnicBasket.BasketArrived({ round: 1, token: 3 })),
      Story.model(model => { expect(model.picnicBasket).toEqual({ ...departed, token: 5 }) }),
      Story.Command.expectNone(),
    )
  })

  it('invalidates basket arrival when the root sound or language settings change while preserving the fresh order', () => {
    for (const message of [ToggleMute(), SetLanguage({ value: 'fr' }), SetSpeechRate({ value: 1.4 }), SetSpeechPitch({ value: 1.8 })]) {
      const [opened] = Main.update({ ...createModel(), muted: true }, ClickedPicnicBasket())
      const ready = { ...opened, muted: false, picnicBasket: { ...opened.picnicBasket, step: 2 } }
      let arriving = ready.picnicBasket
      Story.story(
        Main.update, Story.with(ready),
        Story.message(PicnicBasket.PickFood({ food: ready.picnicBasket.order[2]!, round: 0, token: 1 })),
        Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
        Story.Command.resolveAll([{ name: 'PicnicBasketRefreshAfterOrder' }, PicnicBasket.OrderRefreshReady({ round: 0, token: 2 })]),
        Story.model(model => { arriving = model.picnicBasket }),
        whilePending(message),
        Story.model(model => {
          expect(model.picnicBasket).toEqual({ ...arriving, status: 'packing', token: 4, feedbackPending: false })
          expect(model.picnicBasket.order).toBe(arriving.order)
          expect(model.picnicBasket.choices).toBe(arriving.choices)
        }),
        Story.Command.resolveAll(
          [{ name: 'PicnicBasketArrive' }, PicnicBasket.BasketArrived({ round: 1, token: 3 })], resolveSettings,
        ),
        Story.model(model => { expect(model.picnicBasket).toEqual({ ...arriving, status: 'packing', token: 4, feedbackPending: false }) }),
        Story.Command.expectNone(),
      )
    }
  })

  it('rejects stale, duplicate and malformed food inputs and invalidates a flight when order size changes', () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedPicnicBasket())
    const before = opened.picnicBasket
    const malformed = [
      { _tag: 'PicnicBasketPickFood', food: 'unknown', round: 0, token: 1 },
      { _tag: 'PicnicBasketPickFood', food: PicnicBasket.FOODS.find(food => !before.choices.includes(food.id))!.id, round: 0, token: 1 },
      { _tag: 'PicnicBasketPickFood', food: before.order[0]!, round: NaN, token: 1 },
      { _tag: 'PicnicBasketPickFood', food: before.order[0]!, round: 0, token: -1 },
      { _tag: 'PicnicBasketPickFood', food: before.order[0]!, round: 1, token: 1 },
      { _tag: 'PicnicBasketSetLength', length: 4 }, { _tag: 'PicnicBasketSetRemember', remember: 'yes' },
    ]
    for (const message of malformed) expect(Main.update(opened, message as Main.Message)).toEqual([opened, []])
    Story.story(
      Main.update, Story.with(opened),
      Story.message(PicnicBasket.PickFood({ food: before.order[0]!, round: 0, token: 1 })),
      whilePending(PicnicBasket.PickFood({ food: before.order[0]!, round: 0, token: 1 })),
      whilePending(PicnicBasket.RepeatOrder({ round: 0, token: 2 })),
      Story.Command.expectExact({ name: 'PicnicBasketMoveFood' }),
      whilePending(PicnicBasket.SetLength({ length: 2 })),
      Story.model(model => { expect(model.picnicBasket).toMatchObject({ status: 'packing', length: 2, step: 0, round: 1, token: 3 }) }),
      Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 0, token: 2 })]),
      Story.model(model => { expect(model.picnicBasket).toMatchObject({ status: 'packing', length: 2, step: 0, round: 1, token: 3 }) }),
      Story.Command.expectNone(),
    )
  })

  it('keeps Picnic Basket play and clue settings transient through export, persistence and reload', async () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedPicnicBasket())
    let played = opened
    Story.story(
      Main.update, Story.with(opened),
      Story.message(PicnicBasket.SetLength({ length: 2 })),
      Story.message(PicnicBasket.SetRemember({ remember: false })),
      (simulation: Story.StorySimulation<Main.Model, Main.Message>) => {
        const child = simulation.model.picnicBasket
        return Story.message(PicnicBasket.PickFood({ food: child.order[0]!, round: child.round, token: child.token }))(simulation)
      },
      Story.Command.resolveAll([{ name: 'PicnicBasketMoveFood' }, PicnicBasket.FoodLanded({ round: 1, token: 4 })]),
      Story.model(model => { played = model }), Story.Command.expectNone(),
    )
    const [exported, exportCommands] = Main.update(played, ExportSettings())
    expect(JSON.parse(exported.exportData).settings).not.toHaveProperty('picnicBasket')
    expect(exportCommands).toEqual([])
    const [customized, commands] = Main.update(played, SetLanguage({ value: 'ja' }))
    expect(customized.picnicBasket).toMatchObject({ step: 1, remember: false, length: 2 })
    expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
    const command = commands[0]
    if (!command) throw new Error('missing PersistSettings command')
    expect(await Effect.runPromise(command.effect)).toEqual(SettingsPersisted())
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>
    expect(Object.keys(stored).some(key => key.startsWith('picnicBasket'))).toBe(false)
    const [loaded] = Main.init()
    expect(loaded.language).toBe('ja')
    expect(loaded.picnicBasket).toEqual(PicnicBasket.init())
  })
})

describe('Main', () => {
  it('opens Shape Match with a localized title and retains its initialized cards', () => {
    for (const language of Object.keys(translations) as Array<keyof typeof translations>) {
      const initial = { ...createModel(), language, muted: true }
      const [opened, commands] = Main.update(initial, ClickedShapeMatch())
      expect(opened.page._tag).toBe('PageShapeMatch')
      expect(opened.shapeMatch).toEqual({ ...ShapeMatch.init(), token: 1 })
      expect(opened.shapeMatch.homes).toBe(initial.shapeMatch.homes)
      expect(Main.view(opened).title).toBe(t('pageTitleShapeMatch', language))
      expect(commands).toEqual([])
      const [reopened, repeatedCommands] = Main.update(opened, ClickedShapeMatch())
      expect(reopened).toEqual(opened)
      expect(repeatedCommands).toEqual([])
    }
  })

  it.each(['simple', 'pairs'] as const)('continues through 120 %s matches, replacing only the matched card', mode => {
    const initial = createModel()
    let current = Main.update({ ...initial, muted: true }, ClickedShapeMatch())[0]
    if (mode === 'simple') {
      const [simple, commands] = Main.update(current, ShapeMatch.SetMode({ mode: 'simple' }))
      expect(commands).toEqual([])
      current = simple
    }
    for (let turn = 0; turn < 120; turn++) {
      const before = current.shapeMatch
      const result = { round: before.round, token: before.token + 1 }
      Story.story(
        Main.update, Story.with(current),
        Story.message(ShapeMatch.PickHome({ index: before.targetIndex, round: before.round, token: before.token })),
        Story.model(model => {
          expect(model.shapeMatch).toMatchObject({ status: 'moving', round: before.round, token: result.token })
          expect(model.shapeMatch.homes).toEqual(before.homes)
        }),
        Story.Command.expectExact({ name: 'ShapeMatchMovePiece' }),
        Story.Command.resolveAll([{ name: 'ShapeMatchMovePiece' }, ShapeMatch.MoveFinished(result)]),
        Story.model(model => { expect(model.shapeMatch.status).toBe('landed') }),
        Story.Command.expectExact({ name: 'ShapeMatchReplaceAfterMatch' }),
        Story.Command.resolveAll([{ name: 'ShapeMatchReplaceAfterMatch' }, ShapeMatch.ReplacementReady(result)]),
        Story.model(model => {
          const next = model.shapeMatch
          expect(next).toMatchObject({ status: 'matching', round: before.round + 1, token: before.token + 2, feedbackPending: false })
          expect(next.homes).toHaveLength(4)
          expect(new Set(next.homes.map(home => home.join(','))).size).toBe(4)
          expect(next.homes.map((home, index) => home.join(',') === before.homes[index]!.join(',') ? -1 : index).filter(index => index >= 0))
            .toEqual([before.targetIndex])
          expect(next.targetIndex).toBeGreaterThanOrEqual(0)
          expect(next.targetIndex).toBeLessThan(4)
          expect(next.targetIndex).not.toBe(before.targetIndex)
          expect(ShapeMatch.getPuzzle(next).target).toEqual(next.homes[next.targetIndex])
          expect(next.homes.every(home => home.length === (mode === 'pairs' ? 2 : 1) && home.every(shape => S.is(ShapeMatch.Shape)(shape)))).toBe(true)
          current = model
        }),
        Story.Command.expectNone(),
      )
    }
    expect(current.shapeMatch.round).toBe(120)
    const [exported, commands] = Main.update(current, ExportSettings())
    expect(JSON.parse(exported.exportData).settings).not.toHaveProperty('shapeMatch')
    expect(commands).toEqual([])
  })

  it.each([false, true])('forwards root mute to automatic entry and replacement announcements: %s', muted => {
    Story.story(
      Main.update, Story.with({ ...createModel(), muted }),
      Story.message(ClickedShapeMatch()),
      Story.model(model => { expect(model.shapeMatch).toMatchObject({ status: 'matching', token: 1, feedbackPending: !muted }) }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll(
        [{ name: 'ShapeMatchFeedback' }, ShapeMatch.FeedbackFinished({ round: 0, token: 1 })],
      ),
      Story.message(ShapeMatch.PickHome({ index: initialShapeMatchHome, round: 0, token: 1 })),
      Story.model(model => { expect(model.shapeMatch).toMatchObject({ status: 'moving', feedbackPending: false }) }),
      Story.Command.expectExact({ name: 'ShapeMatchMovePiece' }),
      Story.Command.resolveAll([{ name: 'ShapeMatchMovePiece' }, ShapeMatch.MoveFinished({ round: 0, token: 2 })]),
      Story.model(model => { expect(model.shapeMatch.status).toBe('landed') }),
      Story.Command.expectExact({ name: 'ShapeMatchReplaceAfterMatch' }),
      Story.Command.resolveAll([{ name: 'ShapeMatchReplaceAfterMatch' }, ShapeMatch.ReplacementReady({ round: 0, token: 2 })]),
      Story.model(model => { expect(model.shapeMatch).toMatchObject({ status: 'matching', round: 1, token: 3, feedbackPending: !muted }) }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll(
        [{ name: 'ShapeMatchFeedback' }, ShapeMatch.FeedbackFinished({ round: 1, token: 3 })],
      ),
      Story.model(model => { expect(model.shapeMatch.feedbackPending).toBe(false) }),
      Story.Command.expectNone(),
    )
  })

  it('explicitly forwards root language and speech preferences to entry and matching', () => {
    const base = { ...createModel(), language: 'fr' as const, muted: true, speechRate: 1.4, speechPitch: 1.8 }
    const delegated = vi.spyOn(ShapeMatch, 'update')
    try {
      const [opened] = Main.update(base, ClickedShapeMatch())
      expect(delegated).toHaveBeenCalledWith(base.shapeMatch, ShapeMatch.Entered(), 'fr', true, { rate: 1.4, pitch: 1.8, lang: 'fr' }, undefined)
      const message = ShapeMatch.PickHome({ index: opened.shapeMatch.targetIndex, round: opened.shapeMatch.round, token: opened.shapeMatch.token })
      const [next, commands] = Main.update(opened, message)
      expect(delegated).toHaveBeenLastCalledWith(opened.shapeMatch, message, 'fr', true, { rate: 1.4, pitch: 1.8, lang: 'fr' }, undefined)
      expect(next.shapeMatch.status).toBe('moving')
      expect(commands.map(command => command.name)).toEqual(['ShapeMatchMovePiece'])
    } finally {
      delegated.mockRestore()
    }
  })

  it.each([false, true])('announces the actual shape pair on entry with root speech settings (landing card: %s)', async fromLanding => {
    await withSpeechMock(async spoken => {
      const index = LANDING_GAMES.findIndex(game => game.title === 'shapeMatchTitle')
      const message = fromLanding ? ClickedLandingGame({ index }) : ClickedShapeMatch()
      const [opened, commands] = Main.update({ ...createModel(), language: 'fr', speechRate: 1.4, speechPitch: 1.8 }, message)
      const card = document.createElement('div')
      card.className = 'shape-match-card'
      card.dataset.shapeMatchRound = String(opened.shapeMatch.round)
      card.dataset.shapeMatchToken = String(opened.shapeMatch.token)
      document.body.append(card)
      try {
        expect(commands.map(command => command.name)).toEqual(['ShapeMatchFeedback'])
        const command = commands[0]
        if (!command) throw new Error('missing ShapeMatchFeedback command')
        expect(await Effect.runPromise(command.effect)).toEqual(ShapeMatch.FeedbackFinished({ round: 0, token: 1 }))
        const pair = tf('shapeMatchPair', 'fr', t('shapeCircle', 'fr'), t('shapeSquare', 'fr'))
        const text = fromLanding ? `${t('shapeMatchTitle', 'fr')}. ${pair}` : pair
        expect(spoken).toEqual([{ text, rate: 1.4, pitch: 1.8, lang: 'fr' }])
      } finally {
        card.remove()
      }
    })
  })

  it.each(['moving', 'landed'] as const)('settles a %s match on navigation and rejects late or off-page results', phase => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedShapeMatch())
    const before = opened.shapeMatch
    const [moving, moveCommands] = Main.update(opened, ShapeMatch.PickHome({ index: before.targetIndex, round: 0, token: 1 }))
    const [active, pendingCommands] = phase === 'landed'
      ? Main.update(moving, ShapeMatch.MoveFinished({ round: 0, token: 2 })) : [moving, moveCommands]
    expect(pendingCommands.map(command => command.name)).toEqual([phase === 'landed' ? 'ShapeMatchReplaceAfterMatch' : 'ShapeMatchMovePiece'])
    const [landing, exitCommands] = Main.update(active, ClickedLanding())
    const departed = landing.shapeMatch
    expect(exitCommands).toEqual([])
    expect(departed).toMatchObject({ round: 1, status: 'matching', token: 3, feedbackPending: false })
    expect(departed.homes.map((home, index) => home.join(',') === before.homes[index]!.join(',') ? -1 : index).filter(index => index >= 0)).toEqual([before.targetIndex])
    Story.story(
      Main.update, Story.with(landing),
      // Carry the command launched before navigation into the departed page.
      (simulation: Story.StorySimulation<Main.Model, Main.Message>) => ({ ...simulation, commands: pendingCommands }),
      phase === 'landed'
        ? Story.Command.resolveAll([{ name: 'ShapeMatchReplaceAfterMatch' }, ShapeMatch.ReplacementReady({ round: 0, token: 2 })])
        : Story.Command.resolveAll([{ name: 'ShapeMatchMovePiece' }, ShapeMatch.MoveFinished({ round: 0, token: 2 })]),
      ...[
        ShapeMatch.PickHome({ index: 0, round: 1, token: 3 }), ShapeMatch.SetMode({ mode: 'simple' }), ShapeMatch.Entered(),
        ShapeMatch.MoveFinished({ round: 1, token: 3 }), ShapeMatch.ReplacementReady({ round: 1, token: 3 }),
        ShapeMatch.FeedbackFinished({ round: 1, token: 3 }),
      ].map(message => Story.message(message)),
      Story.model(model => { expect(model.shapeMatch).toEqual(departed) }),
      Story.message(ClickedShapeMatch()),
      Story.model(model => { expect(model.shapeMatch).toEqual({ ...departed, token: 4 }) }),
      Story.message(ShapeMatch.FeedbackFinished({ round: 0, token: 2 })),
      Story.message(ShapeMatch.MoveFinished({ round: 0, token: 2 })),
      Story.message(ShapeMatch.ReplacementReady({ round: 0, token: 2 })),
      Story.model(model => { expect(model.shapeMatch).toEqual({ ...departed, token: 4 }) }),
      Story.Command.expectNone(),
    )
  })

  it('excludes continuous Shape Match cards and state from saved preferences', async () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedShapeMatch())
    const [moving] = Main.update(opened, ShapeMatch.PickHome({ index: initialShapeMatchHome, round: 0, token: 1 }))
    const [customized, commands] = Main.update(moving, SetLanguage({ value: 'ja' }))
    expect(customized.shapeMatch).toMatchObject({ round: 1, status: 'matching' })
    expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
    const command = commands[0]
    if (!command) throw new Error('missing PersistSettings command')
    expect(await Effect.runPromise(command.effect)).toEqual(SettingsPersisted())
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>
    expect(stored).not.toHaveProperty('shapeMatch')
    expect(Object.keys(stored).some(key => key.startsWith('shapeMatch'))).toBe(false)
    const [loaded] = Main.init()
    expect(loaded.language).toBe('ja')
    expect(loaded.shapeMatch).toEqual(ShapeMatch.init())
  })

  it('invalidates pending entry audio when root sound or language context changes', () => {
    const [pending] = Main.update(createModel(), ClickedShapeMatch())
    expect(pending.shapeMatch.feedbackPending).toBe(true)
    for (const message of [ToggleMute(), SetLanguage({ value: 'fr' }), SetSpeechRate({ value: 1.4 }), SetSpeechPitch({ value: 1.8 })]) {
      const [changed] = Main.update(pending, message)
      expect(changed.shapeMatch).toMatchObject({ token: 2, feedbackPending: false })
      const [ignored, commands] = Main.update(changed, ShapeMatch.FeedbackFinished({ round: 0, token: 1 }))
      expect(ignored).toEqual(changed)
      expect(commands).toEqual([])
    }
  })

  it('preserves the continuous board when settings import fails decoding', () => {
    const initial = createModel()
    const current: Main.Model = { ...initial, shapeMatch: { ...initial.shapeMatch, round: 150, token: 301, hint: true } }
    const [rejected, commands] = Main.update(current, ImportedSettings({ data: JSON.stringify({
      version: 1, settings: { language: 'xx', shapeMatch: { homes: [['unknown']] } },
    }) }))
    expect(rejected.shapeMatch).toEqual(current.shapeMatch)
    expect(rejected.language).toBe(current.language)
    expect(commands).toEqual([])
  })

  it('routes the star canvas and interrupts a trace when settings cover it', () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedDotShapes())
    const [sky] = Main.update(opened, DotShapes.SetStars({ enabled: true }))
    const [drawing] = Main.update(sky, DotShapes.ContactStarted({ id: 42, x: 501, y: 156, dotId: 0, revision: sky.dotShapes.revision }))
    expect(drawing.dotShapes.traces).toHaveLength(1)
    const [paused] = Main.update(drawing, ClickedSettings())
    expect(paused.dotShapes.traces).toEqual([])
    const [back] = Main.update(paused, ClickedSettings())
    const [late] = Main.update(back, DotShapes.ContactEnded({ id: 42, x: 501, y: 156, moved: false, revision: sky.dotShapes.revision }))
    expect(late.dotShapes.lit).toBe(0)
    const [next] = Main.update(late, DotShapes.ChangedPicture({ step: 1 }))
    expect(next.dotShapes.picture).toBe(1)
    expect(Main.update(next, DotShapes.HeardPicture({ revision: next.dotShapes.revision }))[1]).toEqual([])
  })

  it('opens Dot Shapes with a localized page title and keeps its drawing transient', () => {
    for (const language of Object.keys(translations) as Array<keyof typeof translations>) {
      const [opened, commands] = Main.update({ ...createModel(), language }, ClickedDotShapes())
      expect(opened.page._tag).toBe('PageDotShapes')
      expect(opened.dotShapes).toEqual(DotShapes.init())
      expect(Main.view(opened).title).toBe(t('pageTitleDotShapes', language))
      expect(commands).toEqual([])
      const [exported, exportCommands] = Main.update(opened, ExportSettings())
      expect(JSON.parse(exported.exportData).settings).not.toHaveProperty('dotShapes')
      expect(exportCommands).toEqual([])
    }
  })

  it('delegates dot placement, undo and clear without persisting the drawing', () => {
    const positions = [{ x: 200, y: 180 }, { x: 700, y: 180 }, { x: 450, y: 520 }]
    Story.story(
      Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedDotShapes()),
      ...positions.flatMap((point, id) => [
        Story.message(DotShapes.ContactStarted({ id, ...point, dotId: null, revision: 0 })),
        Story.message(DotShapes.ContactEnded({ id, ...point, moved: false, revision: 0 })),
      ]),
      Story.model(model => {
        expect(model.dotShapes.points).toEqual(positions.map((point, id) => ({ id, ...point })))
        expect(model.dotShapes.contacts).toEqual([])
      }),
      Story.message(DotShapes.Undo()),
      Story.model(model => { expect(model.dotShapes.points).toHaveLength(2) }),
      Story.message(DotShapes.Clear()),
      Story.model(model => { expect(model.dotShapes.points).toEqual([]) }),
      Story.Command.expectNone(),
    )
  })

  it.each([false, true])('forwards root mute to the successful dot-release feedback: %s', muted => {
    Story.story(
      Main.update, Story.with({ ...createModel(), muted }),
      Story.message(ClickedDotShapes()),
      Story.message(DotShapes.ContactStarted({ id: 0, x: 200, y: 250, dotId: null, revision: 0 })),
      Story.Command.expectNone(),
      Story.message(DotShapes.ContactEnded({ id: 0, x: 200, y: 250, moved: false, revision: 0 })),
      Story.model(model => { expect(model.dotShapes.points).toEqual([{ id: 0, x: 200, y: 250 }]) }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll([{ name: 'DotShapesPlayPop' }, DotShapes.SoundPlayed()]),
      Story.Command.expectNone(),
    )
  })

  it('explicitly forwards language and the root speech preferences to Dot Shapes', () => {
    const base = { ...createModel(), language: 'fr' as const, muted: true, speechRate: 1.4, speechPitch: 1.8 }
    const [opened] = Main.update(base, ClickedDotShapes())
    const message = DotShapes.KeyboardPressed({ key: 'ArrowRight', dotId: null, shift: false, revision: 0 })
    const delegated = vi.spyOn(DotShapes, 'update')
    try {
      const [next, commands] = Main.update(opened, message)
      expect(delegated).toHaveBeenCalledWith(opened.dotShapes, message, 'fr', true, { rate: 1.4, pitch: 1.8, lang: 'fr' })
      expect(next.dotShapes.cursor.x).toBeGreaterThan(opened.dotShapes.cursor.x)
      expect(commands).toEqual([])
    } finally {
      delegated.mockRestore()
    }
  })

  it('preserves committed dots on navigation and rejects stale or off-page contacts', () => {
    Story.story(
      Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedDotShapes()),
      Story.message(DotShapes.ContactStarted({ id: 0, x: 200, y: 250, dotId: null, revision: 0 })),
      Story.message(DotShapes.ContactEnded({ id: 0, x: 200, y: 250, moved: false, revision: 0 })),
      Story.message(DotShapes.ContactStarted({ id: 1, x: 200, y: 250, dotId: 0, revision: 0 })),
      Story.message(DotShapes.ContactMoved({ id: 1, x: 350, y: 300, revision: 0 })),
      Story.message(ClickedLanding()),
      Story.model(model => {
        expect(model.dotShapes).toMatchObject({ revision: 1, points: [{ id: 0, x: 200, y: 250 }], contacts: [] })
      }),
      Story.message(DotShapes.ContactStarted({ id: 2, x: 700, y: 300, dotId: null, revision: 1 })),
      Story.message(DotShapes.ContactEnded({ id: 1, x: 350, y: 300, moved: true, revision: 0 })),
      Story.message(DotShapes.Clear()),
      Story.message(ClickedDotShapes()),
      Story.message(DotShapes.ContactMoved({ id: 1, x: 450, y: 300, revision: 0 })),
      Story.message(DotShapes.ContactCancelled({ id: 1, revision: 0 })),
      Story.message(DotShapes.ContactEnded({ id: 2, x: 700, y: 300, moved: false, revision: 1 })),
      Story.model(model => {
        expect(model.dotShapes).toMatchObject({ revision: 1, points: [{ id: 0, x: 200, y: 250 }], contacts: [] })
      }),
      Story.Command.expectNone(),
    )
  })

  it('delegates independent dot drags, cancellation and keyboard placement', () => {
    Story.story(
      Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedDotShapes()),
      Story.message(DotShapes.ContactStarted({ id: 0, x: 200, y: 200, dotId: null, revision: 0 })),
      Story.message(DotShapes.ContactEnded({ id: 0, x: 200, y: 200, moved: false, revision: 0 })),
      Story.message(DotShapes.ContactStarted({ id: 1, x: 700, y: 200, dotId: null, revision: 0 })),
      Story.message(DotShapes.ContactEnded({ id: 1, x: 700, y: 200, moved: false, revision: 0 })),
      Story.message(DotShapes.ContactStarted({ id: 2, x: 200, y: 200, dotId: 0, revision: 0 })),
      Story.message(DotShapes.ContactStarted({ id: 3, x: 700, y: 200, dotId: 1, revision: 0 })),
      Story.message(DotShapes.ContactMoved({ id: 2, x: 300, y: 300, revision: 0 })),
      Story.message(DotShapes.ContactMoved({ id: 3, x: 650, y: 350, revision: 0 })),
      Story.message(DotShapes.ContactCancelled({ id: 2, revision: 0 })),
      Story.message(DotShapes.ContactEnded({ id: 3, x: 650, y: 350, moved: true, revision: 0 })),
      Story.model(model => {
        expect(model.dotShapes.points).toEqual([{ id: 0, x: 200, y: 200 }, { id: 1, x: 650, y: 350 }])
        expect(model.dotShapes.contacts).toEqual([])
      }),
      Story.message(DotShapes.KeyboardPressed({ key: 'ArrowDown', dotId: null, shift: true, revision: 0 })),
      Story.message(DotShapes.KeyboardPressed({ key: 'Enter', dotId: null, shift: false, revision: 0 })),
      Story.model(model => { expect(model.dotShapes.points).toHaveLength(3) }),
      Story.Command.expectNone(),
    )
  })

  it('opens Handwriting, localizes its title, and keeps its learning modes transient', () => {
    for (const language of Object.keys(translations) as Array<keyof typeof translations>) {
      const [opened] = Main.update({ ...createModel(), language }, ClickedHandwriting())
      expect(opened.page._tag).toBe('PageHandwriting')
      expect(opened.handwriting).toEqual(Handwriting.init())
      expect(Main.view(opened).title).toBe(t('pageTitleHandwriting', language))
    }
    const [opened] = Main.update(createModel(), ClickedHandwriting())
    const [words] = Main.update(opened, Handwriting.SetMode({ mode: 'words' }))
    const [selected] = Main.update(words, Handwriting.SelectedTarget({ index: 1 }))
    const [exported, commands] = Main.update(selected, ExportSettings())
    expect(Handwriting.currentGuide(selected.handwriting).text).toBe('dog')
    expect(JSON.parse(exported.exportData).settings).not.toHaveProperty('handwriting')
    expect(commands).toEqual([])
  })

  it('delegates cursive and number practice while preserving selections across navigation and excluding them from saved settings', () => {
    let cursiveGuide: ReturnType<typeof Handwriting.currentGuide> | undefined
    Story.story(
      Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedHandwriting()),
      Story.message(Handwriting.SetCase({ letterCase: 'lower' })),
      Story.message(Handwriting.SetStyle({ style: 'cursive' })),
      Story.message(Handwriting.SelectedTarget({ index: 7 })),
      Story.model(model => {
        expect(model.handwriting).toMatchObject({ letterCase: 'lower', style: 'cursive', letterIndex: 7 })
        cursiveGuide = Handwriting.currentGuide(model.handwriting)
        expect(cursiveGuide.text).toBe('h')
      }),
      Story.message(Handwriting.SetMode({ mode: 'numbers' })),
      Story.message(Handwriting.SelectedTarget({ index: 9 })),
      Story.model(model => {
        expect(model.handwriting.numberIndex).toBe(9)
        expect(Handwriting.currentGuide(model.handwriting).text).toBe('9')
      }),
      Story.message(ClickedLanding()),
      Story.message(ClickedHandwriting()),
      Story.model(model => { expect(model.handwriting.mode).toBe('numbers'); expect(model.handwriting.numberIndex).toBe(9) }),
      Story.message(Handwriting.SetMode({ mode: 'letters' })),
      Story.model(model => {
        expect(model.handwriting).toMatchObject({ style: 'cursive', letterIndex: 7, numberIndex: 9 })
        expect(Handwriting.currentGuide(model.handwriting)).toBe(cursiveGuide)
      }),
      Story.message(ExportSettings()),
      Story.model(model => expect(JSON.parse(model.exportData).settings).not.toHaveProperty('handwriting')),
      Story.Command.expectNone(),
    )
  })

  it.each([false, true])('forwards root mute to handwriting completion without hiding the colored result: %s', muted => {
    const guide = Handwriting.currentGuide(Handwriting.init())
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted }),
      Story.message(ClickedHandwriting()),
      ...guide.strokes.flatMap((stroke, id) => [
        Story.message(Handwriting.PenStarted({ id, ...stroke[0]!, revision: 0 })),
        Story.message(Handwriting.PenMoved({ id, points: stroke.slice(1), revision: 0 })),
        Story.message(Handwriting.PenEnded({ id, revision: 0 })),
        id === guide.strokes.length - 1 && !muted
          ? Story.Command.resolveAll([{ name: 'HandwritingPlayChime' }, Handwriting.SoundPlayed()], [{ name: 'HandwritingSpeakTarget' }, Handwriting.TargetSpoken()]) : Story.Command.expectNone(),
      ]),
      Story.model(model => {
        expect(Handwriting.isComplete(model.handwriting)).toBe(true)
        expect(model.handwriting.progress).toEqual(guide.strokes.map(stroke => stroke.length))
        expect(model.handwriting.celebrated).toBe(true)
      }),
      Story.Command.expectNone(),
    )
  })

  it('keeps partially traced writing on navigation and rejects events queued by the old board', () => {
    const initial = Handwriting.init()
    const stroke = Handwriting.currentGuide(initial).strokes[0]!
    let progress: ReadonlyArray<number> = []
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedHandwriting()),
      Story.message(Handwriting.PenStarted({ id: 0, ...stroke[0]!, revision: 0 })),
      Story.message(Handwriting.PenMoved({ id: 0, points: stroke.slice(1, 8), revision: 0 })),
      Story.model(model => { progress = model.handwriting.progress; expect(progress[0]).toBeGreaterThan(0) }),
      Story.message(ClickedLanding()),
      Story.message(Handwriting.PenMoved({ id: 0, points: stroke.slice(8), revision: 0 })),
      Story.message(Handwriting.PenStarted({ id: 1, ...stroke[8]!, revision: 1 })),
      Story.message(Handwriting.KeyboardPressed({ key: 'ArrowUp', revision: 1 })),
      Story.message(ClickedHandwriting()),
      Story.message(Handwriting.PenMoved({ id: 0, points: stroke.slice(8), revision: 0 })),
      Story.message(Handwriting.PenEnded({ id: 0, revision: 0 })),
      Story.message(Handwriting.KeyboardPressed({ key: 'ArrowUp', revision: 0 })),
      Story.model(model => {
        expect(model.handwriting.progress).toBe(progress)
        expect(model.handwriting).toMatchObject({ revision: 1, contacts: [], pen: null })
      }),
      Story.Command.expectNone(),
    )
  })

  it('opens Character Lab with a localized title and keeps its pieces out of persisted settings', () => {
    for (const language of Object.keys(translations) as Array<keyof typeof translations>) {
      const [opened, commands] = Main.update({ ...createModel(), language }, ClickedCharacterLab())
      expect(opened.page._tag).toBe('PageCharacterLab')
      expect(opened.characterLab).toEqual(CharacterLab.init())
      expect(commands).toEqual([])
      Scene.scene(
        {
          update: Main.update,
          view: model => {
            const rendered = Main.view(model)
            expect(rendered.title).toBe(t('pageTitleCharacterLab', language))
            return rendered
          },
        },
        Scene.with(opened),
        Scene.Mount.resolveAll(
          [{ name: 'appRuntime' }, SettingsPersisted()],
          [{ name: 'characterLabPhysics' }, CharacterLab.SoundPlayed()],
        ),
        Scene.Command.expectNone(),
      )
    }
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedCharacterLab()),
      Story.message(CharacterLab.DroppedCharacter({ character: '木' })),
      Story.model(model => expect(model.characterLab.pieces.map(piece => piece.character)).toEqual(['木'])),
      Story.message(ClickedLanding()),
      Story.message(ClickedCharacterLab()),
      Story.model(model => expect(model.characterLab.pieces.map(piece => piece.character)).toEqual(['木'])),
      Story.message(ExportSettings()),
      Story.model(model => expect(JSON.parse(model.exportData).settings).not.toHaveProperty('characterLab')),
      Story.Command.expectNone())
  })

  it.each([false, true])('forwards root mute to Character Lab merging without losing the compound: %s', muted => {
    const [first] = CharacterLab.update(CharacterLab.init(), CharacterLab.DroppedCharacter({ character: '木' }), 'en', true, {})
    const [pieces] = CharacterLab.update(first, CharacterLab.DroppedCharacter({ character: '木' }), 'en', true, {})
    Story.story(Main.update, Story.with({ ...createModel(), muted, characterLab: pieces }),
      Story.message(ClickedCharacterLab()),
      Story.message(CharacterLab.CollidedPieces({ firstId: 0, secondId: 1, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: pieces.revision })),
      ...(muted ? [Story.Command.expectNone()] : [Story.Command.resolveAll(
        [{ name: 'CharacterLabPlayMergeSound' }, CharacterLab.SoundPlayed()],
        [{ name: 'CharacterLabSpeakCharacter' }, CharacterLab.CharacterSpoken()])]),
      Story.model(model => {
        expect(model.characterLab.pieces.map(piece => piece.character)).toEqual(['林'])
        expect(model.characterLab.merges).toBe(1)
      }),
      Story.Command.expectNone())
  })

  it('delegates Character Lab paging and search while active without disturbing physics or voice preferences', () => {
    let pieces: CharacterLab.Model['pieces'] = []
    let revision = 0
    Story.story(Main.update, Story.with({ ...createModel(), language: 'fr', muted: true, speechRate: .65, speechPitch: 1.3 }),
      Story.message(ClickedCharacterLab()),
      Story.message(CharacterLab.DroppedCharacter({ character: '木' })),
      Story.model(model => { pieces = model.characterLab.pieces; revision = model.characterLab.revision }),
      Story.message(CharacterLab.NextCombiners()),
      Story.model(model => expect(model.characterLab.combinerPage).toBe(1)),
      Story.message(CharacterLab.PreviousCombiners()),
      Story.model(model => expect(model.characterLab.combinerPage).toBe(0)),
      Story.message(CharacterLab.NextCombiners()),
      Story.message(CharacterLab.ChangedSearch({ query: '忄' })),
      Story.model(model => {
        expect(model.characterLab).toMatchObject({ query: '忄', combinerPage: 0, palettePage: 0, revision, nextId: 1 })
        expect(model.characterLab.pieces).toBe(pieces)
        expect(model).toMatchObject({ language: 'fr', muted: true, speechRate: .65, speechPitch: 1.3 })
      }),
      Story.message(ExportSettings()),
      Story.model(model => expect(JSON.parse(model.exportData).settings).not.toHaveProperty('characterLab')),
      Story.message(ClickedLanding()),
      Story.message(CharacterLab.NextCombiners()),
      Story.message(CharacterLab.ChangedSearch({ query: '月' })),
      Story.model(model => {
        expect(model.characterLab.combinerPage).toBe(0)
        expect(model.characterLab.query).toBe('忄')
        expect(model.characterLab.pieces).toBe(pieces)
      }),
      Story.message(ClickedCharacterLab()),
      Story.model(model => expect(model.characterLab.query).toBe('忄')),
      Story.Command.expectNone())
    expect(Main.shouldPersistSettings(CharacterLab.ChangedSearch({ query: '心' }))).toBe(false)
  })

  it('keeps the root model identity for Character Lab narration and its acknowledgements', () => {
    const [opened] = Main.update({ ...createModel(), muted: false }, ClickedCharacterLab())
    const [dropped] = Main.update(opened, CharacterLab.DroppedCharacter({ character: '木' }))
    const touch = CharacterLab.TappedPiece({ id: 0, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: dropped.characterLab.revision })
    const [tapped, commands] = Main.update(dropped, touch)
    expect(tapped).toBe(dropped)
    expect(commands.map(command => command.name)).toEqual(['CharacterLabSpeakCharacter'])
    for (const message of [CharacterLab.SoundPlayed(), CharacterLab.CharacterSpoken()]) {
      const [unchanged, completed] = Main.update(tapped, message)
      expect(unchanged).toBe(tapped)
      expect(completed).toEqual([])
    }
  })

  it('forwards root voice settings to Character Lab Chinese narration', async () => {
    const [first] = CharacterLab.update(CharacterLab.init(), CharacterLab.DroppedCharacter({ character: '木' }), 'en', true, {})
    const [pieces] = CharacterLab.update(first, CharacterLab.DroppedCharacter({ character: '木' }), 'en', true, {})
    const [opened] = Main.update({ ...createModel(), language: 'fr', speechRate: .65, speechPitch: 1.3, characterLab: pieces }, ClickedCharacterLab())
    const [, commands] = Main.update(opened, CharacterLab.CollidedPieces({ firstId: 0, secondId: 1, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: pieces.revision }))
    const command = commands.find(command => command.name === 'CharacterLabSpeakCharacter')!
    await withSpeechMock(async spoken => {
      expect(await Effect.runPromise(command.effect)).toEqual(CharacterLab.CharacterSpoken())
      expect(spoken).toEqual([{ text: '林', lang: 'zh-CN', rate: .65, pitch: 1.3 }])
    })
  })

  it('preserves Character Lab pieces on navigation and rejects stale physics and random events', async () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedCharacterLab())
    const [dropped] = Main.update(opened, CharacterLab.DroppedCharacter({ character: '明' }))
    const [waiting, commands] = Main.update(dropped, CharacterLab.RequestedRandom())
    const [left] = Main.update(waiting, ClickedLanding())
    expect(left.characterLab.pieces).toBe(waiting.characterLab.pieces)
    expect(left.characterLab.revision).toBe(waiting.characterLab.revision + 1)
    const oldTap = CharacterLab.TappedPiece({ id: 0, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: waiting.characterLab.revision })
    for (const message of [oldTap, CharacterLab.Cleared(), CharacterLab.DroppedCharacter({ character: '木' })]) {
      expect(Main.update(left, message)).toEqual([left, []])
    }
    const result = await Effect.runPromise(commands[0]!.effect)
    expect(Main.update(left, result)).toEqual([left, []])
    const [returned] = Main.update(left, ClickedCharacterLab())
    expect(Main.update(returned, oldTap)).toEqual([returned, []])
    expect(Main.update(returned, result)).toEqual([returned, []])
  })

  it('routes ambiguous Character Lab join results and rejects them after clearing or leaving the game', async () => {
    const [opened] = Main.update({ ...createModel(), muted: true }, ClickedCharacterLab())
    const [first] = Main.update(opened, CharacterLab.DroppedCharacter({ character: '木' }))
    const [pair] = Main.update(first, CharacterLab.DroppedCharacter({ character: '口' }))
    const [waiting, commands] = Main.update(pair, CharacterLab.CollidedPieces({ firstId: 0, secondId: 1, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: pair.characterLab.revision }))
    expect(waiting.characterLab.joining).toHaveLength(1)
    expect(commands).toHaveLength(1)
    const result = await Effect.runPromise(commands[0]!.effect)
    expect(result._tag).toBe('CharacterLabJoinChosen')
    if (result._tag !== 'CharacterLabJoinChosen') throw new Error('Expected a Character Lab join result')
    const [joined, feedback] = Main.update(waiting, result)
    expect(joined.characterLab.pieces.map(piece => piece.character)).toEqual([result.character])
    expect(joined.characterLab.joining).toEqual([])
    expect(feedback).toEqual([])
    const [cleared] = Main.update(waiting, CharacterLab.Cleared())
    expect(Main.update(cleared, result)).toEqual([cleared, []])
    const [left] = Main.update(waiting, ClickedLanding())
    expect(Main.update(left, result)).toEqual([left, []])
    const [returned] = Main.update(left, ClickedCharacterLab())
    expect(Main.update(returned, result)).toEqual([returned, []])
    expect(returned.characterLab.joining).toEqual([])
    expect(Main.shouldPersistSettings(result)).toBe(false)
  })

  it('opens separate Chinese handwriting with localized titles and transient learning state', () => {
    for (const language of Object.keys(translations) as Array<keyof typeof translations>) {
      const [opened, commands] = Main.update({ ...createModel(), language }, ClickedChineseHandwriting())
      expect(opened.page._tag).toBe('PageChineseHandwriting')
      expect(opened.chineseHandwriting).toEqual(ChineseHandwriting.init())
      expect(opened.handwriting).toEqual(Handwriting.init())
      expect(Main.view(opened).title).toBe(t('pageTitleChineseHandwriting', language))
      expect(commands).toEqual([])
    }
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedChineseHandwriting()),
      Story.message(ChineseHandwriting.SelectedTarget({ index: 1 })),
      Story.message(ClickedHandwriting()),
      Story.message(Handwriting.SelectedTarget({ index: 3 })),
      Story.message(ClickedChineseHandwriting()),
      Story.model(model => {
        expect(model.chineseHandwriting.targetIndex).toBe(1)
        expect(model.handwriting.letterIndex).toBe(3)
      }),
      Story.message(ExportSettings()),
      Story.model(model => expect(JSON.parse(model.exportData).settings).not.toHaveProperty('chineseHandwriting')),
      Story.Command.expectNone())
  })

  it.each([false, true])('forwards root mute to Chinese completion while retaining the highlighted character: %s', muted => {
    const guide = ChineseHandwriting.currentGuide(ChineseHandwriting.init())
    Story.story(Main.update, Story.with({ ...createModel(), muted }),
      Story.message(ClickedChineseHandwriting()),
      ...guide.strokes.flatMap((stroke, id) => [
        Story.message(ChineseHandwriting.PenStarted({ id, ...stroke[0]!, revision: 0 })),
        Story.message(ChineseHandwriting.PenMoved({ id, points: stroke.slice(1), revision: 0 })),
        Story.message(ChineseHandwriting.PenEnded({ id, revision: 0 })),
        id === guide.strokes.length - 1 && !muted
          ? Story.Command.resolveAll(
            [{ name: 'ChineseHandwritingPlayChime' }, ChineseHandwriting.SoundPlayed()],
            [{ name: 'ChineseHandwritingSpeakTarget' }, ChineseHandwriting.TargetSpoken()])
          : Story.Command.expectNone(),
      ]),
      Story.model(model => {
        expect(ChineseHandwriting.isComplete(model.chineseHandwriting)).toBe(true)
        expect(model.chineseHandwriting.celebrated).toBe(true)
      }), Story.Command.expectNone())
  })

  it('keeps Chinese choice pagination inside its selected group without interrupting writing', async () => {
    const category = CHINESE_HANDWRITING_CATEGORIES.find(category => category.groups.length > 1 &&
      category.groups[1]!.indices.length > ChineseHandwriting.CHINESE_HANDWRITING_CHOICES_PER_PAGE)!
    const initialStroke = ChineseHandwriting.currentGuide(ChineseHandwriting.init()).strokes[0]!
    const groupedStroke = ChineseHandwriting.currentGuide({ ...ChineseHandwriting.init(), targetIndex: category.groups[1]!.indices[0]! }).strokes[0]!
    const lastChoicePage = Math.ceil(category.groups[1]!.indices.length / ChineseHandwriting.CHINESE_HANDWRITING_CHOICES_PER_PAGE) - 1
    let writing = ChineseHandwriting.init()
    let grouped = createModel()
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedChineseHandwriting()),
      Story.message(ChineseHandwriting.PenStarted({ id: 0, ...initialStroke[0]!, revision: 0 })),
      Story.message(ChineseHandwriting.SelectedCategory({ category: category.id })),
      Story.model(model => {
        expect(model.chineseHandwriting).toMatchObject({ category: category.id, targetPage: 0, choicePage: 0, targetIndex: category.groups[0]!.indices[0], contacts: [], pen: null })
        expect(model.chineseHandwriting.revision).toBe(1)
      }),
      Story.message(ChineseHandwriting.PenMoved({ id: 0, points: initialStroke.slice(1), revision: 0 })),
      Story.message(ChineseHandwriting.SelectedGroup({ index: 1 })),
      Story.model(model => expect(model.chineseHandwriting).toMatchObject({ targetPage: 1, choicePage: 0, targetIndex: category.groups[1]!.indices[0] })),
      Story.message(ChineseHandwriting.PenStarted({ id: 1, ...groupedStroke[0]!, revision: 2 })),
      Story.model(model => {
        expect(model.chineseHandwriting.contacts).toHaveLength(1)
        writing = model.chineseHandwriting
      }),
      Story.message(ChineseHandwriting.PreviousTargetPage()),
      Story.model(model => expect(model.chineseHandwriting).toEqual({ ...writing, choicePage: lastChoicePage })),
      Story.message(ChineseHandwriting.NextTargetPage()),
      Story.model(model => expect(model.chineseHandwriting).toEqual(writing)),
      Story.message(ChineseHandwriting.NextTargetPage()),
      Story.model(model => {
        expect(model.chineseHandwriting).toEqual({ ...writing, choicePage: 1 })
        expect(model.chineseHandwriting.progress).toBe(writing.progress)
        expect(model.chineseHandwriting.contacts).toBe(writing.contacts)
      }),
      Story.model(model => { grouped = model }),
      Story.message(ExportSettings()),
      Story.model(model => expect(JSON.parse(model.exportData).settings).not.toHaveProperty('chineseHandwriting')),
      Story.Command.expectNone(),
    )
    const [waiting, commands] = Main.update(grouped, ChineseHandwriting.RandomTarget())
    expect(commands.map(command => command.name)).toEqual(['ChineseHandwritingChooseRandom'])
    const [changed] = Main.update(waiting, ChineseHandwriting.SelectedCategory({ category: 'numbers' }))
    expect(changed.chineseHandwriting).toMatchObject({ category: 'numbers', targetPage: 0, choicePage: 0, targetIndex: 0, contacts: [] })
    expect(changed.chineseHandwriting.progress).toEqual(ChineseHandwriting.init().progress)
    const result = await Effect.runPromise(commands[0]!.effect)
    expect(Main.update(changed, result)).toEqual([changed, []])
  })

  it('ignores Chinese category and group controls while another game is active', () => {
    const model = createModel()
    for (const message of [ChineseHandwriting.SelectedCategory({ category: 'family' }), ChineseHandwriting.SelectedGroup({ index: 1 }), ChineseHandwriting.PreviousTargetPage(), ChineseHandwriting.NextTargetPage()]) {
      expect(Main.update(model, message)).toEqual([model, []])
    }
  })

  it('forwards speech rate and pitch while reading a completed English word in English', async () => {
    const [word] = Handwriting.update(Handwriting.init(), Handwriting.SetMode({ mode: 'words' }), true)
    const guide = Handwriting.currentGuide(word)
    const model = { ...createModel(), speechRate: 1.2, speechPitch: .9, language: 'zh' as const,
      handwriting: { ...word, progress: guide.strokes.map(points => points.length),
        contacts: [{ id: 0, stroke: 0, point: guide.strokes[0]!.at(-1)! }] } }
    const [opened] = Main.update(model, ClickedHandwriting())
    const [, commands] = Main.update(opened, Handwriting.PenEnded({ id: 0, revision: word.revision }))
    const spokenCommand = commands.find(command => command.name === 'HandwritingSpeakTarget')!
    await withSpeechMock(async spoken => {
      expect(await Effect.runPromise(spokenCommand.effect)).toEqual(Handwriting.TargetSpoken())
      expect(spoken).toEqual([{ text: guide.text, lang: 'en', rate: 1.2, pitch: .9 }])
    })
  })

  it.each([['upper', 'capital A'], ['lower', 'little a']] as const)('announces the case of a completed English letter (%s)', async (letterCase, text) => {
    const [writing] = Handwriting.update(Handwriting.init(), Handwriting.SetCase({ letterCase }), true)
    const guide = Handwriting.currentGuide(writing)
    const model = { ...createModel(), speechRate: 1.2, speechPitch: .9, language: 'zh' as const,
      handwriting: { ...writing, progress: guide.strokes.map(points => points.length),
        contacts: [{ id: 0, stroke: 0, point: guide.strokes[0]!.at(-1)! }] } }
    const [opened] = Main.update(model, ClickedHandwriting())
    const [, commands] = Main.update(opened, Handwriting.PenEnded({ id: 0, revision: writing.revision }))
    const spokenCommand = commands.find(command => command.name === 'HandwritingSpeakTarget')!
    await withSpeechMock(async spoken => {
      expect(await Effect.runPromise(spokenCommand.effect)).toEqual(Handwriting.TargetSpoken())
      expect(spoken).toEqual([{ text, lang: 'en', rate: 1.2, pitch: .9 }])
    })
  })

  it('forwards speech rate and pitch while teaching the completed Chinese character in Mandarin', async () => {
    const initial = ChineseHandwriting.init()
    const guide = ChineseHandwriting.currentGuide(initial)
    const stroke = guide.strokes.at(-1)!
    const model = { ...createModel(), speechRate: 1.3, speechPitch: .8, language: 'fr' as const,
      chineseHandwriting: { ...initial, progress: guide.strokes.map(points => points.length),
        contacts: [{ id: 0, stroke: guide.strokes.length - 1, point: stroke.at(-1)! }] } }
    const [opened] = Main.update(model, ClickedChineseHandwriting())
    const [, commands] = Main.update(opened, ChineseHandwriting.PenEnded({ id: 0, revision: 0 }))
    const spokenCommand = commands.find(command => command.name === 'ChineseHandwritingSpeakTarget')!
    await withSpeechMock(async spoken => {
      expect(await Effect.runPromise(spokenCommand.effect)).toEqual(ChineseHandwriting.TargetSpoken())
      expect(spoken).toEqual([{ text: guide.text, lang: 'zh-CN', rate: 1.3, pitch: .8 }])
    })
  })

  it('invalidates Chinese board events on navigation while preserving the traced progress', () => {
    const stroke = ChineseHandwriting.currentGuide(ChineseHandwriting.init()).strokes[0]!
    let progress: ReadonlyArray<number> = []
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedChineseHandwriting()),
      Story.message(ChineseHandwriting.PenStarted({ id: 0, ...stroke[0]!, revision: 0 })),
      Story.message(ChineseHandwriting.PenMoved({ id: 0, points: stroke.slice(1, 3), revision: 0 })),
      Story.model(model => { progress = model.chineseHandwriting.progress }),
      Story.message(ClickedLanding()),
      Story.message(ChineseHandwriting.NextTarget()),
      Story.message(ChineseHandwriting.PenStarted({ id: 1, ...stroke[0]!, revision: 1 })),
      Story.message(ClickedChineseHandwriting()),
      Story.message(ChineseHandwriting.PenMoved({ id: 0, points: stroke.slice(3), revision: 0 })),
      Story.message(ChineseHandwriting.PenEnded({ id: 0, revision: 0 })),
      Story.model(model => {
        expect(model.chineseHandwriting.progress).toEqual(progress)
        expect(model.chineseHandwriting).toMatchObject({ targetIndex: 0, revision: 1, contacts: [], pen: null })
      }), Story.Command.expectNone())
  })

  it('init returns correct initial state', () => {
    const [model] = Main.init()
    expect(model.page._tag).toBe('PageLanding')
    expect(model.darkMode).toBe('auto')
    expect(model.language).toBe('en')
    expect(model.showSettings).toBe(false)
    expect(model.speechRate).toBe(0.85)
    expect(model.speechPitch).toBe(1.1)
    expect(model.voiceLogEnabled).toBe(false)
    expect(model.counter.count).toBe(0)
    expect(model.findIt.enabledPacks).toEqual(FindIt.DEFAULT_EMOJI_PACK_KEYS)
    expect(model.talkingKeyboard.enabledPacks).toEqual(TalkingKeyboard.DEFAULT_WORD_PACK_KEYS)
    expect(model.bubbles).toStrictEqual({ bubbles: [], score: 0, nextId: 0, rainbowMode: false, sayColor: false, selectedColor: '', shapeMode: false, selectedShape: 'circle', shapePage: 0 })
    expect(model.growingNumbers).toStrictEqual(GrowingNumbers.init)
    expect(model.shapeWorkshop).toStrictEqual(ShapeWorkshop.init)
  })

  it('init loads persisted Find It emoji packs', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ findItEnabledPacks: ['numbers'] }))
    const [model] = Main.init()
    const numbers = new Set(FindIt.emojiPoolForPacks(['numbers']))

    expect(model.findIt.enabledPacks).toEqual(['numbers'])
    expect(model.findIt.grid.every(cell => numbers.has(cell.emoji))).toBe(true)
  })

  it('init loads persisted Talking Keyboard word packs', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ talkingKeyboardEnabledPacks: ['food', 'animals'] }))
    const [model] = Main.init()

    expect(model.talkingKeyboard.enabledPacks).toEqual(['food', 'animals'])
    expect(TalkingKeyboard.wordsFor('B', model.talkingKeyboard.enabledPacks).every(({ word }) =>
      ['food', 'animals'].includes(TalkingKeyboard.wordPackFor(word)),
    )).toBe(true)
  })

  it('init safely ignores legacy Bubbles selected color and pop-label settings', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      bubblesSelectedColor: 'rainbow',
      bubblesPopLabel: true,
    }))

    const [model] = Main.init()

    expect(model.bubbles.selectedColor).toBe('')
    expect(model.bubbles.rainbowMode).toBe(false)
    expect(model.bubbles).not.toHaveProperty('popLabel')
  })

  it('uses global speech settings for Counter speech commands', async () => {
    await withSpeechMock(async (spoken) => {
      const [_, cmds] = Main.update(
        { ...createModel(), speechRate: 1.7, speechPitch: 0.6 },
        Counter.PressedIncrement({ duration: 0 }),
      )
      const speakCmd = cmds.find(cmd => cmd.name === 'Speak')
      if (!speakCmd) throw new Error('missing Speak command')

      await Effect.runPromise(speakCmd.effect)

      expect(spoken).toEqual([{ text: 'one', rate: 1.7, pitch: 0.6, lang: 'en' }])
    })
  })

  it('uses global speech settings for Find It speech commands', async () => {
    await withSpeechMock(async (spoken) => {
      const findIt = {
        ...FindIt.init(false, ['fun']),
        grid: [{ id: 0, emoji: '🎈' }],
        target: '🎈',
      }
      const [_, cmds] = Main.update(
        { ...createModel(), speechRate: 1.4, speechPitch: 1.8, findIt },
        FindIt.ClickedCell({ id: 0 }),
      )
      const speakCmd = cmds.find(cmd => cmd.name === 'Speak')
      if (!speakCmd) throw new Error('missing Speak command')

      await Effect.runPromise(speakCmd.effect)

      expect(spoken).toEqual([{ text: 'Balloon', rate: 1.4, pitch: 1.8, lang: 'en' }])
    })
  })

  describe('schema boundaries', () => {
    const decodeMessage = S.decodeUnknownOption(Main.Message)
    const decodeModel = S.decodeUnknownOption(Main.Model)

    it('decodes supported language messages at the Foldkit message boundary', () => {
      const decoded = decodeMessage({ _tag: 'SetLanguage', value: 'zh-HK' })

      expect(Option.isSome(decoded)).toBe(true)
      if (Option.isSome(decoded)) {
        expect(decoded.value).toStrictEqual(SetLanguage({ value: 'zh-HK' }))
      }
    })

    it('rejects unsupported language messages before update can persist them', () => {
      const decoded = decodeMessage({ _tag: 'SetLanguage', value: 'xx' })

      expect(Option.isNone(decoded)).toBe(true)
    })

    it('keeps the app model schema honest about language and nested game state', () => {
      expect(Option.isSome(decodeModel(createModel()))).toBe(true)
      expect(Option.isNone(decodeModel({ ...createModel(), language: 'xx' }))).toBe(true)
      expect(Option.isNone(decodeModel({
        ...createModel(),
        counter: { ...createModel().counter, displayMode: 'huge' },
      }))).toBe(true)
      expect(Option.isNone(decodeModel({
        ...createModel(), dotShapes: { ...DotShapes.init(), revision: '0' },
      }))).toBe(true)
      expect(Option.isNone(decodeModel({
        ...createModel(), shapeMatch: { ...ShapeMatch.init(), round: '0' },
      }))).toBe(true)
    })

    it('decodes every Shape Match event through the root message schema', () => {
      const messages = [
        ClickedShapeMatch(),
        ShapeMatch.PickHome({ index: initialShapeMatchHome, round: 0, token: 0 }),
        ShapeMatch.SetMode({ mode: 'simple' }),
        ShapeMatch.MoveFinished({ round: 0, token: 1 }),
        ShapeMatch.ReplacementReady({ round: 0, token: 1 }),
        ShapeMatch.Entered(),
        ShapeMatch.FeedbackFinished({ round: 0, token: 1 }),
      ]
      for (const message of messages) {
        const decoded = decodeMessage(message)
        expect(Option.isSome(decoded), message._tag).toBe(true)
        if (Option.isSome(decoded)) expect(decoded.value).toEqual(message)
      }
    })

    it('rejects removed finite-round Shape Match actions at the root boundary', () => {
      for (const tag of ['ShapeMatchNext', 'ShapeMatchAgain', 'ShapeMatchReplay']) {
        expect(Option.isNone(decodeMessage({ _tag: tag, round: 0, token: 1 }))).toBe(true)
      }
    })

    it('decodes every Picnic Basket event through the root message schema', () => {
      const messages = [
        ClickedPicnicBasket(), PicnicBasket.Entered(),
        PicnicBasket.PickFood({ food: 'apple', round: 0, token: 1 }),
        PicnicBasket.FoodLanded({ round: 0, token: 2 }),
        PicnicBasket.OrderRefreshReady({ round: 0, token: 4 }),
        PicnicBasket.BasketArrived({ round: 1, token: 5 }),
        PicnicBasket.SetLength({ length: 2 }), PicnicBasket.SetRemember({ remember: false }),
        PicnicBasket.RepeatOrder({ round: 0, token: 2 }),
        PicnicBasket.FeedbackFinished({ round: 0, token: 1 }),
      ]
      for (const message of messages) {
        const decoded = decodeMessage(message)
        expect(Option.isSome(decoded), message._tag).toBe(true)
        if (Option.isSome(decoded)) expect(decoded.value).toEqual(message)
      }
      expect(Option.isNone(decodeModel({ ...createModel(), picnicBasket: { ...PicnicBasket.init(), choices: ['unknown'] } }))).toBe(true)
    })

    it('decodes every Dot Shapes event through the root message schema', () => {
      const messages = [
        ClickedDotShapes(),
        DotShapes.ContactStarted({ id: 0, x: 20, y: 30, dotId: null, revision: 0 }),
        DotShapes.ContactMoved({ id: 0, x: 25, y: 35, revision: 0 }),
        DotShapes.ContactEnded({ id: 0, x: 25, y: 35, moved: false, revision: 0 }),
        DotShapes.ContactCancelled({ id: 0, revision: 0 }),
        DotShapes.KeyboardPressed({ key: 'Enter', dotId: null, shift: false, revision: 0 }),
        DotShapes.Undo(), DotShapes.Clear(), DotShapes.SoundPlayed(),
      ]
      for (const message of messages) {
        const decoded = decodeMessage(message)
        expect(Option.isSome(decoded), message._tag).toBe(true)
        if (Option.isSome(decoded)) expect(decoded.value).toEqual(message)
      }
    })

    it('falls back to defaults when persisted settings fail schema decoding', () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        language: 'xx',
        darkMode: 'dark',
        muted: true,
      }))

      const [model, cmds] = Main.init()

      expect(model.language).toBe('en')
      expect(model.darkMode).toBe('auto')
      expect(model.muted).toBe(false)
      expect(cmds).toHaveLength(0)
    })
  })

  it('ClickedLanding sets page to landing', () => {
    Story.story(
      Main.update,
      Story.with({
        ...createModel(),
      }),
      Story.message(ClickedLanding()),
      Story.model((model) => {
        expect(model.page._tag).toBe('PageLanding')
      }),
      Story.Command.expectNone(),
    )
  })

  it('ClickedCounter sets page to counter', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedCounter()),
      Story.model((model) => {
        expect(model.page._tag).toBe('PageCounter')
      }),
      Story.Command.expectNone(),
    )
  })

  it('ClickedBubbles3d opens the 3D bubbles page', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedBubbles3d()),
      Story.model(model => {
        expect(model.page._tag).toBe('PageBubbles3d')
        expect(model.bubbles3d).toMatchObject({
          bubbles: [], score: 0, nextId: 0, revision: 0, selectedShape: 'sphere', shapePage: 0, selectedColor: '', lastCreation: null, lastCreationId: -1,
        })
      }),
      Story.Command.expectNone(),
    )
  })

  it.each([false, true])('forwards the root mute setting to 3D creation and popping: %s', muted => {
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted }),
      Story.message(ClickedBubbles3d()),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'sphere', color: '#FF4757', duration: 500, revision: 0, creationId: 0 })),
      Story.model(model => {
        expect(model.bubbles3d.bubbles).toEqual([Bubbles3d.makeBubble(0, 'sphere', '#FF4757', 500)])
        expect(model.bubbles3d.nextId).toBe(1)
      }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll(resolveBubbles3dChime, resolveBubbles3dSpeak),
      Story.message(Bubbles3d.ClickedPop({ id: 0, revision: 0 })),
      Story.model(model => {
        expect(model.bubbles3d.score).toBe(1)
        expect(model.bubbles3d.bubbles).toEqual([])
      }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll([{ name: 'Bubbles3dPlayPop' }, Bubbles3d.SoundPlayed()]),
      Story.Command.expectNone(),
    )
  })

  it('forwards root language, rate, and pitch to coloured 2D shape speech', async () => {
    await withSpeechMock(async spoken => {
      const [created, commands] = Main.update(
        { ...createModel(), language: 'en', speechRate: 1.3, speechPitch: 0.8,
          bubbles: { ...Bubbles.init(), shapeMode: true, selectedShape: 'triangle' } },
        Bubbles.ClickedColor({ color: '#2ED573', duration: 400 }),
      )
      expect(commands.map(command => command.name)).toEqual(['PlayChime', 'Speak'])
      for (const command of commands) {
        const result = await Effect.runPromise(command.effect)
        expect(result).toEqual(Bubbles.SoundPlayed())
        expect(Main.update(created, result)).toEqual([created, []])
      }
      expect(spoken).toEqual([{ text: 'green triangle', rate: 1.3, pitch: 0.8, lang: 'en' }])
    })
  })

  it('forwards root language, rate, and pitch to 3D creation speech', async () => {
    await withSpeechMock(async spoken => {
      const [created, commands] = Main.update(
        { ...createModel(), language: 'fr', speechRate: 1.6, speechPitch: 0.65 },
        Bubbles3d.CreatedBubble({ shape: 'cube', color: '#FF4757', duration: 1200, revision: 0, creationId: 0 }),
      )
      expect(commands.map(command => command.name)).toEqual(['Bubbles3dPlayChime', 'Bubbles3dSpeakCreation'])
      for (const command of commands) {
        const result = await Effect.runPromise(command.effect)
        expect(result).toEqual(Bubbles3d.SoundPlayed())
        expect(Main.update(created, result)).toEqual([created, []])
      }
      expect(spoken).toEqual([{ text: 'cube rouge', rate: 1.6, pitch: 0.65, lang: 'fr' }])
    })
  })

  it('delegates shape selection, page changes and clear while rejecting stale creations and pops', () => {
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedBubbles3d()),
      Story.message(Bubbles3d.SelectedShape({ shape: 'cube' })),
      Story.message(Bubbles3d.NextShapePage()),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'heart', color: 'rainbow', duration: 2200, revision: 0, creationId: 0 })),
      Story.model(model => {
        expect(model.bubbles3d.selectedShape).toBe('cube')
        expect(model.bubbles3d.shapePage).toBe(1)
        expect(model.bubbles3d.selectedColor).toBe('rainbow')
        expect(model.bubbles3d.bubbles).toEqual([Bubbles3d.makeBubble(0, 'heart', 'rainbow', 2200)])
      }),
      Story.message(Bubbles3d.ClickedPop({ id: 0, revision: 0 })),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'cube', color: '#1E90FF', duration: 600, revision: 0, creationId: 1 })),
      Story.message(Bubbles3d.ClickedClear()),
      Story.model(model => {
        expect(model.bubbles3d.clearing).toBe(true)
        expect(model.bubbles3d.bubbles.map(bubble => bubble.id)).toEqual([1])
        expect(model.bubbles3d.revision).toBe(0)
        expect(model.bubbles3d.clearToken).toBe(1)
      }),
      Story.message(Bubbles3d.ClearBubble({ id: 1, revision: 0, token: 1 })),
      Story.message(Bubbles3d.ClearCompleted({ revision: 0, token: 1 })),
      Story.model(model => {
        expect(model.bubbles3d.bubbles).toEqual([])
        expect(model.bubbles3d.score).toBe(0)
        expect(model.bubbles3d.revision).toBe(1)
        expect(model.bubbles3d.nextId).toBe(2)
        expect(model.bubbles3d.lastCreationId).toBe(1)
      }),
      Story.message(Bubbles3d.ClickedPop({ id: 1, revision: 0 })),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'sphere', color: '#FF4757', duration: 800, revision: 0, creationId: 2 })),
      Story.model(model => { expect(model.bubbles3d.bubbles).toEqual([]) }),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'sphere', color: '#FF4757', duration: 800, revision: 1, creationId: 2 })),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'sphere', color: '#FF4757', duration: 800, revision: 1, creationId: 2 })),
      Story.model(model => {
        expect(model.bubbles3d.score).toBe(0)
        expect(model.bubbles3d.bubbles).toEqual([Bubbles3d.makeBubble(2, 'sphere', '#FF4757', 800)])
        expect(model.bubbles3d.nextId).toBe(3)
      }),
      Story.Command.expectNone(),
    )
  })

  it.each([false, true])('delegates sequential 3D clearing with the root mute setting: %s', muted => {
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted }),
      Story.message(ClickedBubbles3d()),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'hemisphere', color: '#FF4757', duration: 500, revision: 0, creationId: 0 })),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll(resolveBubbles3dChime, resolveBubbles3dSpeak),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'egg', color: '#1E90FF', duration: 700, revision: 0, creationId: 1 })),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll(resolveBubbles3dChime, resolveBubbles3dSpeak),
      Story.message(Bubbles3d.ClickedClear()),
      Story.message(Bubbles3d.ClearBubble({ id: 0, revision: 0, token: 1 })),
      Story.model(model => {
        expect(model.bubbles3d.bubbles.map(bubble => bubble.id)).toEqual([1])
        expect(model.bubbles3d).toMatchObject({ clearing: true, score: 0, revision: 0 })
      }),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll([{ name: 'Bubbles3dPlayPop' }, Bubbles3d.SoundPlayed()]),
      Story.message(Bubbles3d.ClearBubble({ id: 1, revision: 0, token: 1 })),
      muted ? Story.Command.expectNone() : Story.Command.resolveAll([{ name: 'Bubbles3dPlayPop' }, Bubbles3d.SoundPlayed()]),
      Story.message(Bubbles3d.ClearCompleted({ revision: 0, token: 1 })),
      Story.model(model => {
        expect(model.bubbles3d).toMatchObject({ bubbles: [], clearing: false, score: 0, revision: 1, clearToken: 1, nextId: 2 })
      }),
      Story.Command.expectNone(),
    )
  })

  it('preserves a partially cleared 3D round when navigating away and back', () => {
    let previous: Bubbles3d.Model | undefined
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedBubbles3d()),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'hemisphere', color: '#FF4757', duration: 500, revision: 0, creationId: 0 })),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'egg', color: '#1E90FF', duration: 700, revision: 0, creationId: 1 })),
      Story.message(Bubbles3d.ClickedClear()),
      Story.message(Bubbles3d.ClearBubble({ id: 0, revision: 0, token: 1 })),
      Story.message(ClickedLanding()),
      Story.model(model => {
        previous = model.bubbles3d
        expect(model.bubbles3d.clearToken).toBe(2)
      }),
      Story.message(Bubbles3d.ClearBubble({ id: 1, revision: 0, token: 1 })),
      Story.message(Bubbles3d.ClearBubble({ id: 1, revision: 0, token: 2 })),
      Story.message(Bubbles3d.ClearCompleted({ revision: 0, token: 1 })),
      Story.message(Bubbles3d.ClearCompleted({ revision: 0, token: 2 })),
      Story.model(model => { expect(model.bubbles3d).toBe(previous) }),
      Story.message(ClickedBubbles3d()),
      Story.message(Bubbles3d.ClearBubble({ id: 1, revision: 0, token: 1 })),
      Story.message(Bubbles3d.ClearCompleted({ revision: 0, token: 1 })),
      Story.model(model => {
        expect(model.bubbles3d).toBe(previous)
        expect(model.bubbles3d).toMatchObject({ clearing: true, clearToken: 2, revision: 0 })
        expect(model.bubbles3d.bubbles.map(bubble => bubble.id)).toEqual([1])
      }),
      Story.message(Bubbles3d.ClearBubble({ id: 1, revision: 0, token: 2 })),
      Story.message(Bubbles3d.ClearCompleted({ revision: 0, token: 2 })),
      Story.model(model => { expect(model.bubbles3d).toMatchObject({ clearing: false, bubbles: [], revision: 1 }) }),
      Story.Command.expectNone(),
    )
  })

  it('preserves 3D bubble state when navigating away and back', () => {
    let previous: Bubbles3d.Model | undefined
    Story.story(
      Main.update,
      Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedBubbles3d()),
      Story.message(Bubbles3d.SelectedShape({ shape: 'heart' })),
      Story.message(Bubbles3d.NextShapePage()),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'sphere', color: '#FF4757', duration: 0, revision: 0, creationId: 0 })),
      Story.message(Bubbles3d.CreatedBubble({ shape: 'heart', color: '#FF69B4', duration: 1500, revision: 0, creationId: 1 })),
      Story.message(Bubbles3d.ClickedPop({ id: 0, revision: 0 })),
      Story.model(model => { previous = model.bubbles3d }),
      Story.message(ClickedLanding()),
      Story.model(model => {
        expect(model.page._tag).toBe('PageLanding')
        expect(model.bubbles3d).toBe(previous)
      }),
      Story.message(ClickedBubbles3d()),
      Story.model(model => {
        expect(model.page._tag).toBe('PageBubbles3d')
        expect(model.bubbles3d).toBe(previous)
        expect(model.bubbles3d.score).toBe(1)
      }),
      Story.Command.expectNone(),
    )
  })

  it('delegates Counter cancellation without completing other held buttons', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedCounter()),
      Story.message(Counter.PointerDown({ pointerId: 7, timeStamp: 100, button: 'inc' })),
      Story.message(Counter.PointerDown({ pointerId: 8, timeStamp: 200, button: 'dec' })),
      Story.message(Counter.PressCancelled({ pointerId: 7 })),
      Story.model(model => {
        expect(model.counter.presses).toEqual([{ pointerId: 8, timeStamp: 200, button: 'dec' }])
        expect(model.counter.holding).toBe(true)
        expect(model.counter.pressedButton).toBe('dec')
        expect(model.counter.count).toBe(0)
      }),
      Story.Command.expectNone(),
      Story.message(Counter.PressCancelled({ pointerId: 8 })),
      Story.model(model => {
        expect(model.counter.presses).toEqual([])
        expect(model.counter.holding).toBe(false)
        expect(model.counter.pressedButton).toBeNull()
        expect(model.counter.count).toBe(0)
      }),
      Story.Command.expectNone(),
    )
  })

  it.each([
    { destination: 'landing', message: ClickedLanding(), page: 'PageLanding' },
    { destination: 'Find It', message: ClickedFindIt(), page: 'PageFindIt' },
    { destination: 'Bubbles', message: ClickedBubbles(), page: 'PageBubbles' },
    { destination: '3D Bubbles', message: ClickedBubbles3d(), page: 'PageBubbles3d' },
    { destination: 'Memory', message: ClickedMemory(), page: 'PageMemory' },
    { destination: 'Magnetic Blocks', message: ClickedMagneticBlocks(), page: 'PageMagneticBlocks' },
    { destination: 'Talking Keyboard', message: ClickedTalkingKeyboard(), page: 'PageTalkingKeyboard' },
    { destination: 'Growing Numbers', message: ClickedGrowingNumbers(), page: 'PageGrowingNumbers' },
    { destination: 'Shape Workshop', message: ClickedShapeWorkshop(), page: 'PageShapeWorkshop' },
  ])('clears Counter holds when navigating to $destination and ignores their late releases', ({ message, page }) => {
    const base = createModel()
    Story.story(
      Main.update,
      Story.with({ ...base, counter: { ...base.counter, count: 42, fontSize: 8, displayMode: 'word' as const, tiltGravity: true } }),
      Story.message(ClickedCounter()),
      Story.message(Counter.PointerDown({ pointerId: 7, timeStamp: 100, button: 'inc' })),
      Story.message(Counter.PointerDown({ pointerId: 8, timeStamp: 200, button: 'dec' })),
      Story.message(message),
      ...(message._tag === 'ClickedShapeWorkshop' ? [
        Story.Command.resolve(ShapeWorkshop.ShuffleDeck({ revision: 1 }), ShapeWorkshop.Shuffled({ revision: 1, seed: 91 })),
      ] : []),
      Story.model(model => {
        expect(model.page._tag).toBe(page)
        expect(model.counter).toEqual({ ...base.counter, count: 42, fontSize: 8, displayMode: 'word', tiltGravity: true })
      }),
      Story.Command.expectNone(),
      Story.message(Counter.PressedIncrement({ pointerId: 7, button: 'inc', duration: 500 })),
      Story.message(Counter.PressedDecrement({ pointerId: 8, button: 'dec', duration: 700 })),
      Story.model(model => {
        expect(model.counter.count).toBe(42)
        expect(model.counter.fontSize).toBe(8)
        expect(model.counter.presses).toEqual([])
      }),
      Story.Command.expectNone(),
      Story.message(ClickedCounter()),
      Story.model(model => {
        expect(model.page._tag).toBe('PageCounter')
        expect(model.counter.holding).toBe(false)
        expect(model.counter.pressedButton).toBeNull()
        expect(model.counter.presses).toEqual([])
      }),
      Story.Command.expectNone(),
    )
  })

  it('keeps concurrent landing and settings reorder gestures from stealing each other', () => {
    const base = createModel()
    Story.story(
      Main.update,
      Story.with({ ...base, showSettings: true }),
      Story.message(LandingDragStarted({ index: 0 })),
      Story.message(LandingSettingsDragStarted({ index: 2 })),
      Story.message(LandingSettingsDroppedOn({ index: 1 })),
      Story.Command.resolveAll(resolveSettings),
      Story.message(LandingSettingsDragEnded()),
      Story.model(model => {
        expect(model.landingOrder).toEqual(base.landingOrder)
        expect(model.landingDragIndex).toBe(0)
        expect(model.landingDragSource).toBe('landing')
      }),
      Story.message(LandingDroppedOn({ index: 1 })),
      Story.Command.resolveAll(resolveSettings),
      Story.model(model => {
        expect(model.landingOrder.slice(0, 2)).toEqual([1, 0])
        expect(model.landingDragSource).toBeNull()
      }),
      Story.message(LandingSettingsDragStarted({ index: 0 })),
      Story.message(LandingDragStarted({ index: 2 })),
      Story.message(LandingDroppedOn({ index: 1 })),
      Story.message(LandingDragEnded()),
      Story.model(model => {
        expect(model.landingOrder.slice(0, 2)).toEqual([1, 0])
        expect(model.landingDragIndex).toBe(0)
        expect(model.landingDragSource).toBe('settings')
      }),
      Story.message(LandingSettingsDragEnded()),
      Story.Command.expectNone(),
    )
  })

  it.each([ClickedFindIt(), ClickedSettings()])('clears reorders on navigation or settings close and rejects late drops ($_tag)', message => {
    const base = createModel()
    Story.story(
      Main.update,
      Story.with({ ...base, showSettings: true }),
      Story.message(LandingSettingsDragStarted({ index: 0 })),
      Story.message(MusicBox.SongDragStarted({ index: 0 })),
      Story.message(message),
      Story.model(model => {
        expect(model.landingDragIndex).toBe(-1)
        expect(model.landingDragSource).toBeNull()
        expect(model.musicBox.dragIndex).toBe(-1)
      }),
      Story.message(LandingSettingsDroppedOn({ index: 1 })),
      Story.Command.resolveAll(resolveSettings),
      Story.message(MusicBox.SongDroppedOn({ index: 1 })),
      Story.Command.resolveAll(resolveSettings),
      Story.model(model => {
        expect(model.landingOrder).toEqual(base.landingOrder)
        expect(model.musicBox.songOrder).toEqual(base.musicBox.songOrder)
      }),
      Story.Command.expectNone(),
    )
  })

  it('rejects malformed reorder starts and targets', () => {
    const base = createModel()
    for (const index of [-1, 0.5, NaN, Infinity, LANDING_GAME_COUNT]) {
      expect(Main.update(base, LandingDragStarted({ index }))).toEqual([base, []])
      expect(Main.update(base, LandingSettingsDragStarted({ index }))).toEqual([base, []])
    }
    Story.story(
      Main.update,
      Story.with(base),
      Story.message(LandingSettingsDragStarted({ index: 0 })),
      Story.message(LandingSettingsDroppedOn({ index: -1 })),
      Story.Command.resolveAll(resolveSettings),
      Story.model(model => {
        expect(model.landingOrder).toEqual(base.landingOrder)
        expect(model.landingDragSource).toBeNull()
      }),
      Story.Command.expectNone(),
    )
  })

  it('ClickedFindIt sets page to find it', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedFindIt()),
      Story.model((model) => {
        expect(model.page._tag).toBe('PageFindIt')
      }),
      Story.Command.expectNone(),
    )
  })

  it('opens both visual geometry games', () => {
    const [growingNumbers] = Main.update(createModel(), ClickedGrowingNumbers())
    const [shapeWorkshop] = Main.update(createModel(), ClickedShapeWorkshop())

    expect(growingNumbers.page._tag).toBe('PageGrowingNumbers')
    expect(shapeWorkshop.page._tag).toBe('PageShapeWorkshop')
  })

  it('routes pattern selection and invalidates a copied card on exit', () => {
    const [playing] = Main.update({ ...createModel(), muted: true }, ClickedGrowingNumbers())
    const [selected] = Main.update(playing, GrowingNumbers.SelectedSequence({ index: 3 }))
    expect(selected.growingNumbers.puzzleIndex).toBe(3)
    const [next, commands] = Main.update(selected, GrowingNumbers.RevealNext())
    expect(next.growingNumbers.animationPending).toBe(true)
    expect(commands.map(c => c.name)).toEqual(['GrowingNumbersScrollToNewest'])
    const [home] = Main.update(next, ClickedLanding())
    expect(home.growingNumbers.animationPending).toBe(false)
    const finish = GrowingNumbers.SequenceScrolled({ puzzleIndex: 3, revealedTermCount: 2, token: next.growingNumbers.animationToken })
    expect(Main.update(home, finish)[0].growingNumbers).toEqual(home.growingNumbers)
    expect(Main.update(home, GrowingNumbers.RevealNext())[1]).toEqual([])
  })

  it('keeps a shuffled workshop when coming back and rejects interrupted draws and drops', () => {
    const [first] = Main.update({ ...createModel(), muted: true }, ClickedShapeWorkshop())
    const result = ShapeWorkshop.Shuffled({ seed: 27, revision: first.shapeWorkshop.revision })
    const [left] = Main.update(first, ClickedLanding())
    expect(Main.update(left, result)[0]).toStrictEqual(left)
    const [second] = Main.update(left, ClickedShapeWorkshop())
    expect(Main.update(second, result)[0].shapeWorkshop).toEqual(second.shapeWorkshop)
    const [ready] = Main.update(second, ShapeWorkshop.Shuffled({ seed: 384, revision: second.shapeWorkshop.revision }))
    const [flying] = Main.update(ready, ShapeWorkshop.TapPiece({ index: 0 }))
    const [home] = Main.update(flying, ClickedLanding())
    const [back, commands] = Main.update(home, ClickedShapeWorkshop())
    expect(commands).toHaveLength(0)
    expect(ShapeWorkshop.currentPuzzle(back.shapeWorkshop)).toEqual(ShapeWorkshop.currentPuzzle(ready.shapeWorkshop))
    expect(back.shapeWorkshop.placedPieceIds).toEqual([0])
    const late = ShapeWorkshop.DroppedPiece({ index: 1, revision: ready.shapeWorkshop.revision })
    expect(Main.update(back, late)[0].shapeWorkshop).toEqual(back.shapeWorkshop)
    const [dropped] = Main.update(back, ShapeWorkshop.DroppedPiece({ index: 1, revision: back.shapeWorkshop.revision }))
    expect(dropped.shapeWorkshop.placedPieceIds).toEqual([0, 1])
  })

  it('delegates both visual geometry game messages', () => {
    const [base] = Main.update(createModel(), ClickedGrowingNumbers())
    const [growingNumbers] = Main.update({ ...base, growingNumbers: { ...base.growingNumbers, mode: 'quiz' } }, GrowingNumbers.ChooseGrowth({ amount: 1 }))
    const [opening] = Main.update(createModel(), ClickedShapeWorkshop())
    const [playing] = Main.update(opening, ShapeWorkshop.Shuffled({ seed: 12, revision: opening.shapeWorkshop.revision }))
    const [shapeWorkshopFlying] = Main.update(playing, ShapeWorkshop.TapPiece({ index: 0 }))
    const [shapeWorkshop] = Main.update(shapeWorkshopFlying, ShapeWorkshop.PieceFlightFinished({ index: 0, token: shapeWorkshopFlying.shapeWorkshop.animationToken }))

    expect(growingNumbers.growingNumbers.status).toBe('correct')
    expect(shapeWorkshop.shapeWorkshop.placedPieceIds).toEqual([0])
  })

  it('toggles landing game visibility while keeping at least one game visible', () => {
    const base = createModel()
    const hiddenExceptCounter = base.landingOrder.map(index => index !== 0)
    const [hidden] = Main.update(base, LandingToggleGameVisibility({ index: 1 }))
    const [unchanged] = Main.update(
      { ...base, landingHiddenGames: hiddenExceptCounter },
      LandingToggleGameVisibility({ index: 0 }),
    )

    expect(hidden.landingHiddenGames[1]).toBe(true)
    expect(unchanged.landingHiddenGames).toEqual(hiddenExceptCounter)
  })

  it('shows Phoneme Garden by default and honors a saved visibility choice', () => {
    const model = createModel()
    const phonemeGardenIndex = LANDING_GAMES.findIndex(game => game.title === 'phonemeGardenTitle')

    expect(phonemeGardenIndex).toBeGreaterThanOrEqual(0)
    expect(model.landingHiddenGames[phonemeGardenIndex]).toBe(false)
    expect(model.landingOrder).toContain(phonemeGardenIndex)
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      landingHiddenGames: model.landingOrder.map(index => index === phonemeGardenIndex),
    }))
    expect(Main.init()[0].landingHiddenGames[phonemeGardenIndex]).toBe(true)
  })

  it('reorders all landing games from settings', () => {
    const [dragging] = Main.update(createModel(), LandingSettingsDragStarted({ index: 0 }))
    const [dropped] = Main.update(dragging, LandingSettingsDroppedOn({ index: 2 }))

    expect(dropped.landingOrder).toEqual([1, 2, 0, ...Array.from({ length: LANDING_GAME_COUNT - 3 }, (_, i) => i + 3)])
    expect(dropped.landingDragIndex).toBe(-1)
  })

  it('reorders only visible landing games from the landing page', () => {
    const base = { ...createModel(), landingHiddenGames: Array.from({ length: LANDING_GAME_COUNT }, (_, index) => index === 1) }
    const [dragging] = Main.update(base, LandingDragStarted({ index: 0 }))
    const [dropped] = Main.update(dragging, LandingDroppedOn({ index: 1 }))

    expect(dropped.landingOrder).toEqual([1, 2, 0, ...Array.from({ length: LANDING_GAME_COUNT - 3 }, (_, i) => i + 3)])
    expect(dropped.landingHiddenGames[1]).toBe(true)
    expect(dropped.landingDragIndex).toBe(-1)
  })

  it('ClickedBubbles sets page to bubbles', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedBubbles()),
      Story.model((model) => {
        expect(model.page._tag).toBe('PageBubbles')
      }),
      Story.Command.expectNone(),
    )
  })

  it('ClickedMagneticBlocks opens Magnetic Blocks', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedMagneticBlocks()),
      Story.model((model) => {
        expect(model.page._tag).toBe('PageMagneticBlocks')
      }),
      Story.Command.expectNone(),
    )
  })

  it('zooms only the active Magnetic Blocks view, one step per release', () => {
    const initial = createModel()
    const zoomIn = MagneticBlocks.ZoomView({ direction: 'in' })
    const zoomOut = MagneticBlocks.ZoomView({ direction: 'out' })
    expect(Main.update(initial, zoomIn)).toEqual([initial, []])
    Story.story(Main.update, Story.with(initial),
      Story.message(ClickedMagneticBlocks()),
      Story.message(zoomIn),
      Story.model(model => expect(model.magneticBlocks).toEqual({ ...MagneticBlocks.init, zoomSteps: 1 })),
      Story.message(zoomOut),
      Story.message(zoomOut),
      Story.model(model => expect(model.magneticBlocks).toEqual({ ...MagneticBlocks.init, zoomSteps: -1 })),
      Story.Command.expectNone())
  })

  it('speaks counts and current rectangle dimensions using the root language and voice settings', async () => {
    const initial: Main.Model = { ...createModel(), language: 'fr', muted: false, speechRate: .65, speechPitch: 1.3 }
    const tap = MagneticBlocks.TappedGroup({ count: 18, rectangle: { rows: 3, columns: 6 } })
    const [opened] = Main.update(initial, ClickedMagneticBlocks())
    await withSpeechMock(async spoken => {
      for (const [language, count, rectangle, text] of [
        ['fr', 6, null, '6'],
        ['en', 18, { rows: 3, columns: 6 }, '18 is a 3 by 6 rectangle'],
        ['en', 18, { rows: 6, columns: 3 }, '18 is a 6 by 3 rectangle'],
        ['en', 25, { rows: 5, columns: 5 }, '25 is a 5 by 5 square'],
        ['en', 49, null, '49'],
        ['en', 100, { rows: 10, columns: 10 }, '100 is a 10 by 10 square'],
        ['fr', 18, { rows: 3, columns: 6 }, '18 blocs forment un rectangle de 3 par 6'],
      ] as const) {
        const [, commands] = Main.update({ ...opened, language }, MagneticBlocks.TappedGroup({ count, rectangle }))
        expect(commands.map(command => command.name)).toEqual(['MagneticBlocksSpeakCount'])
        expect(await Effect.runPromise(commands[0]!.effect)).toEqual(MagneticBlocks.CountSpoken())
        expect(spoken.at(-1)).toEqual({ text, lang: language, rate: .65, pitch: 1.3 })
      }
      expect(spoken).toHaveLength(7)
    })
    expect(Main.update(initial, tap)).toEqual([initial, []])
    expect(Main.update(initial, MagneticBlocks.CenterView())).toEqual([initial, []])
    expect(Main.update({ ...opened, muted: true }, tap)[1]).toEqual([])
    for (const count of [0, 1.5, Number.MAX_SAFE_INTEGER + 1, NaN]) {
      expect(Main.update(opened, MagneticBlocks.TappedGroup({ count, rectangle: null }))[1]).toEqual([])
    }
    for (const rectangle of [{ rows: 3, columns: 5 }, { rows: 1.5, columns: 12 }, { rows: -3, columns: -6 }]) {
      expect(Main.update(opened, MagneticBlocks.TappedGroup({ count: 18, rectangle }))[1]).toEqual([])
    }
    Story.story(Main.update, Story.with(opened),
      Story.message(tap),
      Story.Command.resolveAll([{ name: 'MagneticBlocksSpeakCount' }, MagneticBlocks.CountSpoken()]),
      Story.message(MagneticBlocks.CenterView()),
      Story.model(model => expect(model.magneticBlocks).toEqual({ ...MagneticBlocks.init, centerId: 1 })),
      Story.Command.expectNone())
  })

  it('ClickedTalkingKeyboard opens Talking Keyboard', () => {
    Story.story(
      Main.update,
      Story.with(createModel()),
      Story.message(ClickedTalkingKeyboard()),
      Story.model((model) => {
        expect(model.page._tag).toBe('PageTalkingKeyboard')
      }),
      Story.Command.expectNone(),
    )
  })

  it('dark mode cycles auto -> light -> dark -> auto', () => {
    const base = createModel()

    Story.story(
      Main.update,
      Story.with({ ...base, darkMode: 'auto' }),
      Story.message(ClickedDarkMode()),
      Story.model((model) => {
        expect(model.darkMode).toBe('light')
      }),
      Story.Command.resolveAll(resolveSettings),
      Story.Command.expectNone(),
    )

    Story.story(
      Main.update,
      Story.with({ ...base, darkMode: 'light' }),
      Story.message(ClickedDarkMode()),
      Story.model((model) => {
        expect(model.darkMode).toBe('dark')
      }),
      Story.Command.resolveAll(resolveSettings),
      Story.Command.expectNone(),
    )

    Story.story(
      Main.update,
      Story.with({ ...base, darkMode: 'dark' }),
      Story.message(ClickedDarkMode()),
      Story.model((model) => {
        expect(model.darkMode).toBe('auto')
      }),
      Story.Command.resolveAll(resolveSettings),
      Story.Command.expectNone(),
    )
  })

  describe('settings import', () => {
    it('filters out-of-bounds song indices', () => {
      const defaultOrder = MusicBox.SONGS.map((_, index) => index)
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(ImportedSettings({
          data: JSON.stringify({
            version: 1,
            settings: {
              language: 'en',
              musicBoxSongOrder: [0, 999, 1, -1],
              musicBoxHiddenSongs: [false, true],
            },
          }),
        })),
        Story.model((model) => {
          expect(model.musicBox.songOrder.slice(0, 2)).toEqual([0, 1])
          expect(model.musicBox.songOrder).toHaveLength(MusicBox.SONGS.length)
          expect(new Set(model.musicBox.songOrder).size).toBe(MusicBox.SONGS.length)
          expect(model.musicBox.songOrder.slice(2)).toEqual(defaultOrder.slice(2))
          expect(model.musicBox.hiddenSongs).toHaveLength(MusicBox.SONGS.length)
          expect(model.musicBox.hiddenSongs[1]).toBe(true)
        }),
        Story.Command.resolveAll(resolveSettings),
        Story.Command.expectNone(),
      )
    })

    it('rejects invalid persisted counter display modes at the schema boundary', () => {
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(ImportedSettings({
          data: JSON.stringify({
            version: 1,
            settings: {
              language: 'fr',
              counterDisplayMode: 'huge',
            },
          }),
        })),
        Story.model((model) => {
          expect(model.language).toBe('en')
          expect(model.counter.displayMode).toBe('number')
          expect(model.importExportMessage).toBeTruthy()
        }),
        Story.Command.expectNone(),
      )
    })

    it('rejects wrong version', () => {
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(ImportedSettings({
          data: JSON.stringify({
            version: 999,
            settings: { language: 'en' },
          }),
        })),
        Story.model((model) => {
          expect(model.importExportMessage).toBeTruthy()
        }),
        Story.Command.expectNone(),
      )
    })

    it('rejects malformed settings payloads with no persistence command', () => {
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(ImportedSettings({
          data: JSON.stringify({
            version: 1,
            settings: {
              language: 42,
            },
          }),
        })),
        Story.model((model) => {
          expect(model.importExportMessage).toBeTruthy()
        }),
        Story.Command.expectNone(),
      )
    })

    it('rejects unsupported language codes with no persistence command', () => {
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(ImportedSettings({
          data: JSON.stringify({
            version: 1,
            settings: {
              language: 'xx',
            },
          }),
        })),
        Story.model((model) => {
          expect(model.language).toBe('en')
          expect(model.importExportMessage).toBeTruthy()
        }),
        Story.Command.expectNone(),
      )
    })

    it('resolves PersistSettings command', () => {
      Story.story(
        Main.update,
        Story.with(createModel()),
        Story.message(ClickedDarkMode()),
        Story.model((model) => {
          expect(model.darkMode).toBe('light')
        }),
        Story.Command.resolveAll(resolveSettings),
        Story.Command.expectNone(),
      )
    })

    it('runs PersistSettings effect to write current settings', async () => {
      const [next, cmds] = Main.update(createModel(), ClickedDarkMode())
      const cmd = cmds[0]
      expect(cmd?.name).toBe('PersistSettings')
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull()

      if (!cmd) throw new Error('missing PersistSettings command')
      const result = await Effect.runPromise(cmd.effect)
      expect(result).toStrictEqual(SettingsPersisted())

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { darkMode?: string }
      expect(stored.darkMode).toBe(next.darkMode)
    })

    it('persists a schema-decoded language change through a command effect', async () => {
      const decodeMessage = S.decodeUnknownOption(Main.Message)
      const decoded = decodeMessage({ _tag: 'SetLanguage', value: 'ja' })
      if (Option.isNone(decoded)) throw new Error('SetLanguage should decode')

      const [next, cmds] = Main.update(createModel(), decoded.value)
      const cmd = cmds[0]

      expect(next.language).toBe('ja')
      expect(cmd?.name).toBe('PersistSettings')
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull()

      if (!cmd) throw new Error('missing PersistSettings command')
      const result = await Effect.runPromise(cmd.effect)
      expect(result).toStrictEqual(SettingsPersisted())

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { language?: string }
      expect(stored.language).toBe('ja')
    })

    it('persists successfully imported global speech settings through a command effect', async () => {
      const data = JSON.stringify({
        version: 1,
        settings: {
          language: 'fr',
          muted: true,
          speechRate: 1.7,
          speechPitch: 0.6,
          findItEnabledPacks: ['numbers'],
        },
      })
      const [next, cmds] = Main.update(createModel(), ImportedSettings({ data }))
      const cmd = cmds[0]
      const numbers = new Set(FindIt.emojiPoolForPacks(['numbers']))

      expect(next.language).toBe('fr')
      expect(next.muted).toBe(true)
      expect(next.speechRate).toBe(1.7)
      expect(next.speechPitch).toBe(0.6)
      expect(next.findIt.enabledPacks).toEqual(['numbers'])
      expect(next.findIt.grid.every(cell => numbers.has(cell.emoji))).toBe(true)
      expect(cmd?.name).toBe('PersistSettings')
      expect(localStorage.getItem(STORAGE_KEY)).toBeNull()

      if (!cmd) throw new Error('missing PersistSettings command')
      await Effect.runPromise(cmd.effect)

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { language?: string; muted?: boolean; speechRate?: number; speechPitch?: number; findItEnabledPacks?: string[] }
      expect(stored.language).toBe('fr')
      expect(stored.muted).toBe(true)
      expect(stored.speechRate).toBe(1.7)
      expect(stored.speechPitch).toBe(0.6)
      expect(stored.findItEnabledPacks).toEqual(['numbers'])
    })

    it('persists MusicBox drum volume and loads it on init', async () => {
      const [next, cmds] = Main.update(createModel(), MusicBox.SetDrumVolume({ value: 0.35 }))
      const cmd = cmds[0]

      expect(next.musicBox.drumVolume).toBe(0.35)
      expect(cmd?.name).toBe('PersistSettings')
      if (!cmd) throw new Error('missing PersistSettings command')

      await Effect.runPromise(cmd.effect)

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { musicBoxDrumVolume?: number }
      expect(stored.musicBoxDrumVolume).toBe(0.35)

      const [loaded] = Main.init()
      expect(loaded.musicBox.drumVolume).toBe(0.35)
    })

    it('does not export or persist transient and legacy Bubbles settings', async () => {
      const customized = {
        ...createModel(),
        bubbles: {
          ...createModel().bubbles,
          selectedColor: 'rainbow',
          rainbowMode: true,
        },
      }
      const [exported] = Main.update(customized, ExportSettings())
      const exportedData = JSON.parse(exported.exportData) as { settings: Record<string, unknown> }

      expect(exportedData.settings).not.toHaveProperty('bubblesPopLabel')
      expect(exportedData.settings).not.toHaveProperty('bubblesSelectedColor')

      localStorage.setItem(STORAGE_KEY, JSON.stringify({ bubblesPopLabel: true }))
      const [_, cmds] = Main.update(customized, Bubbles.SetSayColor({ value: true }))
      const cmd = cmds[0]
      expect(cmd?.name).toBe('PersistSettings')
      if (!cmd) throw new Error('missing PersistSettings command')

      await Effect.runPromise(cmd.effect)
      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as Record<string, unknown>
      expect(stored).not.toHaveProperty('bubblesPopLabel')
      expect(stored).not.toHaveProperty('bubblesSelectedColor')
    })

    it('ApplyImport closes the overlay and persists through a command effect', async () => {
      const data = JSON.stringify({
        version: 1,
        settings: {
          language: 'de',
        },
      })
      const base = Main.update(createModel(), SetExportData({ value: data }))[0]
      const [next, cmds] = Main.update({ ...base, settingsOverlay: 'import' }, ApplyImport())
      const cmd = cmds[0]

      expect(next.settingsOverlay).toBe('')
      expect(next.language).toBe('de')
      expect(cmd?.name).toBe('PersistSettings')

      if (!cmd) throw new Error('missing PersistSettings command')
      await Effect.runPromise(cmd.effect)

      const stored = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}') as { language?: string }
      expect(stored.language).toBe('de')
    })

    it('roundtrips exported settings into a fresh model', () => {
      const order = MusicBox.SONGS.map((_, index) => index)
      const reorderedSongs = order.length > 1 ? [order[1]!, order[0]!, ...order.slice(2)] : order
      const hiddenSongs = MusicBox.SONGS.map((_, index) => index === 1)
      const landingOrder = createModel().landingOrder
      const reorderedLanding = landingOrder.length > 1
        ? [landingOrder[1]!, landingOrder[0]!, ...landingOrder.slice(2)]
        : landingOrder
      const landingHiddenGames = landingOrder.map(index => index === 2)
      const customized = {
        ...createModel(),
        language: 'ja' as const,
        darkMode: 'dark' as const,
        muted: true,
        speechRate: 1.6,
        speechPitch: 0.7,
        voiceLogEnabled: true,
        counter: {
          ...createModel().counter,
          displayMode: 'both' as const,
        },
        findIt: {
          ...createModel().findIt,
          anyWins: true,
          voiceMode: true,
          pairsMode: true,
          enabledPacks: ['numbers'] as FindIt.EmojiPackKey[],
        },
        bubbles: {
          ...createModel().bubbles,
          sayColor: true,
          selectedColor: 'rainbow',
          rainbowMode: true,
        },
        memory: {
          ...createModel().memory,
          enabledPacks: ['animals'] as FindIt.EmojiPackKey[],
        },
        talkingKeyboard: TalkingKeyboard.init(['food', 'nature']),
        musicBox: {
          ...createModel().musicBox,
          selectedSong: 0,
          drumVolume: 0.4,
          songOrder: reorderedSongs,
          hiddenSongs,
        },
        landingOrder: reorderedLanding,
        landingHiddenGames,
      }
      const [exported] = Main.update(customized, ExportSettings())
      const [imported, cmds] = Main.update(
        { ...createModel(), exportData: exported.exportData, settingsOverlay: 'import' },
        ApplyImport(),
      )
      const numbers = new Set(FindIt.emojiPoolForPacks(['numbers']))

      expect(imported.settingsOverlay).toBe('')
      expect(imported.language).toBe(customized.language)
      expect(imported.darkMode).toBe(customized.darkMode)
      expect(imported.muted).toBe(customized.muted)
      expect(imported.speechRate).toBe(customized.speechRate)
      expect(imported.speechPitch).toBe(customized.speechPitch)
      expect(imported.voiceLogEnabled).toBe(true)
      expect(imported.counter.displayMode).toBe(customized.counter.displayMode)
      expect(imported.findIt.anyWins).toBe(customized.findIt.anyWins)
      expect(imported.findIt.voiceMode).toBe(customized.findIt.voiceMode)
      expect(imported.findIt.pairsMode).toBe(customized.findIt.pairsMode)
      expect(imported.findIt.enabledPacks).toEqual(customized.findIt.enabledPacks)
      expect(imported.findIt.grid.every(cell => segmentEmoji(cell.emoji).every(emoji => numbers.has(emoji)))).toBe(true)
      expect(imported.bubbles.sayColor).toBe(customized.bubbles.sayColor)
      expect(imported.bubbles.selectedColor).toBe('')
      expect(imported.bubbles.rainbowMode).toBe(false)
      expect(imported.memory.enabledPacks).toEqual(customized.memory.enabledPacks)
      expect(imported.talkingKeyboard.enabledPacks).toEqual(customized.talkingKeyboard.enabledPacks)
      expect(imported.memory.deck.every(card => FindIt.emojiPoolForPacks(customized.memory.enabledPacks).includes(card.value))).toBe(true)
      expect(imported.musicBox.songOrder).toEqual(customized.musicBox.songOrder)
      expect(imported.musicBox.hiddenSongs).toEqual(customized.musicBox.hiddenSongs)
      expect(imported.musicBox.drumVolume).toBe(customized.musicBox.drumVolume)
      expect(imported.landingOrder).toEqual(customized.landingOrder)
      expect(imported.landingHiddenGames).toEqual(customized.landingHiddenGames)
      expect(cmds[0]?.name).toBe('PersistSettings')
    })

    it('loads the log preference, rejects invalid imports and keeps legacy settings off', async () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ language: 'ja' }))
      const [legacy] = Main.init()
      expect(legacy.voiceLogEnabled).toBe(false)
      const [enabled, commands] = Main.update(legacy, ToggleVoiceLog())
      expect(enabled.voiceLogEnabled).toBe(true)
      expect(commands.map(command => command.name)).toEqual(['PersistSettings'])
      await Effect.runPromise(commands[0]!.effect)
      const [loaded] = Main.init()
      expect(loaded.voiceLogEnabled).toBe(true)
      const data = JSON.stringify({ version: 1, settings: { voiceLogEnabled: 'false', language: 'fr' } })
      const [unchanged] = Main.update(loaded, ImportedSettings({ data }))
      expect(unchanged).toMatchObject({ voiceLogEnabled: true, language: 'ja' })
    })

    it('reset removes persisted settings through a command effect', async () => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ language: 'ja', voiceLogEnabled: true }))
      const [next, cmds] = Main.update({ ...createModel(), showResetConfirm: true }, ConfirmResetSettings())
      const cmd = cmds[0]

      expect(next.showResetConfirm).toBe(false)
      expect(next.voiceLogEnabled).toBe(false)
      expect(cmd?.name).toBe('RemoveSettings')
      expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()

      if (!cmd) throw new Error('missing RemoveSettings command')
      await Effect.runPromise(cmd.effect)

      expect(localStorage.getItem(STORAGE_KEY)).toBeNull()
    })
  })

  describe('mount lifecycles', () => {
    it('mounts the localized voice log only when enabled and keeps the recording credits visible', () => {
      try {
        vi.stubEnv('MODE', 'voice-model')
        const toggle = Scene.role('button', { name: t('voiceLog', 'zh') })
        Scene.scene({ update: Main.update, view: Main.view }, Scene.with({ ...createModel(), language: 'zh', showSettings: true }),
          Scene.Mount.resolveAll(
            [{ name: 'appRuntime' }, SettingsPersisted()],
            [{ name: 'settingsResize' }, SettingsDragEnded()],
            [{ name: 'landingSettingsPointerReorder' }, LandingSettingsDragEnded()],
            [{ name: 'landingGamePointerReorder' }, LandingDragEnded()],
          ),
          Scene.expect(Scene.selector('.voice-log')).not.toExist(),
          Scene.expect(toggle).toHaveAttr('aria-pressed', 'false'),
          Scene.click(toggle),
          Scene.Command.resolveAll(resolveSettings),
          Scene.Mount.resolveAll([{ name: 'voiceDiagnostics' }, SettingsPersisted()]),
          Scene.expect(toggle).toHaveAttr('aria-pressed', 'true'),
          Scene.expect(Scene.selector('.voice-log-latest')).toHaveAttr('aria-live', 'polite'),
          Scene.expect(Scene.selector('.voice-log-history')).toHaveAttr('tabindex', '0'),
          Scene.expect(Scene.selector('.voice-credits')).toExist(),
          Scene.click(toggle),
          Scene.Command.resolveAll(resolveSettings),
          Scene.Mount.expectEnded({ name: 'voiceDiagnostics' }),
          Scene.expect(Scene.selector('.voice-log')).not.toExist(),
          Scene.expect(toggle).toHaveAttr('aria-pressed', 'false'),
          Scene.Command.expectNone(),
        )
      } finally { vi.unstubAllEnvs() }
    })

    it('starts the app-wide preload from the persistent root while the home buttons remain usable', () => {
      Scene.scene({ update: Main.update, view: Main.view }, Scene.with({ ...createModel(), language: 'en' }),
        Scene.Mount.resolveAll(
          [{ name: 'appRuntime' }, SettingsPersisted()],
          [{ name: 'settingsResize' }, SettingsDragEnded()],
          [{ name: 'landingSettingsPointerReorder' }, LandingSettingsDragEnded()],
          [{ name: 'landingGamePointerReorder' }, LandingDragEnded()],
        ),
        Scene.expect(Scene.selector('.landing-random')).toHaveAttr('type', 'button'),
        Scene.expect(Scene.selector('.voice-log')).not.toExist(),
        Scene.expect(Scene.role('button', { name: t('voiceLog', 'en') })).not.toExist(),
        Scene.expect(Scene.selector('.landing-random')).not.toBeDisabled(),
        Scene.Command.expectNone())
    })

    it('opens and closes Character Lab settings without remounting the board', () => {
      const [model] = Main.update({ ...createModel(), language: 'en', muted: true, settingsPanelWidth: 230 }, ClickedCharacterLab())
      const panel = Scene.selector('.settings-panel')
      const toggle = Scene.role('button', { name: t('settings', model.language) })
      const piece = Scene.role('button', { name: tf('characterLabPiece', model.language, '一') })
      const settingsMounts = [
        [{ name: 'settingsResize' }, SettingsDragEnded()],
        [{ name: 'landingSettingsPointerReorder' }, LandingSettingsDragEnded()],
      ] as const

      Scene.scene({ update: Main.update, view: Main.view }, Scene.with(model),
        Scene.expect(panel).not.toExist(),
        Scene.expect(Scene.role('button', { name: t('backToGames', model.language) })).toExist(),
        Scene.expect(Scene.role('button', { name: t('themeAuto', model.language) })).toExist(),
        Scene.Mount.resolveAll(
          [{ name: 'appRuntime' }, SettingsPersisted()],
          [{ name: 'characterLabPhysics' }, CharacterLab.SoundPlayed()],
        ),
        Scene.Mount.expectNone(),
        Scene.click(Scene.role('button', { name: tf('characterLabDrop', model.language, '一') })),
        Scene.expect(piece).toExist(),
        Scene.click(toggle),
        Scene.expect(panel).toHaveStyle('width', '230px'),
        Scene.expectAll(Scene.all.selector('.settings-panel .settings-song-item')).toHaveCount(LANDING_GAME_COUNT),
        Scene.Mount.resolveAll(...settingsMounts),
        Scene.Mount.expectNone(),
        Scene.expect(Scene.role('button', { name: t('sound', model.language) })).toHaveAttr('aria-pressed', 'false'),
        Scene.click(Scene.role('button', { name: t('settingsClose', model.language) })),
        Scene.expect(panel).not.toExist(),
        Scene.expect(piece).toExist(),
        Scene.Mount.expectEnded({ name: 'settingsResize' }, { name: 'landingSettingsPointerReorder' }),
        Scene.Mount.expectNone(),
        Scene.click(toggle),
        Scene.expect(panel).toHaveStyle('width', '230px'),
        Scene.expect(piece).toExist(),
        Scene.Mount.resolveAll(...settingsMounts),
        Scene.Mount.expectNone(),
        Scene.Command.expectNone(),
      )
    })

    it('ignores late settings drag starts while Character Lab settings are closed', () => {
      const [model] = Main.update({ ...createModel(), settingsPanelWidth: 230 }, ClickedCharacterLab())
      Story.story(Main.update, Story.with(model),
        Story.message(ClickedSettings()),
        Story.message(SettingsDragStarted({ screenX: 500 })),
        Story.message(SettingsDragMoved({ screenX: 470 })),
        Story.message(ClickedSettings()),
        Story.message(SettingsDragStarted({ screenX: 470 })),
        Story.message(SettingsDragMoved({ screenX: 460 })),
        Story.message(LandingSettingsDragStarted({ index: 0 })),
        Story.model(model => {
          expect(model).toMatchObject({ isDraggingSettings: false, settingsPanelWidth: 260, landingDragSource: null })
        }),
        Story.Command.expectNone(),
      )
    })

    it('removes the multitouch release listener when the stream is interrupted', async () => {
      const originalAdd = document.addEventListener.bind(document)
      const originalRemove = document.removeEventListener.bind(document)
      const added: EventListener[] = []
      const removed: EventListener[] = []

      document.addEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | AddEventListenerOptions) => {
        if (type === 'touchend' && typeof listener === 'function') {
          added.push(listener)
        }
        return originalAdd(type, listener, options)
      }) as Document['addEventListener']
      document.removeEventListener = ((type: string, listener: EventListenerOrEventListenerObject, options?: boolean | EventListenerOptions) => {
        if (type === 'touchend' && typeof listener === 'function') {
          removed.push(listener)
        }
        return originalRemove(type, listener, options)
      }) as Document['removeEventListener']

      const fiber = Effect.runFork(Stream.runDrain(Main.appRuntimeStream(document.body)))
      try {
        await vi.waitFor(() => expect(added).toHaveLength(1))
        await Effect.runPromise(Fiber.interrupt(fiber))

        expect(removed).toStrictEqual(added)
      } finally {
        await Effect.runPromise(Fiber.interrupt(fiber))
        document.addEventListener = originalAdd as Document['addEventListener']
        document.removeEventListener = originalRemove as Document['removeEventListener']
      }
    })
  })
})

const createModel = (): Main.Model => {
  const init = Main.init()[0]
  return {
    ...init,
    findIt: { grid: [], target: '🎈', count: 0, shaking: -1, shakeTick: 0, won: false, found: [], anyWins: false, voiceMode: false, pairsMode: false, enabledPacks: FindIt.DEFAULT_EMOJI_PACK_KEYS, tooltipEmoji: null, wrongCount: 0, hintId: null, dragIndex: null, gridDragIndex: null },
  }
}

describe('new matching games integration', () => {
  it('opens Color Mixing, seeds a fresh session and forwards its two/three-ink setting', () => {
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedColorMixing()),
      Story.Command.resolveAll([{ name: 'ColorMixingSeed' }, ColorMixing.Seeded({ seed: 12345, token: 1 })]),
      Story.message(ColorMixing.SetLength({ length: 3 })),
      Story.model(model => {
        expect(model.page._tag).toBe('PageColorMixing')
        expect(model.colorMixing.length).toBe(3)
        expect(model.colorMixing.seeded).toBe(true)
      }),
      Story.message(ClickedLanding()),
      Story.message(ColorMixing.SetLength({ length: 2 })),
      Story.model(model => { expect(model.colorMixing.length).toBe(3) }),
      Story.Command.expectNone(),
    )
  })

  it('opens Sequence Words and forwards its word pack and pair count', () => {
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedSequenceWords()),
      Story.Command.resolveAll([{ name: 'SequenceWordsSeed' }, SequenceWords.SeedReady({ seed: 12345, token: 1 })]),
      Story.model(model => expect(model.sequenceWords).toMatchObject({ group: 'ordinals', count: 2, numbers: [0, 1], status: 'matching' })),
      Story.message(SequenceWords.SetGroup({ group: 'months' })),
      Story.message(SequenceWords.SetCount({ count: 5 })),
      Story.model(model => {
        expect(model.page._tag).toBe('PageSequenceWords')
        expect(model.sequenceWords).toMatchObject({ group: 'months', count: 5, status: 'matching' })
      }),
      Story.message(ClickedLanding()),
      Story.message(SequenceWords.SetGroup({ group: 'weekdays' })),
      Story.model(model => { expect(model.sequenceWords.group).toBe('months') }),
      Story.Command.expectNone(),
    )
  })

  it('opens Tarot and delegates the guided spread and draw while rejecting off-page draws', () => {
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedTarot()),
      Story.Command.resolveAll([{ name: 'TarotRandomSeed' }, Tarot.SeedReady({ seed: 12345, token: 1 })]),
      Story.message(Tarot.SetMode({ mode: 'story' })),
      Story.message(Tarot.DrawRequested({ token: 2 })),
      Story.model(model => {
        expect(model.page._tag).toBe('PageTarot')
        expect(model.tarot.spread).toHaveLength(1)
      }),
      Story.Command.resolveAll([{ name: 'TarotMoveCardToSlot' }, Tarot.CardArrived({ token: 3, slot: 0 })]),
      Story.message(ClickedLanding()),
      Story.message(Tarot.DrawRequested({ token: 4 })),
      Story.model(model => { expect(model.tarot.spread).toHaveLength(1) }),
      Story.Command.expectNone(),
    )
  })

  it('invalidates all delayed child events after navigating away and back', () => {
    for (const [navigate, property] of [
      [ClickedColorMixing(), 'colorMixing'], [ClickedSequenceWords(), 'sequenceWords'], [ClickedTarot(), 'tarot'],
    ] as const) {
      const [opened] = Main.update({ ...createModel(), muted: true }, navigate)
      const previousToken = opened[property].token
      const [left] = Main.update(opened, ClickedLanding())
      expect(left[property].token).toBeGreaterThan(previousToken)
      const invalidChild = { ...left[property], token: 'stale' }
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...left, [property]: invalidChild }))).toBe(true)
    }
  })
})

describe('matching game speech context interruption', () => {
  it('restarts initial seed requests after mute changes instead of leaving an empty loading screen', async () => {
    for (const [navigate, property, seedCommand] of [
      [ClickedColorMixing(), 'colorMixing', 'ColorMixingSeed'],
      [ClickedSequenceWords(), 'sequenceWords', 'SequenceWordsSeed'],
      [ClickedTarot(), 'tarot', 'TarotRandomSeed'],
    ] as const) {
      const [opened, oldCommands] = Main.update({ ...createModel(), muted: false }, navigate)
      const [changed, commands] = Main.update(opened, ToggleMute())
      const pending = commands.find(command => command.name === seedCommand)
      expect(pending, property).toBeDefined()
      const old = oldCommands.find(command => command.name === seedCommand)!
      const stale = await Effect.runPromise(old.effect)
      expect(Main.update(changed, stale)[0][property]).toEqual(changed[property])
      const fresh = await Effect.runPromise(pending!.effect)
      const [ready] = Main.update(changed, fresh)
      expect(ready.muted).toBe(true)
      if (property === 'sequenceWords') expect(ready.sequenceWords.status).toBe('matching')
      if (property === 'colorMixing') expect(ready.colorMixing).toMatchObject({ seeded: true, seeding: false })
      if (property === 'tarot') expect(ready.tarot.remaining).toHaveLength(78)
    }
  })
})


describe('Phoneme Garden integration', () => {
  it('preserves the page, forwards mute and rejects old picks when returning to play', () => {
    const index = LANDING_GAMES.findIndex(game => game.title === 'phonemeGardenTitle')
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedLandingGame({ index })),
      Story.model(model => expect(model.page._tag).toBe('PagePhonemeGarden')),
      Story.message(PhonemeGarden.Page({ direction: -1, revision: 0 })),
      Story.message(PhonemeGarden.Picked({ slot: 5, revision: 1 })),
      Story.Command.expectNone(),
      Story.message(ClickedLanding()),
      Story.message(PhonemeGarden.Picked({ slot: 3, revision: 3 })),
      Story.message(ClickedLandingGame({ index })),
      Story.message(PhonemeGarden.Picked({ slot: 4, revision: 2 })),
      Story.model(model => expect(model.phonemeGarden).toMatchObject({ page: 6, slot: 5, revision: 3 })),
      Story.Command.expectNone(),
    )
  })
})

describe('Sound Swap integration', () => {
  it('uses the normal landing announcement, resumes the chain and ignores an old goal timer on return', () => {
    const index = LANDING_GAMES.findIndex(game => game.title === 'soundSwapTitle')
    const play = { name: 'SoundSwapPlay' }
    const goal = { name: 'SoundSwapNextGoal' }
    Story.story(Main.update, Story.with({ ...createModel(), muted: false }),
      Story.message(ClickedLandingGame({ index })),
      Story.Command.expectExact(resolveGameName[0]),
      Story.Command.resolveAll(resolveGameName),
      Story.model(model => expect(model.page._tag).toBe('PageSoundSwap')),
      Story.message(SoundSwap.Selected({ slot: 0, revision: 0 })),
      Story.Command.resolveAll([play, SoundSwap.Heard({ token: 1 })]),
      Story.message(SoundSwap.Swapped({ slot: 0, revision: 1, text: 'dot' })),
      Story.Command.expectExact(play, goal),
      Story.Command.resolveAll([play, SoundSwap.Heard({ token: 2 })]),
      Story.Command.resolveAll([goal, SoundSwap.Advanced({ revision: 1, sample: .1 })]),
      Story.message(ClickedLanding()),
      Story.message(SoundSwap.Selected({ slot: 1, revision: 3 })),
      Story.message(ClickedLandingGame({ index })),
      Story.Command.resolveAll(resolveGameName),
      Story.message(SoundSwap.Advanced({ revision: 2, sample: .1 })),
      Story.model(model => expect(model.soundSwap).toMatchObject({ current: 'dot', selected: -1, stars: 1, path: ['shot'] })),
      Story.Command.expectNone(),
    )
  })
})

describe('calculator navigation', () => {
  it('keeps the calculation but discards stale dice results offscreen or behind settings', () => {
    const open = ClickedLandingGame({ index: LANDING_GAMES.findIndex(game => game.title === 'calculatorTitle') })
    const rolled = [{ name: 'SpeakerCalculatorRoll' }, Calc.Rolled({ revision: 1, value: 8 })] as const
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(open),
      Story.model(m => expect(m.page._tag).toBe('PageSpeakerCalculator')),
      Story.message(Calc.ClickedRandom()), Story.Command.expectExact(rolled[0]),
      Story.Command.resolveAll(rolled),
      Story.message(Calc.ClickedEquals()),
      Story.message(ClickedLanding()), Story.message(Calc.ClickedClear()), Story.message(open),
      Story.message(ClickedSettings()), Story.message(Calc.ClickedClear()),
      Story.model(m => expect(m.speakerCalculator).toMatchObject({ display: '8', equation: '8', rolling: false })),
      Story.Command.expectNone())
    const pending: Main.Model = { ...createModel(), page: { _tag: 'PageSpeakerCalculator' },
      speakerCalculator: { ...Calc.init, revision: 1, rolling: true } }
    Story.story(Main.update, Story.with(pending),
      Story.message(ClickedLanding()), Story.message(rolled[1]),
      Story.model(m => expect(m.speakerCalculator).toMatchObject({ display: '0', rolling: false })),
      Story.Command.expectNone())
  })
})

describe('Number Bus and Sound Snacks integration', () => {
  it('follows normal navigation and preserves partial rounds without applying offscreen actions', () => {
    const ride = ClickedLandingGame({ index: 35 })
    const feed = ClickedLandingGame({ index: 36 })
    const rabbit = NumberBus.Moved({ revision: 0, group: 0, from: -1, deck: 0, dragged: true })
    const milk = SoundSnacks.Fed({ revision: 0, snack: 0, puppet: 1, tongue: false })
    Story.story(Main.update, Story.with({ ...createModel(), muted: false }),
      Story.message(ride),
      Story.Command.expectExact(resolveGameName[0]),
      Story.Command.resolveAll(resolveGameName),
      Story.model(model => expect(model.page._tag).toBe('PageNumberBus')),
      Story.message(milk),
      Story.message(rabbit),
      Story.Command.expectExact({ name: 'NumberBusPresent' }),
      Story.Command.resolveAll([{ name: 'NumberBusPresent' }, NumberBus.Presented({ revision: 1 })]),
      Story.message(ClickedLanding()),
      Story.message(feed),
      Story.Command.resolveAll(resolveGameName),
      Story.model(model => expect(model.page._tag).toBe('PageSoundSnacks')),
      Story.message(NumberBus.Reset({ revision: 2 })),
      Story.message(milk),
      Story.Command.expectExact({ name: 'SoundSnacksEcho' }),
      Story.Command.resolveAll([{ name: 'SoundSnacksEcho' }, SoundSnacks.Heard({ token: 1 })]),
      Story.Command.resolveAll([{ name: 'SoundSnacksPair' }, SoundSnacks.Heard({ token: 2 })]),
      Story.message(ClickedSettings()),
      Story.message(SoundSnacks.Shuffle({ revision: 2 })),
      Story.message(ClickedSettings()),
      Story.message(ClickedLanding()),
      Story.message(ride),
      Story.Command.resolveAll(resolveGameName),
      Story.model(model => {
        expect(model.soundSnacks.eaten).toEqual([0])
        expect(model.numberBus.stop.decks).toEqual([[0]])
      }),
      Story.Command.expectNone(),
    )
  })

  it('respects the root mute switch and invalidates a pending departure when leaving', () => {
    Story.story(Main.update, Story.with({ ...createModel(), muted: true }),
      Story.message(ClickedLandingGame({ index: 35 })),
      Story.message(NumberBus.Moved({ revision: 0, group: 2, from: -1, deck: 0, dragged: true })),
      Story.Command.expectExact({ name: 'NumberBusNextStop' }),
      Story.Command.resolveAll([{ name: 'NumberBusNextStop' }, NumberBus.Arrived({ revision: 0, sample: .9 })]),
      Story.message(ClickedLanding()),
      Story.message(ClickedLandingGame({ index: 35 })),
      Story.message(NumberBus.Arrived({ revision: 1, sample: .9 })),
      Story.model(model => expect(model.numberBus).toMatchObject({ leaving: false, trip: 1, revision: 2 })),
      Story.message(ClickedLanding()),
      Story.message(ClickedLandingGame({ index: 36 })),
      Story.message(SoundSnacks.Picked({ revision: 0, index: 0, puppet: true })),
      Story.model(model => expect(model.soundSnacks.choice).toEqual({ index: 0, puppet: true })),
      Story.Command.expectNone(),
    )
  })
})

describe('home screen game announcements', () => {
  it('applies root voice settings to sign language letters and respects mute', async () => {
    const model = { ...createModel(), language: 'fr' as const, speechRate: 1.25, speechPitch: 0.9 }
    const msg = { _tag: 'BslClickedLetter' as const, letter: model.bsl.letter }
    const [, commands] = Main.update(model, msg)
    expect(commands.map(command => command.name)).toEqual(['Speak'])
    await withSpeechMock(async spoken => {
      expect(await Effect.runPromise(commands[0]!.effect)).toEqual({ _tag: 'BslSoundPlayed' })
      expect(spoken).toEqual([{ text: msg.letter.toLowerCase(), lang: 'fr', rate: 1.25, pitch: 0.9 }])
    })
    expect(Main.update({ ...model, muted: true }, msg)[1]).toEqual([])
  })

  it('speaks each catalogue title with the current locale, rate and pitch', async () => {
    const initial = { ...createModel(), language: 'fr' as const, speechRate: 1.4, speechPitch: 1.8,
      landingHiddenGames: LANDING_GAMES.map(() => false) }
    const openingCues = new Set(['shapeMatchTitle', 'picnicBasketTitle', 'sequenceWordsTitle'])
    await withSpeechMock(async spoken => {
      for (const [index, game] of LANDING_GAMES.entries()) {
        if (openingCues.has(game.title)) continue
        const [opened, commands] = Main.update(initial, ClickedLandingGame({ index }))
        expect(opened.page, game.title).toEqual(Main.update(initial, game.msg())[0].page)
        const announcements = commands.filter(command => command.name === 'LandingSpeakGameName')
        expect(announcements, game.title).toHaveLength(1)
        const result = await Effect.runPromise(announcements[0]!.effect)
        expect(result).toEqual(LandingGameNameSpoken())
        expect(Main.update(opened, result)).toEqual([opened, []])
        expect(spoken.splice(0)).toEqual([{ text: t(game.title, 'fr'), rate: 1.4, pitch: 1.8, lang: 'fr' }])
      }
    })
  })

  it('keeps the Sequence Words title and opening cue in a single utterance after seeding', async () => {
    await withSpeechMock(async spoken => {
      const index = LANDING_GAMES.findIndex(game => game.title === 'sequenceWordsTitle')
      const [opened, commands] = Main.update({ ...createModel(), language: 'fr', speechRate: 1.4, speechPitch: 1.8 },
        ClickedLandingGame({ index }))
      expect(commands.map(command => command.name)).toEqual(['SequenceWordsSeed'])
      const seeded = await Effect.runPromise(commands[0]!.effect)
      expect(seeded).toMatchObject({ _tag: 'SequenceWordsSeedReady', introduction: t('sequenceWordsTitle', 'fr') })
      const [ready, opening] = Main.update(opened, seeded)
      const card = document.createElement('div')
      card.className = 'sequence-words-card'
      card.dataset.sequenceToken = String(ready.sequenceWords.token)
      document.body.append(card)
      try {
        expect(opening.map(command => command.name)).toEqual(['SequenceWordsAnnounce'])
        const done = await Effect.runPromise(opening[0]!.effect)
        expect(Main.update(ready, done)[1]).toEqual([])
        expect(spoken).toEqual([{ text: `${t('sequenceWordsTitle', 'fr')}. ${t('sequenceWordsConnectHint', 'fr')}`,
          rate: 1.4, pitch: 1.8, lang: 'fr' }])
      } finally {
        card.remove()
      }
    })
  })

  it('announces the mounted game and discards a delayed title after navigating away or reentering', async () => {
    await withSpeechMock(async spoken => {
      const initial = createModel()
      const [opened, commands] = Main.update(initial, ClickedLandingGame({ index: 0 }))
      const announcement = commands.find(command => command.name === 'LandingSpeakGameName')!
      const app = document.createElement('div')
      const mountScope = (model: Main.Model): void => {
        const attributes = Main.view(model).body?.data?.attrs
        app.setAttribute('data-audio-feedback-scope', String(attributes?.['data-audio-feedback-scope']))
        app.setAttribute('data-audio-feedback-muted', String(attributes?.['data-audio-feedback-muted']))
      }
      document.body.append(app)
      try {
        mountScope(opened)
        expect(await Effect.runPromise(announcement.effect)).toEqual(LandingGameNameSpoken())
        expect(spoken.map(utterance => utterance.text)).toEqual([t('counterTitle', opened.language)])
        const [left] = Main.update(opened, ClickedLanding())
        mountScope(left)
        expect(await Effect.runPromise(announcement.effect)).toEqual(LandingGameNameSpoken())
        const [reentered] = Main.update(left, ClickedLandingGame({ index: 0 }))
        mountScope(reentered)
        expect(await Effect.runPromise(announcement.effect)).toEqual(LandingGameNameSpoken())
        expect(spoken).toHaveLength(1)
      } finally { app.remove() }
    })
  })

  it('navigates silently when muted and rejects hidden or invalid launch requests', () => {
    const initial = createModel()
    const counter = ClickedLandingGame({ index: 0 })
    const [opened, commands] = Main.update({ ...initial, muted: true }, counter)
    expect(opened.page._tag).toBe('PageCounter')
    expect(commands).toEqual([])
    for (const index of [-1, .5, Infinity, NaN, LANDING_GAME_COUNT]) {
      expect(Main.update(initial, ClickedLandingGame({ index }))).toEqual([initial, []])
    }
    const hidden = { ...initial, landingHiddenGames: initial.landingHiddenGames.map((value, index) => index === 0 || value) }
    const missing = { ...initial, landingOrder: initial.landingOrder.filter(index => index !== 0) }
    const settings = { ...initial, showSettings: true }
    const reordering = { ...initial, landingDragSource: 'landing' as const, landingDragIndex: 0 }
    for (const model of [hidden, missing, settings, reordering, opened]) {
      expect(Main.update(model, counter)).toEqual([model, []])
    }
    expect(Main.shouldPersistSettings(counter)).toBe(false)
    expect(Main.shouldPersistSettings(LandingGameNameSpoken())).toBe(false)
    expect(Option.isNone(S.decodeUnknownOption(Main.Message)({ _tag: 'ClickedLandingGame', index: '0' }))).toBe(true)
  })

  it('acknowledges a launch if the browser voice list throws', async () => {
    await withSpeechMock(async spoken => {
      const voices = vi.spyOn(globalThis.speechSynthesis, 'getVoices').mockImplementation(() => { throw new Error('speech unavailable') })
      try {
        const [opened, commands] = Main.update(createModel(), ClickedLandingGame({ index: 0 }))
        expect(opened.page._tag).toBe('PageCounter')
        expect(commands.map(command => command.name)).toEqual(['LandingSpeakGameName'])
        expect(await Effect.runPromise(commands[0]!.effect)).toEqual(LandingGameNameSpoken())
        expect(spoken).toEqual([])
      } finally {
        voices.mockRestore()
      }
    })
  })
})

describe('home screen random game', () => {
  it.each([[0, 'PageFindIt'], [0.999999, 'PageCounter']] as const)('selects a visible game from the current custom order (sample %s)', (sample, page) => {
    const base = createModel()
    const landingOrder = [1, 0, ...base.landingOrder.filter(index => index > 1)]
    const landingHiddenGames = base.landingHiddenGames.map((_, index) => index > 1)
    Story.story(Main.update, Story.with({ ...base, landingOrder, landingHiddenGames }),
      Story.message(ClickedRandomGame()),
      Story.Command.resolveAll([{ name: 'LandingPickRandomGame' }, LandingRandomChosen({ sample, token: 1 })]),
      Story.model(model => { expect(model.page._tag).toBe(page) }),
      Story.Command.resolveAll(resolveGameName),
      Story.Command.expectNone())
  })

  it('announces the selected title rather than the Random Game button label', async () => {
    await withSpeechMock(async spoken => {
      const base = createModel()
      const initial = { ...base, language: 'fr' as const, landingOrder: [1, 0, ...base.landingOrder.slice(2)] }
      const [pending] = Main.update(initial, ClickedRandomGame())
      const [chosen, commands] = Main.update(pending, LandingRandomChosen({ sample: 0, token: pending.landingRandomToken }))
      expect(chosen.page._tag).toBe('PageFindIt')
      expect(commands.map(command => command.name)).toEqual(['LandingSpeakGameName'])
      expect(await Effect.runPromise(commands[0]!.effect)).toEqual(LandingGameNameSpoken())
      expect(spoken).toEqual([{ text: t('findItTitle', 'fr'), lang: 'fr', rate: initial.speechRate, pitch: initial.speechPitch }])
    })
  })

  it('uses the normal child entry commands for the chosen game', () => {
    const base = createModel()
    const index = LANDING_GAMES.findIndex(game => game.title === 'sequenceWordsTitle')
    Story.story(Main.update, Story.with({ ...base, muted: true, landingHiddenGames: base.landingHiddenGames.map((_, i) => i !== index) }),
      Story.message(ClickedRandomGame()),
      Story.Command.resolveAll([{ name: 'LandingPickRandomGame' }, LandingRandomChosen({ sample: 0.5, token: 1 })]),
      Story.Command.resolveAll([{ name: 'SequenceWordsSeed' }, SequenceWords.SeedReady({ seed: 12345, token: 1 })]),
      Story.model(model => {
        expect(model.page._tag).toBe('PageSequenceWords')
        expect(model.sequenceWords.status).toBe('matching')
      }), Story.Command.expectNone())
  })

  it('rejects malformed, off-page and superseded random choices', () => {
    const [pending] = Main.update(createModel(), ClickedRandomGame())
    for (const message of [
      ...[-1, 1, Infinity, NaN].map(sample => LandingRandomChosen({ sample, token: pending.landingRandomToken })),
      ...[-1, 0.5, NaN, 100].map(token => LandingRandomChosen({ sample: 0.5, token })),
    ]) expect(Main.update(pending, message)).toEqual([pending, []])
    const [newer] = Main.update(pending, ClickedRandomGame())
    expect(Main.update(newer, LandingRandomChosen({ sample: 0.5, token: pending.landingRandomToken }))).toEqual([newer, []])
    const [away] = Main.update(pending, ClickedCounter())
    expect(Main.update(away, LandingRandomChosen({ sample: 0.5, token: pending.landingRandomToken }))).toEqual([away, []])
    expect(Main.update(away, ClickedRandomGame())).toEqual([away, []])
    const [returned] = Main.update(away, ClickedLanding())
    expect(Main.update(returned, LandingRandomChosen({ sample: 0.5, token: pending.landingRandomToken }))).toEqual([returned, []])
  })

  it('rechecks current visibility and safely handles no visible games', () => {
    const [pending] = Main.update(createModel(), ClickedRandomGame())
    const hidden = { ...pending, landingHiddenGames: pending.landingHiddenGames.map(() => true) }
    expect(Main.update(hidden, LandingRandomChosen({ sample: 0.5, token: pending.landingRandomToken }))).toEqual([hidden, []])
    const onlyCounter = { ...hidden, landingHiddenGames: hidden.landingHiddenGames.map((_, index) => index !== 0) }
    expect(Main.update(onlyCounter, LandingRandomChosen({ sample: 0.5, token: pending.landingRandomToken }))[0].page._tag).toBe('PageCounter')
  })

  it('keeps random request tokens out of preferences and decodes the result payload at the root boundary', () => {
    expect(Main.shouldPersistSettings(ClickedRandomGame())).toBe(false)
    expect(Main.shouldPersistSettings(LandingRandomChosen({ sample: 0.1, token: 1 }))).toBe(false)
    expect(Option.isSome(S.decodeUnknownOption(Main.Message)(LandingRandomChosen({ sample: 0.1, token: 1 })))).toBe(true)
    expect(Option.isNone(S.decodeUnknownOption(Main.Message)({ _tag: 'LandingRandomChosen', sample: '0.1', token: 1 }))).toBe(true)
    const [exported] = Main.update(createModel(), ExportSettings())
    expect(JSON.parse(exported.exportData).settings).not.toHaveProperty('landingRandomToken')
  })
})
