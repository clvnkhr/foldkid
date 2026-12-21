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
import { t, tf } from './i18n'
import { numberToWord } from './numberWords'
import { LANDING_GAMES } from './pages/landing'
import { DEFAULT_SPEECH_PITCH, DEFAULT_SPEECH_RATE } from './speech'
import { createVoiceClips } from './voiceClips'

const directory = join(process.cwd(), '.voice-model-assets', 'prepared')
const rate = DEFAULT_SPEECH_RATE / DEFAULT_SPEECH_PITCH
// The generated cues are 56 kb/s, 22.05 kHz mono MPEG-2 Layer III.
const validCue = (bytes: Uint8Array) => {
  let offset = 0
  while (offset < bytes.length) {
    if (bytes[offset] !== 0xff || bytes[offset + 1] !== 0xf3 ||
      (bytes[offset + 2]! & 0xfc) !== 0x70 || (bytes[offset + 3]! & 0xc0) !== 0xc0) return false
    offset += Math.floor(72000 * 56 / 22050) + ((bytes[offset + 2]! >> 1) & 1)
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

// No downloads in normal CI. On the experiment branch this reads the exact
// generated indexes and packs used by Vite, including the real MP3 bytes.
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
    // Keep the original size budget for the base vocabulary. The two games
    // now ship a distinct compressed recording for every coloured shape.
    const basePages = new Set(clips.filter(([language, text]) => !bubblePhrases[language].has(text)).map(clip => clip[2]))
    const baseBytes = compressed.reduce((size, page, i) => size + (basePages.has(i) ? page.length : 0), 0)
    expect(baseBytes).toBeLessThan(8_000_000)
    expect(compressed.reduce((size, page) => size + page.length, 0)).toBeLessThan(17_000_000)
    const raw = compressed.map(page => gunzipSync(page))
    expect(Math.max(...raw.map(page => page.length))).toBeLessThanOrEqual(48 * 1024)
    for (const [, text, page, offset, length, reading] of clips) {
      if (!reading) expect(validCue(raw[page]!.subarray(offset, offset + length)), text).toBe(true)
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
