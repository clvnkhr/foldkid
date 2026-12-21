import { gunzipSync } from 'fflate'
import { numberToWord } from './numberWords'
import type { ModelSpeechLanguage, VoiceClip } from './modelSpeechPlayer'
import { traceVoice } from './voiceDiagnostics'

type Clip = readonly [
  ModelSpeechLanguage, string, number, number, number, string?,
]
interface ClipIndex {
  readonly pages: readonly string[]
  readonly clips: readonly Clip[]
  readonly rate: number
}

export const createVoiceClips = (base: string) => {
  const pages = new Map<string, Promise<ArrayBuffer>>()
  const downloads = new Set<AbortController>()
  let index: ReturnType<typeof loadIndex> | undefined

  const fetchAsset = async (name: string): Promise<ArrayBuffer> => {
    const controller = new AbortController()
    downloads.add(controller)
    const timeout = setTimeout(() => {
      traceVoice('clips.timeout', name)
      controller.abort()
    }, 8000)
    try {
      traceVoice('clips.fetch', name)
      const response = await fetch(base + name, { signal: controller.signal })
      if (!response.ok) throw new Error(`${name} HTTP ${response.status}`)
      return await response.arrayBuffer()
    } finally {
      clearTimeout(timeout)
      downloads.delete(controller)
    }
  }
  const loadIndex = async () => {
    const data: ClipIndex = JSON.parse(new TextDecoder().decode(await fetchAsset('clips.json')))
    if (!(Number.isFinite(data.rate) && data.rate > 0)) throw new Error('Invalid voice clip rate')
    const byText = { en: new Map<string, Clip>(), zh: new Map<string, Clip>() }
    for (const clip of data.clips) {
      const [language, text, page, offset, length, reading] = clip
      if ((language !== 'en' && language !== 'zh') || typeof text !== 'string' || !text ||
        (reading !== undefined && (language !== 'zh' || typeof reading !== 'string' || !reading)) ||
        !Number.isSafeInteger(page) || !/^[0-9a-f]{16}\.bin$/.test(data.pages[page] ?? '') || !Number.isSafeInteger(offset) ||
        !Number.isSafeInteger(length) || offset < 0 || length < 1) throw new Error('Invalid voice clip index')
      if (reading) {
        // Homophones share one native recording. Never split multi-character
        // game titles or number phrases into individually spoken characters.
        for (const character of text) byText.zh.set(character, clip)
      } else byText[language].set(text, clip)
    }
    traceVoice('clips.ready', `en=${byText.en.size} zh=${byText.zh.size}`)
    return { ...data, byText }
  }
  const prepare = () => {
    if (index) return index
    const loading = loadIndex()
    index = loading
    void loading.catch(error => {
      if (index !== loading) return
      index = undefined
      traceVoice('clips.index.error', error)
    })
    return loading
  }

  const read = async (data: ClipIndex, clip: Clip): Promise<ArrayBuffer> => {
    const [, , page, offset, length] = clip
    const name = data.pages[page]!
    let bytes = pages.get(name)
    if (!bytes) {
      bytes = fetchAsset(name).then(compressed => {
        const view = new DataView(compressed)
        if (view.byteLength < 18 || view.getUint32(view.byteLength - 4, true) > 64 * 1024) {
          throw new Error('Invalid voice pack size')
        }
        return gunzipSync(new Uint8Array(compressed)).buffer
      })
      pages.set(name, bytes)
      while (pages.size > 12) pages.delete(pages.keys().next().value!)
    }
    try {
      const buffer = await bytes
      if (offset + length > buffer.byteLength) throw new Error('Truncated voice clip')
      // Safari takes ownership of the ArrayBuffer passed to decodeAudioData.
      return buffer.slice(offset, offset + length)
    } catch (error) {
      if (pages.get(name) === bytes) pages.delete(name)
      throw error
    }
  }
  const get = async (text: string, language: ModelSpeechLanguage, rate: number): Promise<VoiceClip | undefined> => {
    const data = await prepare()
    const speed = rate / data.rate
    const lookup = data.byText[language]
    // Calculator, handwriting and blocks send digits. Share the Counter
    // recordings for whole numbers without changing decimals or leading zeros.
    const clip = lookup.get(language === 'zh' && text === 'biáng' ? '𰻝' : text) ??
      (/^(?:0|-?[1-9]\d{0,2})$/.test(text) ? lookup.get(numberToWord(Number(text), language)) : undefined)
    // A missing cue must go to the live model as one utterance. Even
    // adjacent recordings have different stress and intonation.
    if (!clip) return
    const bytes = await read(data, clip)
    traceVoice('clip', `${clip[5] ?? language + ' “' + text + '”'} ${bytes.byteLength} B`)
    return { bytes, reading: clip[5], speed }
  }
  const release = (): void => {
    index = undefined
    pages.clear()
    for (const download of downloads) download.abort()
    downloads.clear()
  }
  return { prepare, get, release }
}
