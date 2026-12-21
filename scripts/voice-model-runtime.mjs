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

// Use the browser worker itself to render common cues once, on the build
// machine. Only verified local files are available to this offline renderer.
export const createRenderer = (root, output) => {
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
    readVoiceBinary: async name => new Uint8Array(await readFile(local(new URL(name, origin)))).buffer,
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
  return runInContext(worker + '\nsynthesize', sandbox, { filename: 'voice-model-worker.js' })
}
