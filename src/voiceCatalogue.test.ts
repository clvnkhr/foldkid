import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { brotliDecompressSync, gunzipSync } from 'node:zlib'
import { afterEach, describe, expect, it, vi } from 'vitest'
import assets from '../scripts/voice-model-assets.json'
import { canonicalCharacter, CHARACTER_LAB_CHARACTERS } from './games/characterLabDomain'
import { BUBBLE_SHAPE_KEYS } from './games/bubbleLabels'
import { SHAPE_PAGES } from './games/bubbles'
import { spokenCreation } from './games/bubbles3d'
import { BUBBLE3D_COLORS } from './games/bubbles3dCreation'
import { BUBBLE3D_SHAPES } from './games/bubbles3dShapes'
import { CHINESE_HANDWRITING_TARGETS } from './games/chineseHandwritingTargets'
import { WORKSHOP_PUZZLES } from './games/shapeWorkshopPuzzles'
import { PUZZLES } from './games/growingNumbersDomain'
import { GROUPS, spokenWordsFor } from './games/sequenceWordsDomain'
import { pictures } from './games/soundSnacksDomain'
import { t, tf } from './i18n'
import { numberToWord } from './numberWords'
import { LANDING_GAMES } from './pages/landing'
import { DEFAULT_SPEECH_PITCH, DEFAULT_SPEECH_RATE } from './speech'
import { createVoiceClips } from './voiceClips'

const directory = join(process.cwd(), '.voice-model-assets', 'prepared')
const rate = DEFAULT_SPEECH_RATE / DEFAULT_SPEECH_PITCH
// 22.05 kHz mono MPEG-2 Layer III, 48 kb/s for the paced pairs, 56 elsewhere.
const validCue = (bytes: Uint8Array, kbps: 48 | 56 = 56) => {
  let offset = 0
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff || bytes[offset + 1] !== 0xf3 ||
      (bytes[offset + 2]! & 0xfc) !== (kbps === 48 ? 0x60 : 0x70) || (bytes[offset + 3]! & 0xc0) !== 0xc0) return false
    offset += Math.floor(72000 * kbps / 22050) + ((bytes[offset + 2]! >> 1) & 1)
  }
  return offset === bytes.length && offset > 0
}
const gamePhrases = (language: 'en' | 'zh') => {
  const phrases = new Set<string>()
  for (const { key, value } of BUBBLE3D_COLORS) {
    const color = t(key, language).toLowerCase()
    phrases.add(tf('coloredShape', language, color, t('bubble', language).toLowerCase()))
    for (const shape of SHAPE_PAGES.flat()) {
      phrases.add(tf('coloredShape', language, color, t(BUBBLE_SHAPE_KEYS[shape]!, language).toLowerCase()))
    }
    for (const { id } of BUBBLE3D_SHAPES) phrases.add(spokenCreation(id, value, language))
  }
  return phrases
}
const bubblePhrases = { en: gamePhrases('en'), zh: gamePhrases('zh') }
const preparedClips = () => {
  vi.stubGlobal('fetch', async (url: string) => new Response(new Uint8Array(await readFile(join(directory, url)))))
  return createVoiceClips('')
}

