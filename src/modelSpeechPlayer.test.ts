import { describe, expect, it, vi } from 'vitest'
import { createModelSpeechPlayer, type ModelSpeechRequest, type VoiceClip } from './modelSpeechPlayer'

const settle = async () => {
  for (let index = 0; index < 8; index++) await Promise.resolve()
}

const fixture = (getClip?: (text: string) => Promise<VoiceClip | undefined>) => {
  const replies: Array<(bytes: ArrayBuffer) => void> = []
  const synthesize = vi.fn((_text: string, _language: string, _rate: number): Promise<ArrayBuffer> =>
    new Promise(resolve => replies.push(resolve)))
  const sources: Array<{ start: ReturnType<typeof vi.fn>; stop: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn>; onended: (() => void) | null }> = []
  const decoded = { duration: 0.5 }
  const decodeAudioData = vi.fn(async () => decoded as AudioBuffer)
  const context = {
    state: 'running',
    currentTime: 0,
    destination: {},
    decodeAudioData,
    createBufferSource: () => {
      const source = { start: vi.fn(), stop: vi.fn(), disconnect: vi.fn(), connect: vi.fn(), playbackRate: { value: 1 }, buffer: undefined, onended: null }
      sources.push(source)
      return source
    },
  }
  const onError = vi.fn()
  const player = createModelSpeechPlayer({ getClip, synthesize, context: () => context as unknown as AudioContext, onError })
  const finishSynthesis = async () => {
    replies.shift()!(new ArrayBuffer(16))
    await settle()
  }
  const request = (text: string, isCurrent = () => true, language: 'en' | 'zh' = 'en'): ModelSpeechRequest =>
    ({ text, language, rate: 1, pitch: 1, isCurrent })
  return { player, sources, synthesize, decodeAudioData, onError, finishSynthesis, request, context }
}

