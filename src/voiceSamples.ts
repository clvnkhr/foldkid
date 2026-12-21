// Live synthesis produces mono PCM16 behind a fixed 44-byte WAV header.
// Play it directly. Prepared MP3 cues use the browser decoder.
export const readVoicePcm = (ctx: AudioContext, bytes: ArrayBuffer): AudioBuffer | undefined => {
  const wav = new DataView(bytes)
  if (bytes.byteLength < 46 || wav.getUint32(0) !== 0x52494646 ||
    wav.getUint32(8) !== 0x57415645 || wav.getUint32(12) !== 0x666d7420 ||
    wav.getUint32(16, true) !== 16 || wav.getUint16(20, true) !== 1 ||
    wav.getUint16(22, true) !== 1 || wav.getUint16(34, true) !== 16 ||
    wav.getUint32(36) !== 0x64617461 || wav.getUint32(40, true) !== bytes.byteLength - 44 ||
    bytes.byteLength % 2) return
  const buffer = ctx.createBuffer(1, (bytes.byteLength - 44) / 2, wav.getUint32(24, true))
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = wav.getInt16(44 + i * 2, true) / 32768
  return buffer
}

// Short clips need the same independent speed and pitch controls as live
// synthesis. At custom speeds overlap 40 ms frames, matching each new frame
// to the existing waveform before crossfading (WSOLA). The default skips
// this entirely. Only the resulting short buffer is cached.
export const stretchVoice = (ctx: AudioContext, buffer: AudioBuffer, speed: number): AudioBuffer => {
  if (!Number.isFinite(speed) || Math.abs(speed - 1) < 0.001) return buffer
  const rate = buffer.sampleRate
  const step = Math.round(rate * 0.02)
  const length = Math.round(buffer.length / Math.min(3, Math.max(0.5, speed)))
  const frame = 2 * step
  if (Math.min(length, buffer.length) <= frame) return buffer
  const output = ctx.createBuffer(1, length, rate)
  const src = buffer.getChannelData(0)
  const dest = output.getChannelData(0)
  const radius = Math.round(rate * 0.007)
  const stride = Math.max(1, Math.floor(rate / 8000))
  dest.set(src.subarray(0, frame))
  for (let pos = step; pos + step < length; pos += step) {
    const expected = Math.round(pos * (src.length - frame) / (length - frame))
    const size = Math.min(frame, length - pos)
    const end = Math.min(src.length - size, expected + radius)
    let start = Math.min(expected, end)
    let best = -Infinity
    for (let test = Math.max(0, expected - radius); test <= end; test += stride) {
      let dot = 0
      let power = 1e-9
      for (let i = 0; i < step; i += stride) {
        const sample = src[test + i]!
        dot += sample * dest[pos + i]!
        power += sample * sample
      }
      const score = dot / Math.sqrt(power)
      if (score > best) { start = test; best = score }
    }
    for (let i = 0; i < step; i++) {
      const weight = i / step
      dest[pos + i] = dest[pos + i]! * (1 - weight) + src[start + i]! * weight
    }
    dest.set(src.subarray(start + step, start + size), pos + step)
  }
  return output
}
