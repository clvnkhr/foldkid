import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TAROT_CARDS } from './games/tarotDomain'
import * as ColorMixing from './games/colorMixing'
import * as SequenceWords from './games/sequenceWords'
import * as Tarot from './games/tarot'
import { Option, Schema as S } from 'effect'
import { afterEach, describe, expect, it } from 'vitest'
import * as Bubbles from './games/bubbles'
import * as Bubbles3d from './games/bubbles3d'
import * as ChineseHandwriting from './games/chineseHandwriting'
import * as CharacterLab from './games/characterLab'
import * as MagneticBlocks from './games/magneticBlocks'
import * as Handwriting from './games/handwriting'
import * as DotShapes from './games/dotShapes'
import * as ShapeMatch from './games/shapeMatch'
import * as PicnicBasket from './games/picnicBasket'
import { HANDWRITING_LETTERS, HANDWRITING_NUMBERS, HANDWRITING_WORDS } from './games/handwritingPaths'
import { BUBBLE3D_SHAPES } from './games/bubbles3dShapes'
import * as Counter from './games/counter'
import * as FindIt from './games/findit'
import * as Memory from './games/memory'
import * as MusicBox from './games/musicbox'
import { accompanimentChords, scalePitchClasses } from './games/musicboxTheory'
import * as Main from './main'
import * as EarlyLearning from './games/earlyLearning'
import * as Storybook from './games/storybook'
import * as ReadingLessons from './games/readingLessons'
import * as PhonemeGarden from './games/phonemeGarden'
import * as SoundSwap from './games/soundSwap'
import * as Calc from './games/speakerCalculator/main'
import * as NumberBus from './games/numberBus'
import * as SoundSnacks from './games/soundSnacks'
import * as GrowingNumbers from './games/growingNumbers'
import * as ShapeWorkshop from './games/shapeWorkshop'
import { translations, t } from './i18n'
import { LANDING_GAME_COUNT } from './pages/landing'

afterEach(() => {
  MusicBox.resetKeyboardControls()
  MusicBox.resetWakeMonitor()
})

