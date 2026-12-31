import { readFileSync } from 'node:fs'
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createContext, runInContext } from 'node:vm'

// The pinned Emscripten package includes the dictionaries for every eSpeak
// language. Keep its shared phoneme tables but only the two usable dictionaries.
export const trimDictionaries = async (root, output) => {
  const [loader, data] = await Promise.all([
    readFile(join(root, 'piper_phonemize.js'), 'utf8'),
    readFile(join(root, 'piper_phonemize.data')),
  ])
  const start = loader.indexOf('loadPackage({"files":') + 'loadPackage('.length
  const end = loader.indexOf('}', loader.indexOf('"remote_package_size":', start)) + 1
  const metadata = JSON.parse(loader.slice(start, end))
  if (metadata.remote_package_size !== data.length) throw Error('Unexpected phonemizer data size')
  const chunks = []
  let size = 0
  metadata.files = metadata.files.filter(({ filename }) =>
    !filename.endsWith('_dict') || /\/(en|cmn)_dict$/.test(filename))
  for (const file of metadata.files) {
    const bytes = data.subarray(file.start, file.end)
    file.start = size
    size += bytes.length
    file.end = size
    chunks.push(bytes)
  }
  metadata.remote_package_size = size
  await Promise.all([
    writeFile(join(output, 'piper_phonemize.js'), loader.slice(0, start) + JSON.stringify(metadata) + loader.slice(end)),
    writeFile(join(output, 'piper_phonemize.data'), Buffer.concat(chunks)),
  ])
}

// Both pinned Piper graphs already compute cumulative phoneme durations.
// Expose that existing tensor to the build only. GraphProto.value_info (13)
// and GraphProto.output (12) have the same ValueInfoProto payload. Change
// just that field tag on an in-memory copy, never the distributed bytes.
const timingOutput = '/CumSum_output_0'
export const exposeTimings = bytes => {
  const name = bytes.lastIndexOf(timingOutput)
  if (name < 4 || bytes[name - 4] !== 0x6a || bytes[name - 2] !== 0x0a || bytes[name - 1] !== timingOutput.length)
    throw Error('Unexpected Piper timing metadata')
  bytes[name - 4] = 0x62
}

// A single utterance retains connected speech and the right context for
// short syllables. Stretch only the two breaks, where eSpeak put the dashes.
export const spacePair = (result, phonemes, config) => {
  const pcm = result.output.data
  const ends = result[timingOutput].data
  const stride = pcm.length / ends.at(-1)
  const rate = config.audio.sample_rate
  const map = config.phoneme_id_map
  const pause = Math.round(rate * .27)
  const cuts = []
  let token = map['^'].length + map['_'].length
  for (const sound of phonemes) {
    if (!map[sound]) continue
    if (sound === ';') {
      // Mandarin's initial consonants often start during the preceding blank.
      const start = (ends[token - 1] - (config.espeak.voice === 'cmn' ? 3 : 0)) * stride
      const end = ends[token + (config.espeak.voice === 'cmn' ? 0 : 3)] * stride
      const fade = Math.round(rate * .012)
      let cut = start, best = Infinity
      // Find a low-energy crossing near the punctuation, away from speech.
      for (let i = start; i <= end; i += 16) {
        let energy = 0
        for (let j = i - fade; j < i + fade; j++) energy += pcm[j] ** 2
        if (energy < best) { cut = i; best = energy }
      }
      if (!Number.isFinite(best)) throw Error('Invalid pause interval')
      // Replace just the quiet interval with a consistent beat. Soft edges
      // avoid clicks even when a model connected the adjacent syllables.
      let left = cut, right = cut
      while (left > 0 && Math.abs(pcm[left - 1]) < .014) left--
      while (right < pcm.length && Math.abs(pcm[right]) < .014) right++
      for (let i = 0; i < fade; i++) {
        pcm[right + i] *= i / fade
        pcm[left - 1 - i] *= i / fade
      }
      cuts.push({ left, right })
    }
    token += map[sound].length + map['_'].length
  }
  if (cuts.length !== 2 || !Number.isInteger(stride)) throw Error('Expected two spoken pauses')
  const length = cuts.reduce((n, { left, right }) => n + pause - (right - left), pcm.length)
  const output = new Float32Array(length)
  let start = 0, offset = 0
  for (const { left, right } of cuts) {
    output.set(pcm.subarray(start, left), offset)
    offset += left - start + pause
    start = right
  }
  output.set(pcm.subarray(start), offset)
  return output
}

// Use the browser worker itself to render common cues once, on the build
// machine. Only verified local files are available to this offline renderer.
export const createRenderer = (root, output, paced = false) => {
  const origin = 'https://foldkid.invalid/'
  const local = url => {
    const { href, pathname } = new URL(url)
    const name = pathname.slice(1)
    if (href !== origin + name || !/^[a-z0-9_.-]+$/i.test(name) || name.startsWith('.')) throw Error('Invalid model asset')
    return join(['piper_phonemize.js', 'piper_phonemize.data'].includes(name) ? output : root, name)
  }
  const sandbox = createContext({
    URL, TextDecoder, TextEncoder, WebAssembly, console, performance, setTimeout, clearTimeout,
    location: new URL('worker.js', origin), navigator: { hardwareConcurrency: 1 },
    readVoiceBinary: async name => {
      const bytes = await readFile(local(new URL(name, origin)))
      if (paced && name.endsWith('.onnx')) exposeTimings(bytes)
      return new Uint8Array(bytes).buffer
    },
    // ONNX Runtime can read its original WASM file directly in this renderer.
    configureVoiceRuntime: () => undefined,
    importScripts: (...urls) => {
      for (const url of urls) runInContext(readFileSync(local(url), 'utf8'), sandbox, { filename: url })
    },
    fetch: async url => new Response(await readFile(local(url)), {
      headers: { 'Content-Type': String(url).endsWith('.wasm') ? 'application/wasm' : 'application/octet-stream' },
    }),
    addEventListener() {},
    postMessage(message) {
      if (message.event === 'phonemizer.warn') console.warn(message.detail)
    },
  })
  sandbox.self = sandbox
  const worker = readFileSync(join(import.meta.dirname, 'voice-model-worker.js'), 'utf8')
  const render = runInContext(worker + '\nsynthesize', sandbox, { filename: 'voice-model-worker.js' })
  return (language, text, rate) => render(language, text, rate, paced ? spacePair : undefined)
}
