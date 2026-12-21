import { describe, expect, it, vi } from 'vitest'
import { createModelSpeechPlayer } from './modelSpeechPlayer'
import { readVoicePcm, stretchVoice } from './voiceSamples'

const context = {
  createBuffer: (channels: number, length: number, sampleRate: number) => {
    const samples = new Float32Array(length)
    return { length, numberOfChannels: channels, sampleRate, duration: length / sampleRate, getChannelData: () => samples }
  },
  decodeAudioData: vi.fn(),
} as unknown as AudioContext

const wave = (first: number, last: number) => {
  const bytes = new ArrayBuffer(50)
  const data = new DataView(bytes)
  for (const [at, name] of [[0, 'RIFF'], [8, 'WAVEfmt '], [36, 'data']] as const) {
    new Uint8Array(bytes).set(new TextEncoder().encode(name), at)
  }
  data.setUint32(4, 42, true)
  data.setUint32(16, 16, true)
  data.setUint16(20, 1, true)
  data.setUint16(22, 1, true)
  data.setUint32(24, 22050, true)
  data.setUint16(34, 16, true)
  data.setUint32(40, 6, true)
  data.setInt16(44, first, true)
  data.setInt16(48, last, true)
  return bytes
}

describe('short local voice cues', () => {
  it('plays signed PCM16 from the model directly, leaving MP3s and other WAV formats to the browser', () => {
    const bytes = wave(-32768, 16384)
    const result = readVoicePcm(context, bytes)!
    expect(result.sampleRate).toBe(22050)
    expect(result.getChannelData(0)).toEqual(new Float32Array([-1, 0, 0.5]))
    expect(context.decodeAudioData).not.toHaveBeenCalled()
    expect(readVoicePcm(context, bytes.slice(0, 48))).toBeUndefined()
    new DataView(bytes).setUint16(22, 2, true)
    expect(readVoicePcm(context, bytes)).toBeUndefined()
    expect(readVoicePcm(context, new ArrayBuffer(5000))).toBeUndefined()
  })

  it('makes quiet cues audible without boosting loud ones or applying gain twice on a cache hit', async () => {
    const peaks: number[] = []
    const getClip = vi.fn(async (text: string) => ({
      bytes: wave(text === 'one' ? 8192 : text === 'two' ? 2048 : 24576, 0),
    }))
    const player = createModelSpeechPlayer({
      getClip, synthesize: vi.fn(),
      context: () => ({
        ...context, state: 'running', currentTime: 0, destination: {},
        createBufferSource: () => ({
          buffer: null as AudioBuffer | null, playbackRate: { value: 1 },
          start() { peaks.push(this.buffer!.getChannelData(0)[0]!) },
          connect: vi.fn(), disconnect: vi.fn(), stop: vi.fn(),
        }),
      }) as unknown as AudioContext,
    })
    try {
      for (const text of ['one', 'one', 'two', 'three', 'one']) {
        if (peaks.length === 4) player.release()
        player.speak({ text, language: 'en', rate: 1, pitch: 1, isCurrent: () => true })
        await Promise.resolve()
        await Promise.resolve()
      }
      expect(peaks.map(peak => peak.toFixed(3))).toEqual(['0.620', '0.620', '0.188', '0.750', '0.620'])
      expect(getClip).toHaveBeenCalledTimes(4)
      expect(context.decodeAudioData).not.toHaveBeenCalled()
    } finally { player.release() }
  })

  it.each([0.65, 1.4, 2.5])('changes duration at %sx while preserving the original pitch', speed => {
    const input = context.createBuffer(1, 44100, 44100)
    const samples = input.getChannelData(0)
    for (let i = 0; i < samples.length; i++) samples[i] = Math.sin(2 * Math.PI * 307 * i / input.sampleRate)
    expect(stretchVoice(context, input, 1)).toBe(input)
    const output = stretchVoice(context, input, speed)
    const result = output.getChannelData(0)
    expect(output.duration).toBeCloseTo(1 / speed, 4)
    let cycles = 0
    for (let i = 1; i < result.length; i++) if (result[i]! > 0 && result[i - 1]! <= 0) cycles++
    expect(Math.abs(cycles / output.duration - 307)).toBeLessThan(4)
    expect(result.every(Number.isFinite)).toBe(true)
  })
})
