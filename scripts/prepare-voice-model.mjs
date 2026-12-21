import { createHash } from 'node:crypto'
import { createReadStream, createWriteStream } from 'node:fs'
import { mkdir, rename, rm } from 'node:fs/promises'
import { join } from 'node:path'
import { pipeline } from 'node:stream/promises'
import { prepareClips, recordingSources } from './voice-model-clips.mjs'
import { trimDictionaries } from './voice-model-runtime.mjs'
import { packVoiceRuntime } from './pack-voice.mjs'
import assets from './voice-model-assets.json' with { type: 'json' }

const root = join(import.meta.dirname, '..', '.voice-model-assets')
// The recording archive is hundreds of MB. Avoid buffering it just to
// validate an existing installation or to write a new one.
const checksum = async path => {
  const hash = createHash('sha256')
  for await (const chunk of createReadStream(path)) hash.update(chunk)
  return hash.digest('hex')
}
const output = join(root, 'prepared')
await mkdir(output, { recursive: true })

for (const asset of [...assets, ...recordingSources]) {
  const destination = join(root, asset.name)
  if (await checksum(destination).catch(() => undefined) === asset.sha256) continue
  console.log(`Downloading ${asset.name}`)
  const response = await fetch(asset.url, { signal: AbortSignal.timeout(600_000) })
  if (!response.ok || !response.body) throw new Error(`${asset.name} download failed: HTTP ${response.status}`)
  const temporary = `${destination}.part`
  try {
    await pipeline(response.body, createWriteStream(temporary))
    if (await checksum(temporary) !== asset.sha256) throw new Error(`Checksum mismatch for ${asset.name}`)
    await rename(temporary, destination)
  } finally {
    await rm(temporary, { force: true })
  }
}

await trimDictionaries(root, output)
await packVoiceRuntime(root, output, assets)
await prepareClips(root, output, assets)
console.log('Speech model assets verified.')