describe('codebase invariants', () => {
  it('Find It emoji packs partition the emoji pool and all localized name tables match', () => {
    const packKeys = FindIt.EMOJI_PACKS.map(pack => pack.key)
    expect(new Set(packKeys).size).toBe(packKeys.length)
    expect(FindIt.DEFAULT_EMOJI_PACK_KEYS).toEqual(packKeys)

    const emojisByPack = FindIt.EMOJI_PACKS.flatMap(pack => {
      const pool = FindIt.emojiPoolForPacks([pack.key])
      expect(pool.length, `${pack.key} should not be empty`).toBeGreaterThan(0)
      return pool
    })
    expect(emojisByPack).toHaveLength(FindIt.EMOJI_COUNT)
    expect(new Set(emojisByPack).size).toBe(FindIt.EMOJI_COUNT)

    for (const [language, names] of Object.entries(FindIt.EMOJI_NAMES_BY_LANG)) {
      expect(names, `${language} emoji names`).toHaveLength(FindIt.EMOJI_COUNT)
      expect(names.every(name => name.length > 0), `${language} emoji names should be non-empty`).toBe(true)
    }
  })

  it('MusicBox songs, translation keys, notes, and settings arrays stay aligned', () => {
    const init = MusicBox.init()
    const songKeys = MusicBox.SONGS.map(song => song.key)
    expect(new Set(songKeys).size).toBe(songKeys.length)
    expect(init.songOrder).toEqual(MusicBox.SONGS.map((_, index) => index))
    expect(init.hiddenSongs).toHaveLength(MusicBox.SONGS.length)
    expect(init.hiddenSongs.some(hidden => !hidden)).toBe(true)

    for (const song of MusicBox.SONGS) {
      expect(['major', 'minor']).toContain(song.tonality.mode)
      expect(scalePitchClasses(song.tonality)).toHaveLength(7)
      expect(accompanimentChords(song.tonality), `${song.key} playable accompaniment chords`).toBeDefined()
      const titleKey = MusicBox.SONG_TKEYS[song.key]
      expect(titleKey, `${song.key} should have a title translation key`).toBeDefined()
      if (titleKey) expect(t(titleKey)).not.toBe('')
      expect(song.notes.length, `${song.key} notes`).toBeGreaterThan(0)
      expect(song.lyrics.length, `${song.key} lyrics`).toBeGreaterThan(0)
      expect(song.drums.length, `${song.key} drums`).toBeGreaterThan(0)
      const duration = song.notes.reduce((sum, note) => sum + note.dur, 0)
      for (const note of song.notes) {
        expect(note.dur, `${song.key} note duration`).toBeGreaterThan(0)
        if (note.pitch) expect(MusicBox.FREQUENCIES[note.pitch], `${song.key} note ${note.pitch}`).toBeDefined()
      }
      for (const drum of song.drums) {
        expect(MusicBox.DRUM_KINDS, `${song.key} drum kind`).toContain(drum.kind)
        expect(drum.at, `${song.key} drum at`).toBeGreaterThanOrEqual(0)
        expect(drum.at, `${song.key} drum at`).toBeLessThan(duration)
        if (drum.gain !== undefined) expect(drum.gain, `${song.key} drum gain`).toBeGreaterThan(0)
      }
    }
  })

  it('Music Box catalogue additions preserve all historical preference indices', () => {
    expect(MusicBox.SONGS.slice(0, 11).map(song => song.key)).toEqual([
      'twinkle', 'mary', 'london', 'row', 'oldMac', 'incy', 'fish', 'duke', 'frere', 'happy', 'birthday',
    ])
    expect(MusicBox.SONGS.slice(11, 21).map(song => song.key)).toEqual([
      'baaBaa', 'hickory', 'hotCross', 'blindMice', 'polly', 'humpty', 'jackJill', 'heyDiddle', 'thisOldMan', 'boPeep',
    ])
    expect(MusicBox.SONGS[21]?.key).toBe('jingleBells')
    expect(MusicBox.SONGS[180]?.key).toBe('carolWhenChristWasBornOfMaryFree')
    expect(MusicBox.SONGS[181]?.key).toBe('nurseryDingdong')
  })

  it('Music Box accompaniment preferences are explicit in child and root schemas', () => {
    const initial = MusicBox.init()
    const [root] = Main.init()
    expect(initial.accompanimentStyle).toBe('chords')
    expect(initial.accompanimentVolume).toBe(0.45)
    expect(root.musicBox.accompanimentStyle).toBe('chords')
    expect(root.musicBox.accompanimentVolume).toBe(0.45)
    for (const invalid of [{ ...initial, accompanimentStyle: 'strum' }, { ...initial, accompanimentVolume: '45%' }]) {
      expect(Option.isNone(S.decodeUnknownOption(MusicBox.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...root, musicBox: invalid }))).toBe(true)
    }
  })

  it('MusicBox instruments have unique keys, translations, harmonics, and sane envelopes', () => {
    const instrumentKeys = MusicBox.INSTRUMENTS.map(instrument => instrument.key)
    expect(new Set(instrumentKeys).size).toBe(instrumentKeys.length)

    for (const instrument of MusicBox.INSTRUMENTS) {
      const titleKey = MusicBox.INST_TKEYS[instrument.key]
      expect(titleKey, `${instrument.key} should have a translation key`).toBeDefined()
      if (titleKey) expect(t(titleKey)).not.toBe('')
      expect(instrument.gain, `${instrument.key} gain`).toBeGreaterThan(0)
      expect(instrument.attack, `${instrument.key} attack`).toBeGreaterThanOrEqual(0)
      expect(instrument.decay, `${instrument.key} decay`).toBeGreaterThanOrEqual(0)
      expect(instrument.sustain, `${instrument.key} sustain`).toBeGreaterThanOrEqual(0)
      expect(instrument.release, `${instrument.key} release`).toBeGreaterThan(0)
      expect(instrument.harmonics.length, `${instrument.key} harmonics`).toBeGreaterThan(0)
      for (const harmonic of instrument.harmonics) {
        expect(harmonic.ratio, `${instrument.key} harmonic ratio`).toBeGreaterThan(0)
        expect(harmonic.gain, `${instrument.key} harmonic gain`).toBeGreaterThan(0)
      }
    }
  })

  it('landing order matches the visible landing game list', () => {
    const [model] = Main.init()
    expect(model.landingOrder).toHaveLength(LANDING_GAME_COUNT)
    expect(model.landingOrder).toEqual(Array.from({ length: LANDING_GAME_COUNT }, (_, index) => index))
    expect(model.landingHiddenGames).toHaveLength(LANDING_GAME_COUNT)
    expect(model.landingHiddenGames.some(hidden => !hidden)).toBe(true)
  })

  it('Dot Shapes child state is explicit and rejects malformed nested models', () => {
    const initial = DotShapes.init()
    const [root] = Main.init()
    expect(root.dotShapes).toEqual(initial)
    for (const invalid of [{ ...initial, revision: '0' }, { ...initial, contacts: 'finger' }, { ...initial, traces: [1] }, { ...initial, lit: .1 }]) {
      expect(Option.isNone(S.decodeUnknownOption(DotShapes.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...root, dotShapes: invalid }))).toBe(true)
    }
  })

  it('Shape Match child state is explicit and rejects malformed nested models', () => {
    const initial = ShapeMatch.init()
    const [root] = Main.init()
    expect(root.shapeMatch).toEqual(initial)
    expect(initial.homes).toHaveLength(4)
    expect(new Set(initial.homes.map(home => home.join(','))).size).toBe(4)
    expect(ShapeMatch.getPuzzle(initial).target).toEqual(initial.homes[initial.targetIndex])
    expect(Option.isSome(S.decodeUnknownOption(Main.Model)({ ...root, shapeMatch: { ...initial, round: 150 } }))).toBe(true)
    for (const invalid of [
      { ...initial, round: '0' }, { ...initial, token: '0' }, { ...initial, status: 'failed' },
      { ...initial, mode: 'expert' }, { ...initial, targetIndex: '1' }, { ...initial, rngSeed: '123' },
      { ...initial, homes: 'circle' }, { ...initial, homes: [['unknown']] }, { ...initial, homes: ['circle'] },
      { ...initial, hint: 'yes' }, { ...initial, feedbackPending: 'yes' },
    ]) {
      expect(Option.isNone(S.decodeUnknownOption(ShapeMatch.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...root, shapeMatch: invalid }))).toBe(true)
    }
  })

  it('accepts all 34 Shape Match silhouettes through the nested app model schema', () => {
    const initial = ShapeMatch.init()
    const [root] = Main.init()
    expect(ShapeMatch.Shape.literals).toHaveLength(34)
    for (const shape of ['crescent', 'rightTriangle', 'sixPointStar', 'eightPointStar']) {
      expect(ShapeMatch.Shape.literals).toContain(shape)
    }
    for (const shape of ShapeMatch.Shape.literals) {
      const homes = [[shape], ...ShapeMatch.Shape.literals.filter(other => other !== shape).slice(0, 3).map(other => [other])]
      const child = { ...initial, mode: 'simple' as const, homes, targetIndex: 0 }
      expect(Option.isSome(S.decodeUnknownOption(ShapeMatch.Model)(child)), shape).toBe(true)
      expect(Option.isSome(S.decodeUnknownOption(Main.Model)({ ...root, shapeMatch: child })), shape).toBe(true)
    }
    const unknown = { ...initial, homes: [['unknown-shape'], ['circle'], ['triangle'], ['star']] }
    expect(Option.isNone(S.decodeUnknownOption(ShapeMatch.Model)(unknown))).toBe(true)
    expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...root, shapeMatch: unknown }))).toBe(true)
  })

  it('Picnic Basket foods, localized names, menu and requested order stay aligned', () => {
    const initial = PicnicBasket.init()
    const [root] = Main.init()
    expect(root.picnicBasket).toEqual(initial)
    expect(PicnicBasket.FOODS).toHaveLength(16)
    expect(new Set(PicnicBasket.FOODS.map(food => food.id)).size).toBe(PicnicBasket.FOODS.length)
    expect(PicnicBasket.FOODS.map(food => food.id)).toEqual(PicnicBasket.Food.literals)
    expect(initial).toMatchObject({ length: 3, remember: true, status: 'packing', step: 0, round: 0 })
    expect(Option.isSome(S.decodeUnknownOption(Main.Model)({ ...root, picnicBasket: { ...initial, status: 'arriving' } }))).toBe(true)
    expect(initial.choices).toHaveLength(6)
    expect(new Set(initial.choices).size).toBe(6)
    expect(initial.order).toHaveLength(3)
    expect(new Set(initial.order).size).toBe(3)
    expect(initial.order.every(food => initial.choices.includes(food))).toBe(true)
    for (const food of PicnicBasket.FOODS) {
      expect(S.is(PicnicBasket.Food)(food.id)).toBe(true)
      expect(food.emoji).not.toBe('')
      for (const language of Object.keys(translations)) expect(t(food.labelKey, language), `${food.id}.${language}`).not.toBe('')
      const child = { ...initial, choices: [food.id], order: [food.id] }
      expect(Option.isSome(S.decodeUnknownOption(PicnicBasket.Model)(child)), food.id).toBe(true)
      expect(Option.isSome(S.decodeUnknownOption(Main.Model)({ ...root, picnicBasket: child })), food.id).toBe(true)
    }
  })

  it('Picnic Basket rejects malformed child fields and unknown food identities at schema boundaries', () => {
    const initial = PicnicBasket.init()
    const [root] = Main.init()
    for (const invalid of [
      { ...initial, choices: ['unknown'] }, { ...initial, choices: 'apple' }, { ...initial, order: ['unknown'] },
      { ...initial, order: 'apple' }, { ...initial, length: 4 }, { ...initial, remember: 'yes' },
      { ...initial, status: 'landed' }, { ...initial, step: '0' }, { ...initial, clue: 'yes' },
      { ...initial, hint: 'yes' }, { ...initial, feedbackPending: 'yes' }, { ...initial, round: '0' },
      { ...initial, token: '0' }, { ...initial, rngSeed: '123' },
    ]) {
      expect(Option.isNone(S.decodeUnknownOption(PicnicBasket.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...root, picnicBasket: invalid }))).toBe(true)
    }
  })

  it('all translation dictionaries remain key-compatible with English', () => {
    const englishKeys = Object.keys(translations.en).sort()
    for (const [language, dict] of Object.entries(translations)) {
      expect(Object.keys(dict).sort(), `${language} translation keys`).toEqual(englishKeys)
    }
  })

  it('handwriting catalogues and model schemas agree', () => {
    const initial = Handwriting.init()
    expect(HANDWRITING_LETTERS).toHaveLength(26)
    expect(HANDWRITING_NUMBERS).toHaveLength(10)
    expect(HANDWRITING_NUMBERS.join('')).toBe('0123456789')
    expect(new Set(HANDWRITING_WORDS.map(word => word.text)).size).toBe(HANDWRITING_WORDS.length)
    expect(HANDWRITING_WORDS.every(word => /^[a-z]{3}$/.test(word.text))).toBe(true)
    expect(initial.progress).toEqual(Handwriting.currentGuide(initial).strokes.map(() => 0))
    expect(initial).toMatchObject({ mode: 'letters', style: 'print', numberIndex: 0 })
    for (const invalid of [{ ...initial, mode: 'sentences' }, { ...initial, style: 'ornate' }, { ...initial, numberIndex: '0' }, { ...initial, progress: ['1'] }, { ...initial, contacts: [{ id: 1, stroke: 0, point: { x: '2', y: 3 } }] }]) {
      expect(Option.isNone(S.decodeUnknownOption(Handwriting.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], handwriting: invalid }))).toBe(true)
    }
  })

  it('rejects malformed nested Chinese handwriting state', () => {
    const initial = ChineseHandwriting.init()
    for (const invalid of [{ ...initial, category: 0 }, { ...initial, targetPage: '0' }, { ...initial, choicePage: '0' }, { ...initial, targetIndex: '0' }, { ...initial, progress: ['1'] },
      { ...initial, contacts: [{ id: 1, stroke: 0, point: { x: '2', y: 3 } }] }]) {
      expect(Option.isNone(S.decodeUnknownOption(ChineseHandwriting.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], chineseHandwriting: invalid }))).toBe(true)
    }
  })

  it('rejects malformed nested Character Lab pieces and collision messages', () => {
    const initial = CharacterLab.init()
    const piece = { id: 0, character: '木', atoms: ['木'], x: .5, y: .1, vx: 0, vy: 0, angle: 0, spin: 0, delay: 0 }
    const pendingJoin = { request: 1, ids: [0, 1], x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: 0 }
    expect(Option.isSome(S.decodeUnknownOption(CharacterLab.Model)({ ...initial, pieces: [piece] }))).toBe(true)
    for (const invalid of [{ ...initial, revision: '0' }, { ...initial, combinerPage: '0' }, { ...initial, query: 1 }, { ...initial, joinRequest: '0' }, { ...initial, joining: 1 }, { ...initial, pieces: [{ ...piece, id: '0' }] },
      { ...initial, joining: [{ ...pendingJoin, request: '1' }] }, { ...initial, joining: [{ ...pendingJoin, ids: [0, '1'] }] },
      { ...initial, joining: [{ ...pendingJoin, angle: '0' }] }, { ...initial, joining: [{ ...pendingJoin, revision: '0' }] },
      { ...initial, pieces: [{ ...piece, character: 1 }] }, { ...initial, pieces: [{ ...piece, angle: '0' }] },
      { ...initial, lastEvent: { kind: 'merged', first: '木', second: '木', result: '林', parts: [1] } }]) {
      expect(Option.isNone(S.decodeUnknownOption(CharacterLab.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], characterLab: invalid }))).toBe(true)
    }
    for (const invalid of [
      { _tag: 'CharacterLabDroppedCharacter', character: 1 },
      { _tag: 'CharacterLabChangedSearch', query: 1 },
      { _tag: 'CharacterLabJoinChosen', request: '1', revision: 0, character: '杏' },
      { _tag: 'CharacterLabJoinChosen', request: 1, revision: '0', character: '杏' },
      { _tag: 'CharacterLabJoinChosen', request: 1, revision: 0, character: 1 },
      { _tag: 'CharacterLabCollidedPieces', firstId: '0', secondId: 1, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: 0 },
      { _tag: 'CharacterLabCollidedGroup', ids: [0, '1'], x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: 0 },
      { _tag: 'CharacterLabCollidedGroup', ids: [0, 1, 2], x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: '0' },
      { _tag: 'CharacterLabTappedPiece', id: 0, x: .5, y: .5, vx: 0, vy: 0, angle: 0, revision: '0' },
    ]) expect(Option.isNone(S.decodeUnknownOption(Main.Message)(invalid))).toBe(true)
  })

  it('rejects malformed Magnetic Blocks camera requests and group counts at schema boundaries', () => {
    for (const invalid of [
      { ...MagneticBlocks.init, centerId: '0' },
      { ...MagneticBlocks.init, zoomSteps: '1' },
      { ...MagneticBlocks.init, zoomSteps: 1.5 },
    ]) {
      expect(Option.isNone(S.decodeUnknownOption(MagneticBlocks.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], magneticBlocks: invalid }))).toBe(true)
    }
    const decodeMessage = S.decodeUnknownOption(Main.Message)
    expect(Option.isSome(decodeMessage(MagneticBlocks.ZoomView({ direction: 'in' })))).toBe(true)
    expect(Option.isNone(decodeMessage({ _tag: 'MagneticBlocksZoomView', direction: 'up' }))).toBe(true)
    for (const invalid of [
      { count: '6', rectangle: null },
      { count: 6, rectangle: { rows: '2', columns: 3 } },
      { count: 6, rectangle: { rows: 2 } },
    ]) expect(Option.isNone(S.decodeUnknownOption(Main.Message)({ _tag: 'MagneticBlocksTappedGroup', ...invalid }))).toBe(true)
  })

  it('every 3D shape has a localized name and valid schema identity', () => {
    expect(Object.keys(Bubbles3d.BUBBLE3D_SHAPE_KEYS).sort()).toEqual(BUBBLE3D_SHAPES.map(shape => shape.id).sort())
    for (const shape of BUBBLE3D_SHAPES) {
      const key = Bubbles3d.BUBBLE3D_SHAPE_KEYS[shape.id]
      for (const language of Object.keys(translations)) expect(t(key, language), `${shape.id} in ${language}`).not.toBe('')
    }
    const initial = Bubbles3d.init()
    expect(initial.bubbles).toEqual([])
    const validBubble = Bubbles3d.makeBubble(0, 'sphere', '#FF4757', 0)
    const { shape: _shape, ...missingShape } = validBubble
    const { rainbow: _rainbow, ...missingRainbow } = validBubble
    for (const bubble of [missingShape, { ...validBubble, shape: 'unknown-shape' }, missingRainbow, { ...validBubble, rainbow: 'yes' }]) {
      expect(Option.isNone(S.decodeUnknownOption(Bubbles3d.Model)({ ...initial, bubbles: [bubble] }))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], bubbles3d: { ...initial, bubbles: [bubble] } }))).toBe(true)
    }
    for (const invalid of [{ ...initial, clearing: 'yes' }, { ...initial, clearToken: '1' }]) {
      expect(Option.isNone(S.decodeUnknownOption(Bubbles3d.Model)(invalid))).toBe(true)
      expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], bubbles3d: invalid }))).toBe(true)
    }
  })

  it('initial game and app models decode through their Effect schemas', () => {
    const modelCases = [
      ['Counter', Counter.Model, Counter.init],
      ['FindIt', FindIt.Model, FindIt.init()],
      ['Bubbles', Bubbles.Model, Bubbles.init()],
      ['3D Bubbles', Bubbles3d.Model, Bubbles3d.init()],
      ['Handwriting', Handwriting.Model, Handwriting.init()],
      ['Chinese Handwriting', ChineseHandwriting.Model, ChineseHandwriting.init()],
      ['Character Lab', CharacterLab.Model, CharacterLab.init()],
      ['Magnetic Blocks', MagneticBlocks.Model, MagneticBlocks.init],
      ['Dot Shapes', DotShapes.Model, DotShapes.init()],
      ['Shape Match', ShapeMatch.Model, ShapeMatch.init()],
      ['Picnic Basket', PicnicBasket.Model, PicnicBasket.init()],
      ['ColorMixing', ColorMixing.Model, ColorMixing.init()],
      ['SequenceWords', SequenceWords.Model, SequenceWords.init()],
      ['Tarot', Tarot.Model, Tarot.init()],
      ['Memory', Memory.Model, Memory.init()],
      ['MusicBox', MusicBox.Model, MusicBox.init()],
      ['Early Learning', EarlyLearning.Model, EarlyLearning.init()],
      ['Storybook', Storybook.Model, Storybook.init],
      ['Reading Lessons', ReadingLessons.Model, ReadingLessons.init],
      ['Phoneme Garden', PhonemeGarden.Model, PhonemeGarden.init()],
      ['Sound Swap', SoundSwap.Model, SoundSwap.init],
      ['Calculator', Calc.Model, Calc.init],
      ['Number Bus', NumberBus.Model, NumberBus.init],
      ['Sound Snacks', SoundSnacks.Model, SoundSnacks.init],
      ['GrowingNumbers', GrowingNumbers.Model, GrowingNumbers.init],
      ['ShapeWorkshop', ShapeWorkshop.Model, ShapeWorkshop.init],
      ['Main', Main.Model, Main.init()[0]],
    ] as const

    for (const [label, schema, model] of modelCases) {
      expect(Option.isSome(S.decodeUnknownOption(schema)(model)), `${label} model`).toBe(true)
    }
  })

  it('rejects an unknown owner of a landing reorder', () => {
    expect(Option.isNone(S.decodeUnknownOption(Main.Model)({ ...Main.init()[0], landingDragSource: 'another-list' }))).toBe(true)
  })

  it('rejects invalid nested messages at Effect schema boundaries', () => {
    const messageCases = [
      ['Tarot history token', Main.Message, { _tag: 'TarotPreviousCard', token: '0' }],
      ['Tarot arrival slot', Main.Message, { _tag: 'TarotCardArrived', token: 0, slot: '0' }],
      ['Color Mixing length', Main.Message, { _tag: 'ColorMixingSetLength', length: 4 }],
      ['Color Mixing token', Main.Message, { _tag: 'ColorMixingPick', index: 0, round: 0, token: '0' }],
      ['Sequence Words group', Main.Message, { _tag: 'SequenceWordsSetGroup', group: 'unknown' }],
      ['Sequence Words count', Main.Message, { _tag: 'SequenceWordsSetCount', count: 100 }],
      ['Tarot mode', Main.Message, { _tag: 'TarotSetMode', mode: 'unknown' }],
      ['Tarot draw token', Main.Message, { _tag: 'TarotDrawRequested', token: '0' }],
      ['3D Bubbles pop', Main.Message, { _tag: 'Bubbles3dClickedPop', id: '0', revision: 0 }],
      ['Chinese Handwriting target', Main.Message, { _tag: 'ChineseHandwritingSelectedTarget', index: '0' }],
      ['Chinese Handwriting category', Main.Message, { _tag: 'ChineseHandwritingSelectedCategory', category: 0 }],
      ['Chinese Handwriting group', Main.Message, { _tag: 'ChineseHandwritingSelectedGroup', index: '0' }],
      ['Chinese Handwriting point', Main.Message, { _tag: 'ChineseHandwritingPenMoved', id: 0, points: [{ x: 10, y: '25' }], revision: 0 }],
      ['Chinese Handwriting random result', Main.Message, { _tag: 'ChineseHandwritingRandomTargetSelected', index: 1, revision: '0', request: 1 }],
      ['Handwriting mode', Main.Message, { _tag: 'HandwritingSetMode', mode: 'sentences' }],
      ['Handwriting case', Main.Message, { _tag: 'HandwritingSetCase', letterCase: 'joined' }],
      ['Handwriting style', Main.Message, { _tag: 'HandwritingSetStyle', style: 'ornate' }],
      ['Handwriting target', Main.Message, { _tag: 'HandwritingSelectedTarget', index: '0' }],
      ['Handwriting start', Main.Message, { _tag: 'HandwritingPenStarted', id: 0, x: '10', y: 25, revision: 0 }],
      ['Handwriting point', Main.Message, { _tag: 'HandwritingPenMoved', id: 0, points: [{ x: 10, y: '25' }], revision: 0 }],
      ['Handwriting release', Main.Message, { _tag: 'HandwritingPenEnded', id: 0, revision: '0' }],
      ['Handwriting keyboard', Main.Message, { _tag: 'HandwritingKeyboardPressed', key: 42, revision: 0 }],
      ['Star picture step', Main.Message, { _tag: 'DotShapesChangedPicture', step: 2 }],
      ['Star mode', Main.Message, { _tag: 'DotShapesSetStars', enabled: 1 }],
      ['Dot Shapes start', Main.Message, { _tag: 'DotShapesContactStarted', id: 0, x: '10', y: 25, dotId: null, revision: 0 }],
      ['Dot Shapes moved', Main.Message, { _tag: 'DotShapesContactMoved', id: 0, x: 10, y: '25', revision: 0 }],
      ['Dot Shapes end', Main.Message, { _tag: 'DotShapesContactEnded', id: 0, x: 10, y: 25, moved: 'yes', revision: 0 }],
      ['Dot Shapes cancel', Main.Message, { _tag: 'DotShapesContactCancelled', id: 0, revision: '0' }],
      ['Dot Shapes keyboard', Main.Message, { _tag: 'DotShapesKeyboardPressed', key: 'Enter', dotId: null, shift: 'yes', revision: 0 }],
      ['Picnic Basket food', Main.Message, { _tag: 'PicnicBasketPickFood', food: 'unknown', round: 0, token: 0 }],
      ['Picnic Basket round', Main.Message, { _tag: 'PicnicBasketPickFood', food: 'apple', round: '0', token: 0 }],
      ['Picnic Basket move token', Main.Message, { _tag: 'PicnicBasketFoodLanded', round: 0, token: '1' }],
      ['Picnic Basket refresh round', Main.Message, { _tag: 'PicnicBasketOrderRefreshReady', round: '0', token: 1 }],
      ['Picnic Basket arrival round', Main.Message, { _tag: 'PicnicBasketBasketArrived', round: '1', token: 1 }],
      ['Picnic Basket arrival token', Main.Message, { _tag: 'PicnicBasketBasketArrived', round: 1, token: '1' }],
      ['Picnic Basket length', Main.Message, { _tag: 'PicnicBasketSetLength', length: 4 }],
      ['Picnic Basket memory', Main.Message, { _tag: 'PicnicBasketSetRemember', remember: 'yes' }],
      ['Picnic Basket repeat token', Main.Message, { _tag: 'PicnicBasketRepeatOrder', round: 0, token: '1' }],
      ['Picnic Basket feedback round', Main.Message, { _tag: 'PicnicBasketFeedbackFinished', round: '0', token: 1 }],
      ['Shape Match index', Main.Message, { _tag: 'ShapeMatchPickHome', index: '0', round: 0, token: 0 }],
      ['Shape Match round', Main.Message, { _tag: 'ShapeMatchPickHome', index: 0, round: '0', token: 0 }],
      ['Shape Match mode', Main.Message, { _tag: 'ShapeMatchSetMode', mode: 'expert' }],
      ['Shape Match move token', Main.Message, { _tag: 'ShapeMatchMoveFinished', round: 0, token: '1' }],
      ['Shape Match replacement token', Main.Message, { _tag: 'ShapeMatchReplacementReady', round: 0, token: '1' }],
      ['Shape Match replacement round', Main.Message, { _tag: 'ShapeMatchReplacementReady', round: '0', token: 1 }],
      ['Shape Match completion token', Main.Message, { _tag: 'ShapeMatchFeedbackFinished', round: 0, token: '1' }],
      ['Music Box accompaniment style', Main.Message, { _tag: 'MusicBoxSetAccompanimentStyle', value: 'strum' }],
      ['Music Box accompaniment volume', Main.Message, { _tag: 'MusicBoxSetAccompanimentVolume', value: '45%' }],
      ['3D Bubbles clear ID', Main.Message, { _tag: 'Bubbles3dClearBubble', id: '0', revision: 0, token: 1 }],
      ['3D Bubbles clear revision', Main.Message, { _tag: 'Bubbles3dClearBubble', id: 0, revision: '0', token: 1 }],
      ['3D Bubbles clear token', Main.Message, { _tag: 'Bubbles3dClearBubble', id: 0, revision: 0, token: '1' }],
      ['3D Bubbles clear completion', Main.Message, { _tag: 'Bubbles3dClearCompleted', revision: 0, token: '1' }],
      ['3D Bubbles creation shape', Main.Message, { _tag: 'Bubbles3dCreatedBubble', shape: 'unknown-shape', color: '#FF4757', duration: 0, revision: 0, creationId: 0 }],
      ['3D Bubbles creation color', Main.Message, { _tag: 'Bubbles3dCreatedBubble', shape: 'sphere', color: 'red', duration: 0, revision: 0, creationId: 0 }],
      ['3D Bubbles creation duration', Main.Message, { _tag: 'Bubbles3dCreatedBubble', shape: 'sphere', color: '#FF4757', duration: '500', revision: 0, creationId: 0 }],
      ['3D Bubbles creation ID', Main.Message, { _tag: 'Bubbles3dCreatedBubble', shape: 'sphere', color: '#FF4757', duration: 0, revision: 0, creationId: 'finger' }],
      ['3D Bubbles selected shape', Main.Message, { _tag: 'Bubbles3dSelectedShape', shape: 'unknown-shape' }],
      ['Counter display mode', Counter.Message, { _tag: 'CounterSetDisplayMode', value: 'huge' }],
      ['Counter press pointer', Counter.Message, { _tag: 'CounterPointerDown', button: 'inc', timeStamp: 0, pointerId: 'finger' }],
      ['Main nested Counter cancellation', Main.Message, { _tag: 'CounterPressCancelled', pointerId: 'finger' }],
      ['FindIt emoji pack', FindIt.Message, { _tag: 'FindItSetEmojiPackEnabled', key: 'space', value: true }],
      ['Bubbles color duration', Bubbles.Message, { _tag: 'BubblesClickedColor', color: '#fff', duration: 'fast' }],
      ['Memory card id', Memory.Message, { _tag: 'MemoryClickedCard', id: '0' }],
      ['MusicBox song index', MusicBox.Message, { _tag: 'MusicBoxToggleSongVisibility', index: '1' }],
      ['MusicBox collection', MusicBox.Message, { _tag: 'MusicBoxSetCollection', value: 'missing' }],
      ['Early Learning unknown room', Main.Message, { _tag: 'ClickedEarlyLearning', room: 'unknown' }],
      ['Early Learning malformed step', Main.Message, { _tag: 'EarlyLearningPicked', room: 'pond', round: 0, step: .5, choice: '1' }],
      ['Storybook selection', Main.Message, { _tag: 'StorybookOpened', book: 'unknown', revision: 0 }],
      ['Storybook turn', Main.Message, { _tag: 'StorybookTurned', direction: 'next', revision: 0.5 }],
      ['Reading Lesson index', Main.Message, { _tag: 'ReadingLessonsSelected', lesson: '1', revision: 0 }],
      ['Phoneme Garden flower', Main.Message, { _tag: 'PhonemeGardenPicked', revision: 0, slot: 1.5 }],
      ['Sound Swap slot', Main.Message, { _tag: 'SoundSwapSwapped', slot: '1', text: 'dot', revision: 0 }],
      ['Calculator digit', Main.Message, { _tag: 'ClickedDigit', digit: '1e3' }],
      ['Calculator operator', Main.Message, { _tag: 'ClickedOperator', operator: '++' }],
      ['Calculator roll', Main.Message, { _tag: 'SpeakerCalculatorRolled', value: 1.5, revision: 0 }],
      ['Number Bus deck', Main.Message, { _tag: 'NumberBusMoved', revision: 0, group: 2, from: -1, deck: 2, dragged: true }],
      ['Sound Snacks puppet', Main.Message, { _tag: 'SoundSnacksFed', revision: 1, puppet: .1, snack: 0, tongue: true }],
      ['Sound Snacks mode', Main.Message, { _tag: 'SoundSnacksChanged', revision: 1, mode: 'letters' }],
      ['Reading Lesson collection', Main.Message, { _tag: 'ReadingLessonsCollectionSelected', collection: 'unknown', revision: 0 }],
      ['Reading Lesson pointing target', Main.Message, { _tag: 'ReadingLessonsPointed', row: 0, word: '1', revision: 0 }],
      ['Reading Lesson outcome', Main.Message, { _tag: 'ReadingLessonsSettled', outcome: 'unknown', revision: 0 }],
      ['Removed planting mode', Main.Message, { _tag: 'GrowingNumbersSetMode', mode: 'garden' }],
      ['Removed room', Main.Message, { _tag: 'ClickedEarlyLearning', room: 'workshop' }],
      ['Growing Numbers sequence', Main.Message, { _tag: 'GrowingNumbersSelectedSequence', index: 1.5 }],
      ['Growing Numbers choice', GrowingNumbers.Message, { _tag: 'GrowingNumbersChooseGrowth', amount: '1' }],
      ['Workshop shuffle', Main.Message, { _tag: 'ShapeWorkshopShuffled', seed: '30', revision: 1 }],
      ['Workshop drop', Main.Message, { _tag: 'ShapeWorkshopDroppedPiece', index: .1, revision: 2 }],
      ['Shape Workshop piece', ShapeWorkshop.Message, { _tag: 'ShapeWorkshopTapPiece', index: '0' }],
      ['Main nested FindIt message', Main.Message, { _tag: 'FindItSetEmojiPackEnabled', key: 'space', value: true }],
    ] as const

    for (const [label, schema, payload] of messageCases) {
      expect(Option.isNone(S.decodeUnknownOption(schema)(payload)), label).toBe(true)
    }
  })
})


