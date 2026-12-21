import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { brotliCompressSync, brotliDecompressSync, constants } from 'node:zlib'

// Ship just the compressed copy. A binary suffix avoids depending on
// Content-Encoding support from a particular static host or offline cache.
export const packVoiceRuntime = async (root, output, assets) => {
  const sizes = {}
  for (const { name } of assets) {
    if (!/\.(wasm|onnx|data)$/.test(name)) continue
    const target = join(output, name + '.br.bin')
    const source = await readFile(join(name === 'piper_phonemize.data' ? output : root, name))
    sizes[name] = source.length
    // Quality 11 takes time. Reuse only packs that still match the source.
    try {
      if (brotliDecompressSync(await readFile(target), { maxOutputLength: source.length }).equals(source)) continue
    } catch { /* Missing or damaged pack. */ }
    console.log('Compressing', name)
    const packed = brotliCompressSync(source, {
      params: { [constants.BROTLI_PARAM_QUALITY]: 11, [constants.BROTLI_PARAM_SIZE_HINT]: source.length },
    })
    if (!brotliDecompressSync(packed).equals(source)) throw Error('Voice pack mismatch: ' + name)
    await writeFile(target, packed)
  }
  const scripts = await Promise.all(['voice-wasm.js', 'voice-model-loader.js', 'voice-model-worker.js']
    .map(file => readFile(join(import.meta.dirname, file), 'utf8')))
  const decoder = new URL(import.meta.resolve('brotli-dec-wasm/web'))
  await Promise.all([
    writeFile(join(output, 'worker.js'), `const voiceSizes = ${JSON.stringify(sizes)};\n${scripts.join('\n')}`),
    writeFile(join(output, 'fflate-LICENSE.txt'), await readFile(new URL('../LICENSE', import.meta.resolve('fflate')))),
    ...['brotli_dec_wasm.js', 'brotli_dec_wasm_bg.wasm', '../LICENSE-MIT.txt'].map(async file => {
      const name = file.startsWith('../') ? 'brotli-LICENSE.txt' : file
      await writeFile(join(output, name), await readFile(new URL(file, decoder)))
    }),
  ])
}