describe('experimental local speech playback', () => {
  it('decodes a whole recording once and replays it without another lookup', async () => {
    const getClip = vi.fn(async () => ({ bytes: new ArrayBuffer(12) }))
    const { player, request, decodeAudioData, sources, synthesize } = fixture(getClip)
    const fallback = vi.fn()
    try {
      player.speak({ ...request('green circle'), fallback })
      await settle()
      player.speak({ ...request('green circle'), fallback })
      expect(getClip).toHaveBeenCalledExactlyOnceWith('green circle', 'en', 1)
      expect(decodeAudioData).toHaveBeenCalledOnce()
      expect(sources[0]?.stop).toHaveBeenCalledOnce()
      expect(sources[1]?.start).toHaveBeenCalledOnce()
      expect(fallback).not.toHaveBeenCalled()
      expect(synthesize).not.toHaveBeenCalled()
    } finally { player.release() }
  })

  it('waits for a slow local recording without switching voices', async () => {
    vi.useFakeTimers()
    const fallback = vi.fn()
    const { player, request, sources, synthesize } = fixture(() =>
      new Promise(resolve => setTimeout(() => resolve({ bytes: new ArrayBuffer(16) }), 1500)))
    try {
      player.speak({ ...request('green circle'), fallback })
      await vi.advanceTimersByTimeAsync(1500)
      expect(sources[0]?.start).toHaveBeenCalledOnce()
      expect(fallback).not.toHaveBeenCalled()
      expect(synthesize).not.toHaveBeenCalled()
    } finally { player.release(); vi.useRealTimers() }
  })

  it('keeps only the newest queued phrase while a slow model starts and caches the result', async () => {
    vi.useFakeTimers()
    const { player, synthesize, request, sources, finishSynthesis } = fixture()
    const fallback = vi.fn()
    try {
      player.speak({ ...request('green triangle'), fallback })
      await vi.advanceTimersByTimeAsync(500)
      player.speak({ ...request('green cuboid'), fallback })
      await vi.advanceTimersByTimeAsync(1600)
      await finishSynthesis()
      expect(sources).toHaveLength(0)
      expect(synthesize.mock.calls.map(([text]) => text)).toEqual(['green triangle', 'green cuboid'])
      await vi.advanceTimersByTimeAsync(1300)
      await finishSynthesis()
      expect(sources[0]?.start).toHaveBeenCalledOnce()
      player.speak({ ...request('green cuboid'), fallback })
      expect(sources[1]?.start).toHaveBeenCalledOnce()
      expect(synthesize).toHaveBeenCalledTimes(2)
      expect(fallback).not.toHaveBeenCalled()
    } finally { player.release(); vi.useRealTimers() }
  })

  it('cancels fallback on scope changes, mute or release even during a stalled clip download', async () => {
    vi.useFakeTimers()
    const { player, request } = fixture(() => new Promise(() => {}))
    const fallback = vi.fn()
    let current = true
    try {
      player.speak({ ...request('green cuboid', () => current), fallback })
      current = false
      player.invalidate()
      expect(vi.getTimerCount()).toBe(0)
      player.speak({ ...request('green cuboid'), fallback })
      player.release()
      await vi.advanceTimersByTimeAsync(5000)
      expect(fallback).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    } finally { player.release(); vi.useRealTimers() }
  })

  it('retries a frozen audio clock, but never repeats completed speech with a missing ended event', async () => {
    vi.useFakeTimers()
    const { player, sources, context, request } = fixture(async () => ({ bytes: new ArrayBuffer(32) }))
    const fallback = vi.fn()
    try {
      player.speak({ ...request('green cuboid'), fallback })
      await settle()
      context.currentTime = 0.6
      await vi.advanceTimersByTimeAsync(2000)
      expect(fallback).not.toHaveBeenCalled()
      player.speak({ ...request('green cuboid'), fallback })
      await vi.advanceTimersByTimeAsync(1000)
      expect(sources[1]?.stop).toHaveBeenCalledOnce()
      expect(fallback).toHaveBeenCalledOnce()
      expect(vi.getTimerCount()).toBe(0)
    } finally { player.release(); vi.useRealTimers() }
  })

  it.each(['ended', 'timeout'])('uses the fallback once if %s fires before the voice can sound', async reason => {
    vi.useFakeTimers()
    const { player, sources, context, request, onError } = fixture(async () => ({ bytes: new ArrayBuffer(32) }))
    const fallback = vi.fn()
    try {
      context.currentTime = 42
      player.speak({ ...request('one'), fallback })
      await settle()
      const ended = sources[0]!.onended!
      if (reason === 'ended') ended()
      else {
        context.currentTime += 0.009
        context.state = 'interrupted'
        await vi.advanceTimersByTimeAsync(1000)
      }
      expect(fallback).toHaveBeenCalledOnce()
      expect(sources[0]!.disconnect).toHaveBeenCalledOnce()
      expect(onError).toHaveBeenCalledOnce()
      expect(vi.getTimerCount()).toBe(0)
      ended()
      expect(fallback).toHaveBeenCalledOnce()
    } finally { player.release(); vi.useRealTimers() }
  })

  it('never replays audible, superseded or out-of-scope words after an early end', async () => {
    vi.useFakeTimers()
    const { player, sources, context, request } = fixture(async () => ({ bytes: new ArrayBuffer(32) }))
    const fallback = vi.fn()
    let current = true
    try {
      player.speak({ ...request('one'), fallback })
      await settle()
      const oldEnd = sources[0]!.onended!
      player.speak({ ...request('two'), fallback })
      await settle()
      oldEnd()
      context.currentTime += 0.47
      sources[1]!.onended!()
      player.speak({ ...request('three', () => current), fallback })
      await settle()
      current = false
      sources[2]!.onended!()
      expect(fallback).not.toHaveBeenCalled()
      expect(vi.getTimerCount()).toBe(0)
    } finally { player.release(); vi.useRealTimers() }
  })

  it('falls back once when the audio source cannot start, without re-synthesizing the clip', async () => {
    const { player, request, context, synthesize } = fixture(async () => ({ bytes: new ArrayBuffer(32) }))
    const fallback = vi.fn()
    vi.spyOn(context, 'createBufferSource').mockImplementationOnce(() => { throw new Error('No Web Audio') })
    try {
      player.speak({ ...request('red triangle'), fallback })
      await settle()
      expect(fallback).toHaveBeenCalledOnce()
      expect(synthesize).not.toHaveBeenCalled()
    } finally { player.release() }
  })

  it('plays recorded tiles immediately even while a previous worker request is stuck', async () => {
    const { player, synthesize, request, sources, finishSynthesis, decodeAudioData } = fixture(async text =>
      text === '一' ? { bytes: new ArrayBuffer(42), reading: 'yī' } : undefined)
    try {
      player.speak(request('long phrase'))
      await settle()
      expect(synthesize).toHaveBeenCalledOnce()
      player.speak(request('一', () => true, 'zh'))
      await settle()
      expect(sources[0]?.start).toHaveBeenCalledOnce()
      await finishSynthesis()
      expect(decodeAudioData).toHaveBeenCalledOnce()
      expect(sources).toHaveLength(1)
    } finally { player.cancel() }
  })

  it('ignores late clip fetches, including after a newer tap or leaving the page', async () => {
    const replies: Array<(clip: VoiceClip) => void> = []
    const { player, request, sources, synthesize, decodeAudioData } = fixture(() =>
      new Promise(resolve => replies.push(resolve)))
    try {
      player.speak(request('one'))
      player.speak(request('two'))
      replies[1]!({ bytes: new ArrayBuffer(20) })
      await settle()
      replies[0]!({ bytes: new ArrayBuffer(10) })
      await settle()
      player.speak(request('three'))
      player.cancel()
      replies[2]!({ bytes: new ArrayBuffer(30) })
      await settle()
      expect(sources).toHaveLength(1)
      expect(decodeAudioData).toHaveBeenCalledOnce()
      expect(synthesize).not.toHaveBeenCalled()
    } finally { player.cancel() }
  })

  it('uses the model after a broken clip and skips the quiet lead-in on recordings', async () => {
    const { player, request, sources, synthesize, decodeAudioData, finishSynthesis } =
      fixture(async () => ({ bytes: new ArrayBuffer(42), reading: 'yī' }))
    const samples = new Float32Array(1000)
    samples.fill(0.009)
    samples.fill(0.4, 300, 701)
    decodeAudioData.mockResolvedValueOnce({ sampleRate: 1000, duration: 1, getChannelData: () => samples } as unknown as AudioBuffer)
    try {
      player.speak(request('一', () => true, 'zh'))
      await settle()
      expect(sources[0]?.start.mock.calls[0]?.[1]).toBeCloseTo(0.2)
      expect(sources[0]?.start.mock.calls[0]?.[2]).toBeCloseTo(0.58)
      decodeAudioData.mockRejectedValueOnce(new Error('invalid mp3'))
      player.speak(request('木', () => true, 'zh'))
      await settle()
      expect(synthesize).toHaveBeenCalledExactlyOnceWith('木', 'zh', 1)
      await finishSynthesis()
      expect(sources[1]?.start).toHaveBeenCalledOnce()
    } finally { player.cancel() }
  })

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

  it('falls back when a browser decode hangs and clears pending decode deadlines on cancellation', async () => {
    vi.useFakeTimers()
    const { player, request, decodeAudioData, synthesize, finishSynthesis, sources } =
      fixture(async () => ({ bytes: new ArrayBuffer(16) }))
    try {
      decodeAudioData.mockReturnValueOnce(new Promise(() => {}))
      player.speak(request('one'))
      await vi.advanceTimersByTimeAsync(4000)
      expect(synthesize).toHaveBeenCalledExactlyOnceWith('one', 'en', 1)
      await finishSynthesis()
      expect(sources[0]?.start).toHaveBeenCalledOnce()
      decodeAudioData.mockReturnValueOnce(new Promise(() => {}))
      player.speak(request('two'))
      await settle()
      player.cancel()
      expect(vi.getTimerCount()).toBe(0)
      await vi.advanceTimersByTimeAsync(5000)
      expect(synthesize).toHaveBeenCalledOnce()
    } finally {
      player.cancel()
      vi.useRealTimers()
    }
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