it('gives both breaks in a connected phrase the same beat, preserving all three spoken parts', async () => {
  // Synthetic, time-aligned PCM exercises the build renderer even in CI
  // without downloading voices or requiring an audio device or decoder.
  const runtime = '../scripts/voice-model-runtime.mjs'
  const { spacePair } = await import(runtime)
  const sounds = [...'a; b; c']
  const config = {
    espeak: { voice: 'en' }, audio: { sample_rate: 1000 },
    phoneme_id_map: Object.fromEntries([...'_^$abc; '].map((s, i) => [s, [i]])),
  }
  const frames = 3 + 2 * sounds.length
  const input = (quiet: number, step: number) => {
    const pcm = new Float32Array(frames * step).fill(.25)
    for (const position of [5, 11]) pcm.fill(0, position * step, position * step + quiet)
    return { output: { data: pcm }, '/CumSum_output_0': { data: Array.from({ length: frames }, (_, i) => i + 1) } }
  }
  const spaced: Float32Array = spacePair(input(40, 40), sounds, config)
  expect(spaced.length).toBe(frames * 40 + 2 * (270 - 40))
  expect(spaced.slice(200, 470).every(sample => sample === 0)).toBe(true)
  expect(spaced.slice(670, 940).every(sample => sample === 0)).toBe(true)
  expect([spaced[100], spaced[580], spaced[1000]]).toEqual([.25, .25, .25])
  const slow = input(320, 120)
  const even: Float32Array = spacePair(slow, sounds, config)
  expect(even.length).toBe(frames * 120 - 2 * (320 - 270))
  expect(even.slice(600, 870).every(sample => sample === 0)).toBe(true)
  expect(even.slice(1270, 1540).every(sample => sample === 0)).toBe(true)
  expect([even[120], even[1010], even[1600]]).toEqual([.25, .25, .25])
  expect(() => spacePair(input(40, 40), [...'abc'], config)).toThrow(/two spoken pauses/)
})

it('ships 96 distinct, small, independently decodable Sound Snacks words in every build', async () => {
  const root = join(process.cwd(), 'public/audio/sound-snacks')
  const credits = await readFile(join(root, 'SOURCES.md'), 'utf8')
  const clips = await Promise.all(pictures.map(async word => {
    const bytes = await readFile(join(root, word + '.mp3'))
    expect(validCue(bytes), word).toBe(true)
    expect(credits).toContain('[' + word + '.mp3]')
    return bytes
  }))
  expect(new Set(clips.map(clip => createHash('sha256').update(clip).digest('hex'))).size).toBe(pictures.length)
  expect(clips.reduce((size, file) => size + file.length, 0)).toBeLessThan(500_000)
})