describe('illustrated tarot artwork', () => {
  it('ships a distinct local WebP illustration and public-domain source record for all 78 cards', () => {
    const root = join(process.cwd(), 'public', 'tarot')
    const sources = JSON.parse(readFileSync(join(root, 'sources.json'), 'utf8')) as { cards: { id: string; license: string; source: string }[] }
    expect(sources.cards).toHaveLength(78)
    expect(new Set(sources.cards.map(card => card.id)).size).toBe(78)
    let totalBytes = 0
    for (const [id] of TAROT_CARDS) {
      const file = join(root, `${id}.webp`)
      expect(existsSync(file), id).toBe(true)
      const bytes = readFileSync(file)
      expect(bytes.subarray(0, 4).toString()).toBe('RIFF')
      expect(bytes.subarray(8, 12).toString()).toBe('WEBP')
      expect(bytes.length).toBeGreaterThan(1000)
      expect(bytes.length, id).toBeLessThan(64 * 1024)
      totalBytes += bytes.length
      const record = sources.cards.find(card => card.id === id)
      expect(record?.license, id).toBe('Public domain')
      expect(record?.source).toMatch(/^https:\/\/commons\.wikimedia\.org\/wiki\/File/)
    }
    expect(totalBytes).toBeLessThan(3.5 * 1024 * 1024)
  })
})
