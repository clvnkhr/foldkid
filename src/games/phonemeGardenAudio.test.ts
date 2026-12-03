import { describe, expect, it, vi } from 'vitest'
import { createPhonemePlayer } from './phonemeGardenAudio'

const clip = '/audio/phonemes/open-front-unrounded-vowel.wav'
const nextClip = '/audio/phonemes/velar-nasal.wav'

const fixture = () => {
  const buffer = Object.freeze({}) as AudioBuffer
  const response = () => new Response(new ArrayBuffer(64))
  const request = vi.fn<typeof fetch>(async () => response())
  const sources: ReturnType<typeof source>[] = []
  function source() {
    return {
      connect: vi.fn(), start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(),
      onended: null,
    }
  }
  const decode = vi.fn(async (_bytes: ArrayBuffer) => buffer)
  const context = {
    decodeAudioData: decode,
    createBufferSource: vi.fn(() => {
      const node = source()
      sources.push(node)
      return node
    }),
  } as unknown as AudioContext

  const player = createPhonemePlayer(() => context, request)
  return { player, request, decode, sources, buffer, response }
}

describe('Phoneme Garden clip player', () => {
  it('keeps preloaded recordings local to the mounted player and decodes once per clip', async () => {
    const { player, request, decode, sources } = fixture()
    try {
      player.preload([clip])
      await player.play(clip)
      await player.play(clip)
      expect(request).toHaveBeenCalledTimes(1)
      expect(decode).toHaveBeenCalledTimes(1)
      expect(sources).toHaveLength(2)
      expect(sources[0]?.start).toHaveBeenCalledTimes(1)
      expect(sources[0]?.stop).toHaveBeenCalledTimes(1)
      expect(sources[0]?.disconnect).toHaveBeenCalledTimes(1)
      expect(sources[1]?.start).toHaveBeenCalledTimes(1)
    } finally {
      player.dispose()
      expect(sources[1]?.disconnect).toHaveBeenCalledTimes(1)
    }
  })

  it('plays only the latest tap when an earlier clip takes longer to load', async () => {
    const { player, request, sources, response } = fixture()
    let resolveFirst: (value: Response) => void = () => {}
    request.mockImplementationOnce(() => new Promise(resolve => { resolveFirst = resolve }))
    try {
      const slower = player.play(clip)
      await player.play(nextClip)
      resolveFirst(response())
      await slower
      expect(sources).toHaveLength(1)
      expect(sources[0]?.start).toHaveBeenCalledTimes(1)
    } finally {
      player.dispose()
    }
  })

  it('drops a cancelled or muted clip waiting on a decode and aborts preload on unmount', async () => {
    const { player, decode, sources, buffer, request } = fixture()
    let resolveDecode: (buffer: AudioBuffer) => void = () => {}
    decode.mockImplementationOnce(() => new Promise(resolve => { resolveDecode = resolve }))
    const command = new AbortController()
    try {
      const loading = player.play(clip, command.signal)
      await vi.waitFor(() => { expect(decode).toHaveBeenCalledTimes(1) })
      command.abort()
      resolveDecode(buffer)
      await loading
      expect(sources).toHaveLength(0)

      const muted = player.play(clip)
      player.stop()
      await muted
      expect(sources).toHaveLength(0)

      player.preload([nextClip])
      await vi.waitFor(() => { expect(request).toHaveBeenCalledTimes(2) })
      const signal = request.mock.calls[1]?.[1]?.signal
      expect(signal?.aborted).toBe(false)
      player.dispose()
      expect(signal?.aborted).toBe(true)
    } finally {
      player.dispose()
    }
  })
})