// No downloads in normal CI. Read the generated pages when they are available.
describe.runIf(existsSync(join(directory, 'clips.json')))('prepared local speech catalogue', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('losslessly restores both original voice models, runtime binaries and the trimmed dictionary', async () => {
    for (const { name } of assets) {
      if (!/\.(wasm|onnx|data)$/.test(name)) continue
      const [packed, source] = await Promise.all([
        readFile(join(directory, name + '.br.bin')),
        readFile(join(directory, name === 'piper_phonemize.data' ? '.' : '..', name)),
      ])
      expect(packed.length, name).toBeLessThan(source.length)
      expect(brotliDecompressSync(packed, { maxOutputLength: source.length }).equals(source), name).toBe(true)
    }
  })

  it('keeps packs small and contains a complete MP3 for every synthesized cue', async () => {
    const { pages, clips } = await preparedClips().prepare()
    const compressed = await Promise.all(pages.map(name => readFile(join(directory, name))))
    // Dedicated complete utterances have separate budgets. A shared page
    // still counts towards the original base-vocabulary limit.
    const pairs = new Set(['en', 'zh'].flatMap(language => GROUPS.flatMap(group =>
      spokenWordsFor(group, language).map((word, index) => tf('sequenceWordsPair', language, String(index + 1), word)))))
    const basePages = new Set(clips.filter(([language, text]) => !bubblePhrases[language].has(text) && !pairs.has(text)).map(clip => clip[2]))
    const pairPages = new Set(clips.filter(([, text]) => pairs.has(text)).map(clip => clip[2]))
    expect(compressed.reduce((size, page, i) => size + (pairPages.has(i) ? page.length : 0), 0)).toBeLessThan(1_000_000)
    const baseBytes = compressed.reduce((size, page, i) => size + (basePages.has(i) ? page.length : 0), 0)
    expect(baseBytes).toBeLessThan(8_000_000)
    expect(compressed.reduce((size, page) => size + page.length, 0)).toBeLessThan(17_000_000)
    const raw = compressed.map(page => gunzipSync(page))
    expect(Math.max(...raw.map(page => page.length))).toBeLessThanOrEqual(48 * 1024)
    for (const [, text, page, offset, length, reading] of clips) {
      if (!reading) expect(validCue(raw[page]!.subarray(offset, offset + length), pairs.has(text) ? 48 : 56), text).toBe(true)
    }
  })

  it.each(['en', 'zh'] as const)('covers every %s colour and shape in both Bubbles games without the worker', async language => {
    const clips = preparedClips()
    const index = await clips.prepare()
    const originals = new Set<string>()
    for (const text of bubblePhrases[language]) {
      const entry = index.byText[language].get(text)
      expect(entry?.[1], text).toBe(text)
      const clip = await clips.get(text, language, rate)
      expect(validCue(new Uint8Array(clip!.bytes)), text).toBe(true)
      originals.add(createHash('sha256').update(new Uint8Array(clip!.bytes)).digest('hex'))
    }
    expect(originals.size).toBe(bubblePhrases[language].size)
  })

  it('selects the actual recordings for yī, yì and de and keeps distinct Mandarin tones', async () => {
    const clips = preparedClips()
    const readings = [
      ['一', 'yī', '8ed01fde602acaf769f0d9146923b25379fd10a7b722f2cc62660810c5812472'],
      ['意', 'yì', 'd37d1101b06bbb773650437a90fef47e6553c99025ab0e3454422a3ff9cd65a4'],
      ['的', 'de', '29d54dc8fc9c1483e6b8aedeae52c3b1d2cde84393a2851a6a262b2b0a8ae3bb'],
      ['水', 'shuǐ', '06a883506cda133c9ea0834e6dadeef5a21a68c472d616cc4fb635e841f96edd'],
      ['妈', 'mā', '3d18723a7d4b98c470582236fd58abf518b84ef6e90739b136a7313be8f39864'],
      ['骂', 'mà', 'ce7bdba1d54b277403920eb73a4f465d8e12c39276989944b5fe0b1312866ea8'],
    ] as const
    for (const [character, reading, digest] of readings) {
      const clip = await clips.get(character, 'zh', rate)
      expect(clip?.reading).toBe(reading)
      expect(createHash('sha256').update(new Uint8Array(clip!.bytes)).digest('hex')).toBe(digest)
    }
    expect((await clips.get('biáng', 'zh', rate))?.reading).toBe('biáng')
  })

  it('covers the displayed pinyin, every playable character, game title and counter cue without worker access', async () => {
    const clips = preparedClips()
    const index = await clips.prepare()
    const missing = [...CHARACTER_LAB_CHARACTERS.map(canonicalCharacter),
      ...CHINESE_HANDWRITING_TARGETS.map(target => target.character)].filter(text => !index.byText.zh.get(text)?.[5])
    expect(missing).toEqual([])
    const mismatches = CHINESE_HANDWRITING_TARGETS.filter(target =>
      !target.pinyin.split(' ').includes(index.byText.zh.get(target.character)![5]!))
    expect(mismatches.map(target => target.character)).toEqual([])
    for (const language of ['en', 'zh'] as const) {
      const labels = [...PUZZLES.map(p => p.labelKey), ...WORKSHOP_PUZZLES.flatMap(p => [p.nameKey, ...p.pieces.map(tile => tile.nameKey)])]
      for (const key of new Set(labels)) expect(index.byText[language].has(t(key, language)), key).toBe(true)
      for (const group of GROUPS) {
        for (const [index, word] of spokenWordsFor(group, language).entries()) {
          const pair = tf('sequenceWordsPair', language, String(index + 1), word)
          expect(await clips.get(pair, language, rate), pair).toBeDefined()
          if (group === 'solfege') expect(await clips.get(word, language, rate), word).toBeDefined()
        }
      }
      for (const game of LANDING_GAMES) expect(index.byText[language].has(t(game.title, language))).toBe(true)
      for (let n = -20; n <= 100; n++) {
        expect(index.byText[language].has(numberToWord(n, language))).toBe(true)
        expect(await clips.get(String(n), language, rate)).toBeDefined()
      }
    }
    for (const text of ['Counter', 'Character Lab', 'one', 'two']) {
      const clip = await clips.get(text, 'en', rate)
      expect(validCue(new Uint8Array(clip!.bytes))).toBe(true)
    }
  })
})
