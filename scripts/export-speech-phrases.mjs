import { writeFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { Window } from 'happy-dom'
import { createServer } from 'vite'

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: {
    priority: { type: 'boolean' },
    compact: { type: 'boolean' },
    extended: { type: 'boolean' },
    'count-limit': { type: 'string' },
  },
})
if (positionals.length !== 1 || [values.priority, values.compact, values.extended].filter(Boolean).length > 1) {
  throw new Error('Usage: node scripts/export-speech-phrases.mjs output.json [--priority | --compact | --extended] [--count-limit=N]')
}

// Some game modules import Foldkit's HTML helpers, which reference a window at load time.
const window = new Window()
globalThis.window = window
globalThis.document = window.document
const server = await createServer({
  configFile: false,
  optimizeDeps: { noDiscovery: true },
  server: { middlewareMode: true, ws: false, watch: null },
})
try {
  const { collectSpeechPhrases } = await server.ssrLoadModule('/scripts/collect-speech-phrases.ts')
  const phrases = collectSpeechPhrases({
    priorityOnly: values.priority,
    compact: values.compact,
    extended: values.extended,
    countLimit: values['count-limit'] === undefined ? undefined : Number(values['count-limit']),
  })
  await writeFile(positionals[0], `${JSON.stringify(phrases)}\n`)
  console.log(Object.fromEntries(Object.entries(phrases).map(([locale, entries]) => [locale, entries.length])))
} finally {
  await server.close()
  await window.close()
}
