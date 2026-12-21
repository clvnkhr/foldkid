// @vitest-environment node
import { resolve } from 'node:path'
import { runInNewContext } from 'node:vm'
import { build } from 'vite'
import { expect, it } from 'vitest'
import { compactGameData } from '../scripts/compactGameData'
import { BSL_HAND_PATHS } from './games/bsl/signs'
import catalogue from './games/characterLabCatalogue.json'

// Resolve relative and absolute control points independently at source precision.
const points = (path: string) => {
  let x = 0
  let y = 0
  return Array.from(path.matchAll(/([MLClcz])([^MLClcz]*)/g), ([, op, args]) => {
    if (op === 'z') return ['z']
    const relative = op === 'l' || op === 'c'
    const values = args!.trim().split(/[ ,]+/).map((number, index) =>
      Math.round(Number(number) * 1e7) + (relative ? index % 2 ? y : x : 0))
    x = values.at(-2)!
    y = values.at(-1)!
    return [op!.toUpperCase(), ...values]
  })
}

it('preserves every hand control point and every recipe in the production build', async () => {
  const entry = resolve('src/games/characterLabDomain.ts')
  const result = await build({
    configFile: false,
    publicDir: false,
    logLevel: 'silent',
    plugins: [compactGameData(), {
      name: 'expose-catalogue-for-test',
      load: id => id === entry
        ? "export { default as data } from './characterLabCatalogue.json'; export { BSL_HAND_PATHS as hands } from './bsl/signs'"
        : undefined,
    }],
    build: { write: false, lib: { entry, formats: ['iife'], name: 'games' } },
  })
  const output = Array.isArray(result) ? result[0] : result
  if (!output || !('output' in output)) throw new Error('Missing production output')
  const code = output.output[0].code
  expect(Buffer.byteLength(code)).toBeLessThan(450_000)
  const built = runInNewContext(code + '\ngames') as { data: typeof catalogue; hands: typeof BSL_HAND_PATHS }
  expect(built.data).toEqual(catalogue)
  for (const [letter, original] of Object.entries(BSL_HAND_PATHS)) {
    expect(points(built.hands[letter]!), letter).toEqual(points(original))
  }
})
