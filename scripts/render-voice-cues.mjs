import { parentPort, workerData } from 'node:worker_threads'
import { Mp3Encoder } from '@breezystack/lamejs'
import { createRenderer } from './voice-model-runtime.mjs'

// Encode only the model's mono PCM output. Never transcode the native MP3s.
const encodeCue = (wav, paced) => {
  if (wav.length < 2000 || wav.readUInt32LE(40) !== wav.length - 44 ||
      wav.readUInt16LE(22) !== 1 || wav.readUInt16LE(34) !== 16) throw Error('Invalid synthesized audio')
  const rate = wav.readUInt32LE(24)
  const pcm = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2)
  // Discard only the model's quiet tail. Leave a margin for soft consonants.
  let end = pcm.length
  while (end && Math.abs(pcm[end - 1]) < 32) end--
  if (!end) throw Error('Silent synthesized audio')
  // For the slower, single-speaker pairs, spend fewer bits on the two
  // internal breaks. Keep the sample rate and the consonants at both ends.
  let start = 0
  if (paced) {
    while (start < end && Math.abs(pcm[start]) < 96) start++
    start = Math.max(0, start - Math.round(rate * 0.06))
  }
  const encoder = new Mp3Encoder(1, rate, paced ? 48 : 56)
  const data = encoder.encodeBuffer(pcm.subarray(start, end + Math.round(rate * 0.08)))
  return Buffer.concat([Buffer.from(data), Buffer.from(encoder.flush())])
}

const { root, output, language, rate, words, paced } = workerData
const synthesize = createRenderer(root, output, paced)
const audio = []
for (const word of words) {
  const wav = await synthesize(language, word, rate)
  audio.push(encodeCue(Buffer.from(wav), paced))
}
parentPort.postMessage(audio)
