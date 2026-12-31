import { createHash } from 'node:crypto'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { gzipSync } from 'node:zlib'
import { availableParallelism } from 'node:os'
import { Worker } from 'node:worker_threads'
import { strFromU8, unzipSync } from 'fflate'
import { runnerImport } from 'vite'

// These are build inputs. Neither archive is ever served to a browser.
export const recordingSources = [
  {
    name: 'Unihan-17.zip',
    url: 'https://www.unicode.org/Public/17.0.0/ucd/Unihan.zip',
    sha256: 'f7a48b2b545acfaa77b2d607ae28747404ce02baefee16396c5d2d7a8ef34b5e',
  },
  {
    name: 'audio-cmn.zip',
    url: 'https://codeload.github.com/hugolpz/audio-cmn/zip/3b48e380c5eb5d23c1d3d815d52c182a812c81c8',
    sha256: '0d345d0188d50060fe05c1cfa5fc65375982e9ca17158a004be321da6f10c080',
  },
]

const hash = bytes => createHash('sha256').update(bytes).digest('hex')
const appModule = async name => (await runnerImport('./src/' + name + '.ts', { configFile: false })).module

// The recording archive uses v for ü and an exceptional jv4 filename.
export const syllableKey = pinyin => {
  let tone = 5
  const letters = pinyin.normalize('NFD').replace(/u\u0308/g, 'v')
    .replace(/[\u0304\u0301\u030c\u0300]/g, mark => {
      tone = '\u0304\u0301\u030c\u0300'.indexOf(mark) + 1
      return ''
    })
  return letters + tone === 'ju4' ? 'jv4' : letters + tone
}

const mandarinClips = async (root, characters) => {
  const [unihan, archive] = await Promise.all(recordingSources.map(source => readFile(join(root, source.name))))
  const readingsFile = unzipSync(unihan, { filter: f => f.name === 'Unihan_Readings.txt' })
  const readings = new Map()
  for (const [, hex, pinyin] of strFromU8(readingsFile['Unihan_Readings.txt']).matchAll(/^U\+([A-F0-9]+)\tkMandarin\t(\S+)/gm)) {
    readings.set(String.fromCodePoint(parseInt(hex, 16)), pinyin)
  }
  // Standalone readings and component forms with no kMandarin field.
  // Source notes and the policy for multi-reading characters are in VOICE-MODEL.md.
  for (const [character, reading] of Object.entries({
    '地': 'dì', '卜': 'bǔ', '⺊': 'bǔ', '⺳': 'wǎng', '龺': 'zhuó', '呒': 'fǔ',
    '龶': '青字头', '龹': '卷字头', '⺀': '两点', '𰻝': 'biáng',
  })) readings.set(character, reading)
  const audio = new Map()
  const files = unzipSync(archive, { filter: f => /\/24k-abr\/(syllabs|hsk)\/cmn-([a-z]+[1-5]|.)\.mp3$/u.test(f.name) })
  for (const [name, bytes] of Object.entries(files)) audio.set(name.split('/').at(-1).slice(4, -4), bytes)
  const groups = new Map()
  for (const character of characters) {
    const pinyin = readings.get(character)
    if (!pinyin) throw Error(`Missing reading for ${character}`)
    const key = syllableKey(pinyin)
    // Several '*5' files contain a whole tone drill, not a single neutral
    // syllable. Prefer the exact word and share only identical readings.
    const clip = key.endsWith('5') ? audio.get(character) : audio.get(key) ?? audio.get(character)
    const group = groups.get(pinyin) ?? { pinyin, text: '', clip }
    group.text += character
    group.clip ??= clip
    groups.set(pinyin, group)
  }
  return [...groups.values()]
}

const commonPhrases = (language, dict, numberToWord, { colors, shapes }, sequences, labels) => {
  const messages = dict.translations[language]
  const phrases = new Set([messages.counterTitle, messages.characterLabTitle, messages.audioTestVoiceExample])
  for (let n = 0; n <= 100; n++) phrases.add(numberToWord(n, language))
  for (let n = 1; n <= 20; n++) phrases.add(numberToWord(-n, language))
  for (const [key, text] of Object.entries(messages)) {
    if (!key.startsWith('page') && key.endsWith('Title')) phrases.add(text)
  }
  // Give the model the full utterance so it can stress and connect the
  // words naturally. Group colours of the same shape in nearby packs.
  const colored = new Set()
  for (const shape of [messages.bubble.toLowerCase(), ...shapes]) {
    for (const color of colors) colored.add(dict.tf('coloredShape', language, color, shape))
  }
  // Other games also speak individual labels.
  for (const label of [...colors, ...shapes]) phrases.add(label)
  for (const key of labels) phrases.add(messages[key])
  // Read each connection as one complete phrase, including its conjunction.
  const pairs = new Set()
  const numbers = new Intl.NumberFormat(language)
  for (const group of sequences.GROUPS) {
    sequences.spokenWordsFor(group, language).forEach((word, index) => {
      if (group === 'solfege') phrases.add(word)
      pairs.add(dict.tf('sequenceWordsPair', language, numbers.format(index + 1), word))
    })
  }
  return { words: [...phrases], colored: [...colored], pairs: [...pairs] }
}

