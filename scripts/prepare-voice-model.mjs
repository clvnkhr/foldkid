import { createHash } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import assets from './voice-model-assets.json' with { type: 'json' }

const root = join(import.meta.dirname, '..', '.voice-model-assets')
const checksum = bytes => createHash('sha256').update(bytes).digest('hex')
await mkdir(root, { recursive: true })

for (const asset of assets) {
  const destination = join(root, asset.name)
  const existing = await readFile(destination).catch(() => undefined)
  if (existing && checksum(existing) === asset.sha256) continue
  console.log(`Downloading ${asset.name}`)
  const response = await fetch(asset.url, { signal: AbortSignal.timeout(180_000) })
  if (!response.ok) throw new Error(`${asset.name} download failed: HTTP ${response.status}`)
  const bytes = Buffer.from(await response.arrayBuffer())
  if (checksum(bytes) !== asset.sha256) throw new Error(`Checksum mismatch for ${asset.name}`)
  const temporary = `${destination}.part`
  try {
    await writeFile(temporary, bytes)
    await rename(temporary, destination)
  } finally {
    await rm(temporary, { force: true })
  }
}

console.log('Speech model assets verified.')
