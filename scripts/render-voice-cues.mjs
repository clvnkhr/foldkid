import { parentPort, workerData } from 'node:worker_threads'
import { Mp3Encoder } from '@breezystack/lamejs'
import { createRenderer } from './voice-model-runtime.mjs'

// Encode only the model's mono PCM output. Never transcode the native MP3s.
const encodeCue = wav => {
  if (wav.length < 2000 || wav.readUInt32LE(40) !== wav.length - 44 ||
      wav.readUInt16LE(22) !== 1 || wav.readUInt16LE(34) !== 16) throw Error('Invalid synthesized audio')
  const rate = wav.readUInt32LE(24)
  const pcm = new Int16Array(wav.buffer, wav.byteOffset + 44, (wav.length - 44) / 2)
  // Discard only the model's quiet tail. Leave a margin for soft consonants.
  let end = pcm.length
  while (end && Math.abs(pcm[end - 1]) < 32) end--
  if (!end) throw Error('Silent synthesized audio')
  const encoder = new Mp3Encoder(1, rate, 56)
  const data = encoder.encodeBuffer(pcm.subarray(0, end + Math.round(rate * 0.08)))
  return Buffer.concat([Buffer.from(data), Buffer.from(encoder.flush())])
}

const { root, output, language, rate, words } = workerData
const synthesize = createRenderer(root, output)
const audio = []
for (const word of words) {
  const wav = await synthesize(language, word, rate)
  audio.push(encodeCue(Buffer.from(wav)))
}
parentPort.postMessage(audio)