// Each renderer owns one ONNX session. Keep memory bounded and preserve
// catalogue order even when the partitions finish out of order.
const renderCues = async (root, output, language, rate, words, paced = false) => {
  const workers = []
  const size = Math.ceil(words.length / Math.min(4, availableParallelism()))
  const results = []
  try {
    for (let i = 0; i < words.length; i += size) {
      const worker = new Worker(new URL('./render-voice-cues.mjs', import.meta.url), {
        workerData: { root, output, language, rate, paced, words: words.slice(i, i + size) },
      })
      workers.push(worker)
      results.push(new Promise((resolve, reject) => {
        worker.once('message', resolve)
        worker.once('error', reject)
        worker.once('exit', code => reject(Error('Voice renderer stopped before sending audio: ' + code)))
      }))
    }
    return (await Promise.all(results)).flat()
  } finally {
    await Promise.all(workers.map(worker => worker.terminate()))
  }
}

// Small indexed packs avoid both one huge first-tap download and thousands of
// requests when the offline cache is filled. Each clip is independently decodable.
export const prepareClips = async (root, output, inputs) => {
  const [lab, handwriting, dict, numbers, speech, bubbles, sequences, workshop, growing] = await Promise.all([
    appModule('games/characterLabDomain'), appModule('games/chineseHandwritingData'),
    appModule('i18n'), appModule('numberWords'), appModule('speech'), appModule('games/bubbleLabels'), appModule('games/sequenceWordsDomain'),
    appModule('games/shapeWorkshopPuzzles'), appModule('games/growingNumbersDomain'),
  ])
  const characters = new Set([...lab.CHARACTER_LAB_COMMON_RADICALS, ...lab.CHARACTER_LAB_CHARACTERS.map(lab.canonicalCharacter),
    ...handwriting.CHINESE_CHARACTERS.map(target => target.character), '𰻝'])
  const labels = new Set([
    ...workshop.WORKSHOP_PUZZLES.flatMap(puzzle => [puzzle.nameKey, ...puzzle.pieces.map(piece => piece.nameKey)]),
    ...growing.PUZZLES.map(puzzle => puzzle.labelKey),
  ])
  const phrases = ['en', 'zh'].map(language => [language,
    commonPhrases(language, dict, numbers.numberToWord, bubbles.bubbleVocabulary(language), sequences, labels)])
  const rate = speech.DEFAULT_SPEECH_RATE / speech.DEFAULT_SPEECH_PITCH
  const scripts = await Promise.all(['voice-model-clips.mjs', 'render-voice-cues.mjs', 'voice-model-runtime.mjs', 'voice-model-worker.js']
    .map(name => readFile(join(import.meta.dirname, name), 'utf8')))
  const revision = hash(JSON.stringify([inputs, recordingSources, scripts, [...characters], phrases, rate]))
  const indexPath = join(output, 'clips.json')
  const old = await readFile(indexPath, 'utf8').then(JSON.parse).catch(() => undefined)
  if (old?.revision === revision && (await Promise.all(old.pages.map(async name =>
    readFile(join(output, name)).then(bytes => name === hash(bytes).slice(0, 16) + '.bin', () => false)))).every(Boolean)) return

  const index = { revision, rate, pages: [], clips: [] }
  const chunks = []
  let offset = 0
  const flush = async () => {
    if (!chunks.length) return
    // Losslessly share repeated ID3 metadata across each small pack. This
    // preserves the original recordings, including their attribution tags.
    const bytes = gzipSync(Buffer.concat(chunks), { level: 9 })
    const name = hash(bytes).slice(0, 16) + '.bin'
    await writeFile(join(output, name), bytes)
    index.pages.push(name)
    chunks.length = offset = 0
  }
  const add = async (language, text, clip, pinyin) => {
    if (offset + clip.length > 48 * 1024) await flush()
    index.clips.push([language, text, index.pages.length, offset, clip.length, ...(pinyin ? [pinyin] : [])])
    chunks.push(clip)
    offset += clip.length
  }

  const groups = await mandarinClips(root, characters)
  let recorded = 0
  for (const { text, clip, pinyin } of groups) {
    if (!clip) continue
    await add('zh', text, clip, pinyin)
    recorded += Array.from(text).length
  }
  await flush()
  console.log(`Mandarin recordings for ${recorded} characters, local model for ${characters.size - recorded}.`)
  for (const [language, { words, colored, pairs }] of phrases) {
    // Workshop uses title case for some of the same shapes spoken by
    // Bubbles. Keep both exact lookups while storing just one recording.
    const aliases = new Map()
    if (language === 'en') for (const key of labels) {
      const title = dict.t(key, language)
      const lower = title.toLowerCase()
      if (title !== lower && words.includes(lower)) aliases.set(lower, title)
    }
    const skip = new Set(aliases.values())
    const cues = words.filter(word => !skip.has(word) && (language !== 'zh' || !characters.has(word)))
      .map(text => ({ text, phrase: text }))
    if (language === 'zh') {
      for (const { text, pinyin, clip } of groups) {
        if (!clip) cues.push({ text, pinyin, phrase: /\p{Script=Han}/u.test(pinyin) ? pinyin : syllableKey(pinyin) })
      }
    }
    const colorStart = cues.length
    for (const text of colored) cues.push({ text, phrase: text })
    console.log(`Rendering ${cues.length + pairs.length} whole ${language} cues with the local model.`)
    const audio = await renderCues(root, output, language, rate, cues.map(cue => cue.phrase))
    for (const [i, { text, pinyin }] of cues.entries()) {
      if (i === colorStart) await flush()
      await add(language, text, audio[i], pinyin)
      if (aliases.has(text)) index.clips.push([language, aliases.get(text), ...index.clips.at(-1).slice(2)])
    }
    await flush()
    // Keep pairs in dedicated pages, with both pauses in one MP3.
    const paced = await renderCues(root, output, language, rate, pairs, true)
    for (const [i, text] of pairs.entries()) await add(language, text, paced[i])
    await flush()
  }
  await writeFile(indexPath, JSON.stringify(index))
}
