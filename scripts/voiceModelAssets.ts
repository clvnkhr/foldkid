import { createHash } from 'node:crypto'
import { createReadStream } from 'node:fs'
import { readFile, stat } from 'node:fs/promises'
import { extname, join } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import assets from './voice-model-assets.json'

const contentTypes: Record<string, string> = {
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.wasm': 'application/wasm',
  '.MODEL_CARD': 'text/plain',
}
const assetDirectory = 'voice-model/int8-v3/'

// The page can load before its new service worker takes control. Both the page
// and the offline preload must request the index for this exact set of packs.
export const voiceIndexUrl = (name: string, revision: string): string =>
  name === assetDirectory + 'clips.json' ? name + '?v=' + revision.slice(0, 16) : name

/** Serve or emit the voice files only for the preview and Pages builds. */
export const voiceModelAssets = (): Plugin => {
  let config: ResolvedConfig
  const prepared = new Set(['worker.js', 'clips.json', 'piper_phonemize.js',
    'brotli_dec_wasm.js', 'brotli_dec_wasm_bg.wasm', 'brotli-LICENSE.txt', 'fflate-LICENSE.txt'])
  const names = new Set([...prepared, ...assets.map(({ name }) => /\.(wasm|onnx|data)$/.test(name) ? name + '.br.bin' : name)])
  const source = (name: string): string =>
    join(config.root, '.voice-model-assets', prepared.has(name) || name.endsWith('.bin') ? 'prepared' : '', name)

  return {
    name: 'foldkid-voice-model-assets',
    async config({ root }, { command }) {
      if (command !== 'build') return
      const bytes = await readFile(join(root ?? process.cwd(), '.voice-model-assets', 'prepared', 'clips.json'))
      const revision = createHash('sha256').update(bytes).digest('hex')
      const name = voiceIndexUrl(assetDirectory + 'clips.json', revision).slice(assetDirectory.length)
      return { define: { 'import.meta.env.VOICE_CLIP_INDEX': JSON.stringify(name) } }
    },
    configResolved(resolved) { config = resolved },
    async buildStart() {
      const index = JSON.parse(await readFile(source('clips.json'), 'utf8')) as { pages: string[] }
      for (const page of index.pages) {
        if (!/^[a-f0-9]{16}\.bin$/.test(page)) throw new Error('Invalid speech clip filename')
        names.add(page)
      }
      if (config.command !== 'build') return
      for (const [file, name] of [['VOICE-MODEL.md', 'NOTICE.txt'], ['onnxruntime-LICENSE.txt', 'onnxruntime-LICENSE.txt']] as const) {
        this.emitFile({ type: 'asset', fileName: assetDirectory + name, source: await readFile(join(config.root, 'scripts', file)) })
      }
      for (const name of names) {
        try {
          this.emitFile({ type: 'asset', fileName: `${assetDirectory}${name}`, source: await readFile(source(name)) })
        } catch {
          throw new Error(`Missing speech asset ${name}. Run npm run prepare:voice-model.`)
        }
      }
    },
    configureServer(server) {
      const prefix = `${server.config.base}${assetDirectory}`
      server.middlewares.use(async (request, response, next) => {
        const pathname = (request.url ?? '').split('?')[0] ?? ''
        if (!pathname.startsWith(prefix)) { next(); return }
        const name = pathname.slice(prefix.length)
        if (!names.has(name)) { response.statusCode = 404; response.end(); return }
        const location = source(name)
        try {
          const info = await stat(location)
          response.setHeader('Content-Type', contentTypes[extname(name)] ?? 'application/octet-stream')
          response.setHeader('Content-Length', info.size)
          response.setHeader('Cache-Control', 'no-store')
          createReadStream(location).on('error', () => response.destroy()).pipe(response)
        } catch {
          response.statusCode = 404
          response.end('Run npm run prepare:voice-model.')
        }
      })
    },
  }
}
