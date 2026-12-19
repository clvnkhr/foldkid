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
const assetDirectory = 'voice-model/int8-v1/'

/** Serve or emit the local experiment without adding these assets to normal public builds. */
export const voiceModelAssets = (): Plugin => {
  let config: ResolvedConfig
  const names = new Set(['worker.js', ...assets.map(asset => asset.name)])
  const source = (name: string): string => name === 'worker.js'
    ? join(config.root, 'scripts', 'voice-model-worker.js')
    : join(config.root, '.voice-model-assets', name)

  return {
    name: 'foldkid-voice-model-assets',
    configResolved: resolved => { config = resolved },
    async buildStart() {
      if (config.command !== 'build') return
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
