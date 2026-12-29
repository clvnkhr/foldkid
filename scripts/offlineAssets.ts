import { createHash } from 'node:crypto'
import { readFile, readdir } from 'node:fs/promises'
import { join, relative } from 'node:path'
import type { Plugin, ResolvedConfig } from 'vite'
import { voiceIndexUrl } from './voiceModelAssets'

export interface OfflineFile { readonly fileName: string; readonly source: string | Uint8Array }
export interface OfflineManifest {
  readonly base: string
  readonly version: string
  readonly assets: ReadonlyArray<{ readonly url: string; readonly revision: string; readonly critical: boolean }>
}
const hash = (value: string | Uint8Array): string => createHash('sha256').update(value).digest('hex')
const publicAsset = (name: string): boolean =>
  !name.startsWith('tarot/sources.') && /\.(?:avif|bin|css|gif|html|ico|jpeg|jpg|json|js|m4a|mp3|ogg|png|svg|wav|webp|woff2?)$/i.test(name)

export const buildOfflineManifest = (base: string, files: ReadonlyArray<OfflineFile>, worker: string): OfflineManifest => {
  if (!base.startsWith('/') || !base.endsWith('/') || base.includes('..') || base.includes('?') || base.includes('#')) throw new Error('Offline assets need an absolute app base path')
  const entries = files.map(({ fileName, source }) => {
    const revision = hash(source)
    const critical = !fileName.startsWith('voice-model/') && /\.(?:html|css|js)$/.test(fileName)
    return { url: base + voiceIndexUrl(fileName, revision), revision, critical }
  }).sort((a, b) => a.url.localeCompare(b.url))
  const index = entries.find(entry => entry.url === `${base}index.html`)
  if (!index) throw new Error('Offline assets are missing the built index.html')
  const assets = [{ url: base, revision: index.revision, critical: true }, ...entries]
  return { base, assets, version: hash(`${worker}\n${JSON.stringify(assets)}`).slice(0, 24) }
}

export const offlineWorkerSource = (manifest: OfflineManifest, worker: string): string =>
  `const FOLDKID_OFFLINE = ${JSON.stringify(manifest)};\n${worker}`

// Keep the training model and source recordings available to maintainers.
// Draw uses the exported weights. Both phonics games now play compact MP3 clips.
const runtimeFiles = async (root: string, dir = root): Promise<OfflineFile[]> => {
  const entries = await readdir(dir, { withFileTypes: true })
  const nested = await Promise.all(entries.map(async entry => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return runtimeFiles(root, path)
    const fileName = relative(root, path).replaceAll('\\', '/')
    if (!entry.isFile() || entry.name === '.DS_Store' || fileName === 'models/lenet-5-emnist-balanced/model.keras' ||
      /^audio\/phonemes\/[^/]+\.(?:ogg|m4a)$/.test(fileName)) return []
    return [{ fileName, source: await readFile(path) }]
  }))
  return nested.flat()
}

export const runtimePublicAssets = (): Plugin => {
  let publicDir: string
  return {
    name: 'foldkid-runtime-public-assets',
    apply: 'build',
    config: () => ({ build: { copyPublicDir: false } }),
    configResolved: resolved => { publicDir = resolved.publicDir },
    async buildStart() {
      if (!publicDir) return
      for (const file of await runtimeFiles(publicDir)) this.emitFile({ type: 'asset', ...file })
    },
  }
}

/** The worker changes whenever an emitted chunk or an unhashed public asset changes. */
export const offlineAssets = (): Plugin => {
  let config: ResolvedConfig
  return {
    name: 'foldkid-offline-assets',
    apply: 'build',
    enforce: 'post',
    configResolved: resolved => { config = resolved },
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        const files: OfflineFile[] = Object.values(bundle).flatMap(file =>
          file.type === 'chunk' ? [{ fileName: file.fileName, source: file.code }]
            : file.fileName.startsWith('voice-model/') || publicAsset(file.fileName) ? [{ fileName: file.fileName, source: file.source }] : [])
        const scripts = files.some(file => file.fileName.startsWith('voice-model/'))
          ? ['voice-wasm.js', 'offline-worker.js'] : ['offline-worker.js']
        const worker = (await Promise.all(scripts.map(script => readFile(join(config.root, 'scripts', script), 'utf8')))).join('\n')
        const manifest = buildOfflineManifest(config.base, files, worker)
        this.emitFile({ type: 'asset', fileName: 'offline-worker.js', source: offlineWorkerSource(manifest, worker) })
      },
    },
  }
}
