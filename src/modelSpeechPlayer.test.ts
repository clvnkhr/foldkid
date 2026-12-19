import { describe, expect, it, vi } from 'vitest'
import { createModelSpeechPlayer, type ModelSpeechRequest } from './modelSpeechPlayer'

const settle = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve()
}

const fixture = () => {
  const replies: Array<(bytes: ArrayBuffer) => void> = []
  const synthesize = vi.fn((_text: string, _language: string, _rate: number): Promise<ArrayBuffer> =>
    new Promise(resolve => replies.push(resolve)))
  const sources: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn>; onended: (() => void) | null }> = []
  const decoded = { duration: 0.5 }
  const decodeAudioData = vi.fn(async () => decoded as AudioBuffer)
  const context = {
    state: 'running',
    destination: {},
    decodeAudioData,
    createBufferSource: () => {
      const source = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: { value: 1 }, buffer: undefined, onended: null }
      sources.push(source)
      return source
    },
  }
  const onError = vi.fn()
  const player = createModelSpeechPlayer({ synthesize, context: () => context as unknown as AudioContext, onError })
  const finishSynthesis = async () => {
    replies.shift()!(new ArrayBuffer(16))
    await settle()
  }
  const request = (text: string, isCurrent = () => true, language: 'en' | 'zh' = 'en'): ModelSpeechRequest =>
    ({ text, language, rate: 1, pitch: 1, isCurrent })
  return { player, sources, synthesize, decodeAudioData, onError, finishSynthesis, request }
}

describe('experimental local speech playback', () => {
  it('drops outdated announcements while one worker inference is in flight', async () => {
    const { player, sources, request, finishSynthesis, synthesize, decodeAudioData } = fixture()
    try {
      player.speak(request('one'))
      player.speak(request('two'))
      player.speak(request('three'))
      expect(synthesize.mock.calls.map(call => call[0])).toEqual(['one'])
      await finishSynthesis()
      expect(decodeAudioData).not.toHaveBeenCalled()
      expect(synthesize.mock.calls.map(call => call[0])).toEqual(['one', 'three'])
      await finishSynthesis()
      expect(sources).toHaveLength(1)
      expect(sources[0]?.start).toHaveBeenCalledOnce()
    } finally { player.cancel() }
  })

  it('reuses the completed audio for a repeated phrase and stops the previous source', async () => {
    const { player, sources, request, finishSynthesis, synthesize } = fixture()
    try {
      player.speak(request('木', () => true, 'zh'))
      player.speak(request('木', () => true, 'zh'))
      await finishSynthesis()
      expect(synthesize).toHaveBeenCalledExactlyOnceWith('木', 'zh', 1)
      expect(sources).toHaveLength(1)
      player.speak(request('木', () => true, 'zh'))
      expect(sources[0]?.stop).toHaveBeenCalledOnce()
      expect(sources[0]?.disconnect).toHaveBeenCalledOnce()
      expect(sources).toHaveLength(2)
      expect(synthesize).toHaveBeenCalledOnce()
    } finally { player.cancel() }
  })

  it('does not play inference results after navigation or mute and releases a playing source', async () => {
    const { player, request, finishSynthesis, sources } = fixture()
    let current = true
    try {
      player.speak(request('one', () => current))
      current = false
      player.invalidate()
      await finishSynthesis()
      expect(sources).toHaveLength(0)
      current = true
      player.speak(request('two', () => current))
      await finishSynthesis()
      current = false
      player.invalidate()
      expect(sources[0]?.stop).toHaveBeenCalledOnce()
      expect(sources[0]?.disconnect).toHaveBeenCalledOnce()
    } finally { player.cancel() }
  })

  it('recovers from rejected synthesis without playing a stale request', async () => {
    const { player, synthesize, onError, request, sources, finishSynthesis } = fixture()
    try {
      synthesize.mockRejectedValueOnce(new Error('model unavailable'))
      player.speak(request('one'))
      await settle()
      expect(onError).toHaveBeenCalledOnce()
      expect(sources).toHaveLength(0)
      player.speak(request('two'))
      await finishSynthesis()
      expect(sources[0]?.start).toHaveBeenCalledOnce()
    } finally { player.cancel() }
  })
})
