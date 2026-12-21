import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import type { Plugin } from 'vite'

// The hand illustrations use absolute M, L and C commands. Relative control
// points share the starting point of their curve. Keep all seven decimals.
const compactHandPath = (path: string): string => {
  let x = 0
  let y = 0
  const scale = 10_000_000
  return path.split(/ (?=[MCLz])/).map(segment => {
    if (segment === 'z') return segment
    const [op, ...points] = segment.split(' ')
    if (!(op === 'M' || op === 'L' || op === 'C') || points.length !== (op === 'C' ? 3 : 1)) {
      throw new Error('Unexpected hand path command')
    }
    const relative = points.map((point, i) => {
      if (!/^-?\d+(?:\.\d{1,7})?,-?\d+(?:\.\d{1,7})?$/.test(point)) throw new Error('Unexpected hand path point')
      const [a, b] = point.split(',').map(n => Math.round(Number(n) * scale)) as [number, number]
      const delta = `${(a - x) / scale},${(b - y) / scale}`
      if (i === points.length - 1) { x = a; y = b }
      return delta
    })
    return op === 'M' ? segment : op.toLowerCase() + relative.join(' ')
  }).join('')
}

// Almost every two-piece recipe repeats the same pair in its ideographic
// description. Store it once. Keep explicit parts for exceptions such as 森.
type Recipe = readonly [string, string, readonly [string, string]]
const compactCatalogue = ({ recipes, ...rest }: { recipes: readonly Recipe[] }): string => {
  const rows = recipes.map(([character, ids, [a, b]]) => {
    const label = character + ids
    if (/[\s:]/.test(label + a + b) || [character, a, b].some(glyph => Array.from(glyph).length !== 1)) {
      throw new Error('Unexpected Character Lab recipe: ' + label)
    }
    return ids.slice(1) === a + b ? label : label + ':' + a + b
  })
  return `export default { ...${JSON.stringify(rest)},
    recipes: ${JSON.stringify(rows.join(' '))}.split(' ').map(row => {
      const [label, parts] = row.split(':')
      const character = String.fromCodePoint(label.codePointAt(0))
      const ids = label.slice(character.length)
      return [character, ids, Array.from(parts ?? ids.slice(1))]
    })
  }`
}

export const compactGameData = (): Plugin => ({
  name: 'foldkid-compact-game-data',
  apply: 'build',
  enforce: 'pre',
  resolveId(source, importer) {
    if (source === './characterLabCatalogue.json' && importer?.endsWith('/src/games/characterLabDomain.ts')) {
      return join(dirname(importer), 'characterLabCatalogue.json.compact.js')
    }
  },
  async load(id) {
    if (!id.endsWith('/characterLabCatalogue.json.compact.js')) return
    const file = id.slice(0, -'.compact.js'.length)
    this.addWatchFile(file)
    return compactCatalogue(JSON.parse(await readFile(file, 'utf8')))
  },
  transform(code, id) {
    if (!id.endsWith('/src/games/bsl/signs.ts')) return
    return { code: code.replace(/"M [^"]+"/g, path => JSON.stringify(compactHandPath(JSON.parse(path)))), map: null }
  },
})
