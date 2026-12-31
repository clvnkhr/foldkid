import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import * as audio from '../audio'
import * as voiceSamples from '../voiceSamples'
import { speakNow } from '../speech'
import { soundOut, stopPhonicsAudio } from './phonicsAudio'
import { wordFor } from './soundSwapDomain'

const options = { lang: 'zh-CN', rate: .85, pitch: 1.3 }
const root = document.createElement('div')
const lit = () => Array.from(root.querySelectorAll<HTMLElement>('[data-sounding]'), cell => cell.dataset.swapCell)
const tick = (ms: number) => vi.advanceTimersByTimeAsync(ms)

// Only replace browser APIs. Scheduling, interruption and the wait between
// releasing a sound reservation and speaking run through the real shared graph.
const speak = vi.fn((utterance: { onend?: () => void }) => utterance.onend?.())
const fetchClip = vi.fn(async (url: string, _options: RequestInit) => ({
  ok: true,
  arrayBuffer: async () => new TextEncoder().encode(url.split('/').at(-1)).buffer,
}))
const makeSource = () => ({
  buffer: null, playbackRate: { value: 1 },
  start: vi.fn(), stop: vi.fn(), connect: vi.fn(), disconnect: vi.fn(),
})
const sources: ReturnType<typeof makeSource>[] = []
class TestContext {
  state = 'running'
  currentTime = 4
  destination = {}
  async close() {}
  async decodeAudioData(data: ArrayBuffer) {
    const file = new TextDecoder().decode(data)
    return { file, duration: file === 'i.mp3' ? .31 : .12 }
  }
  createBufferSource() {
    const node = makeSource()
    sources.push(node)
    return node
  }
}

beforeEach(() => {
  vi.useFakeTimers()
  vi.stubGlobal('fetch', fetchClip)
  vi.stubGlobal('AudioContext', TestContext)
  vi.stubGlobal('speechSynthesis', { speak, cancel: vi.fn(), getVoices: () => [] })
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
  root.dataset.phonicsAudio = '1'
  root.dataset.audioFeedbackScope = 'swap'
  root.innerHTML = [0, 1, 2].map(i => `<button data-swap-cell="${i}"></button>`).join('')
  document.body.append(root)
})

afterEach(() => {
  stopPhonicsAudio(root)
  root.remove()
  audio.resetContext()
  sources.length = 0
  vi.useRealTimers()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  vi.clearAllMocks()
})

describe('Sound Swap playback', () => {
  it('reserves one blend, lights each reel on its audio offset, then reads the complete English word', async () => {
    const reserve = vi.spyOn(audio, 'beginGameSound')
    speakNow('previous')
    speak.mockClear()
    const done = soundOut(root, 1, wordFor('ship'), 'blend', false, options)
    await tick(1)
    expect(fetchClip.mock.calls.map(([url]) => url)).toEqual(
      ['sh', 'i', 'p'].map(key => `${import.meta.env.BASE_URL}audio/sound-swap/${key}.mp3`),
    )
    expect(reserve).toHaveBeenCalledTimes(1)
    expect(reserve.mock.calls[0]![0]).toBeCloseTo(1.055)
    expect(sources.map(s => s.buffer)).toMatchObject([{ file: 'sh.mp3' }, { file: 'i.mp3' }, { file: 'p.mp3' }])
    // 30 ms to release the previous speech, then a 260 ms minimum per
    // sound, 310 ms for the longer vowel, and 75 ms between sounds.
    for (const [i, time] of [4.03, 4.365, 4.75].entries()) {
      expect(sources[i]!.start).toHaveBeenCalledWith(expect.closeTo(time))
      expect(sources[i]!.connect).toHaveBeenCalledWith(audio.getContext()!.destination)
    }
    expect(lit()).toEqual([])
    await tick(30)
    expect(lit()).toEqual(['0'])
    await tick(335)
    expect(lit()).toEqual(['1'])
    await tick(385)
    expect(lit()).toEqual(['2'])
    expect(speak).not.toHaveBeenCalled()
    await tick(335)
    expect(lit()).toEqual(['0', '1', '2'])
    for (const source of sources) {
      expect(source.stop).toHaveBeenCalledOnce()
      expect(source.disconnect).toHaveBeenCalledOnce()
    }
    expect(speak).not.toHaveBeenCalled()
    await tick(25)
    expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ ...options, lang: 'en-US', text: 'ship' }))
    await tick(480)
    await done
    expect(lit()).toEqual([])
    expect(vi.getTimerCount()).toBe(0)
  })

  it('plays just the chosen sound at the preferred rate and reuses its decoded clip', async () => {
    for (const token of [1, 2]) {
      root.dataset.phonicsAudio = String(token)
      const done = soundOut(root, token, wordFor('badge'), 2, false, { rate: 1.02 })
      await tick(1)
      expect(lit()).toEqual(['2'])
      expect(sources.at(-1)).toMatchObject({ buffer: { file: 'j.mp3' }, playbackRate: { value: 1.2 } })
      await tick(300)
      await done
      expect(lit()).toEqual([])
    }
    expect(fetchClip).toHaveBeenCalledOnce()
    expect(speak).not.toHaveBeenCalled()
  })

  it.each(['aw', 'voiced-th'])('plays the extra Garden sound %s as a clip with no spoken letter name', async phone => {
    const done = soundOut(root, 1, { sounds: [phone], text: '' }, 0, false, options)
    await tick(600)
    await done
    expect(fetchClip.mock.calls[0]![0]).toBe(`${import.meta.env.BASE_URL}audio/phoneme-garden/${phone}.mp3`)
    expect(sources[0]!.start).toHaveBeenCalledOnce()
    expect(speak).not.toHaveBeenCalled()
  })

  it('keeps visual blending in mute without touching shared audio or narration', async () => {
    const cancel = vi.spyOn(audio, 'cancelGameSpeech')
    const context = vi.spyOn(audio, 'getContext')
    const done = soundOut(root, 1, wordFor('cot'), 'blend', true, options)
    await tick(430)
    expect(lit()).toEqual(['1'])
    await tick(850)
    expect(lit()).toEqual(['0', '1', '2'])
    await tick(500)
    await done
    expect(lit()).toEqual([])
    expect(cancel).not.toHaveBeenCalled()
    expect(context).not.toHaveBeenCalled()
    expect(fetchClip).not.toHaveBeenCalled()
    expect(speak).not.toHaveBeenCalled()
  })

  it('stops scheduled sources on replacement and ignores late commands from the old word', async () => {
    const old = soundOut(root, 1, wordFor('cot'), 'blend', false, options)
    await tick(100)
    expect(sources).toHaveLength(3)
    root.dataset.phonicsAudio = '2'
    await soundOut(root, 2, wordFor('dot'), 'word', false, options)
    await old
    await soundOut(root, 1, wordFor('cot'), 'word', false, options)
    await tick(2000)
    for (const source of sources) expect(source.disconnect).toHaveBeenCalledOnce()
    expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: 'dot' }))
    expect(lit()).toEqual([])
  })

  it('stops the current highlights and all queued sounds immediately when leaving the reels', async () => {
    const done = soundOut(root, 1, wordFor('cot'), 'blend', false, options)
    await tick(100)
    expect(lit()).toEqual(['0'])
    stopPhonicsAudio(root)
    expect(lit()).toEqual([])
    expect(sources).toHaveLength(3)
    for (const source of sources) expect(source.stop).toHaveBeenCalledOnce()
    await done
    expect(speak).not.toHaveBeenCalled()
  })

  it('aborts an unfinished download on unmount even if fetch never settles', async () => {
    fetchClip.mockImplementationOnce(() => new Promise(() => {}))
    const done = soundOut(root, 1, wordFor('zip'), 0, false, options)
    root.remove()
    stopPhonicsAudio(root)
    await done
    expect(fetchClip.mock.calls[0]![1].signal?.aborted).toBe(true)
    expect(vi.getTimerCount()).toBe(0)
    expect(sources).toHaveLength(0)
    expect(speak).not.toHaveBeenCalled()
  })

  it('drops the final word if the shared feedback scope changes mid-blend', async () => {
    const done = soundOut(root, 1, wordFor('cot'), 'blend', false, options)
    await tick(100)
    root.dataset.audioFeedbackScope = 'other'
    await tick(2000)
    await done
    expect(lit()).toEqual([])
    expect(speak).not.toHaveBeenCalled()
  })

  it.each([
    ['missing API', 'cot'], ['offline', 'bed'], ['decode error', 'hat'], ['timeout', 'van'],
  ])('shows the blend and reads the word on %s', async (failure, text) => {
    if (failure === 'missing API') vi.stubGlobal('AudioContext', undefined)
    if (failure === 'offline') fetchClip.mockRejectedValueOnce(new Error('offline'))
    if (failure === 'decode error') vi.spyOn(TestContext.prototype, 'decodeAudioData').mockRejectedValueOnce(new Error('bad MP3'))
    if (failure === 'timeout') fetchClip.mockImplementationOnce(() => new Promise(() => {}))
    const done = soundOut(root, 1, wordFor(text), 'blend', false, options)
    if (failure === 'timeout') {
      await tick(1800)
      expect(fetchClip.mock.calls[0]![1].signal?.aborted).toBe(true)
    }
    await tick(430)
    expect(lit()).toEqual(['1'])
    await tick(1500)
    await done
    expect(sources).toHaveLength(0)
    expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text }))
    expect(lit()).toEqual([])
  })
})

describe('Sound Snacks picture names', () => {
  it('places an English recording directly after its sounds on one clock with no second voice', async () => {
    const word = { text: 'plane', sounds: ['ai', 'n'], recording: 'sound-snacks/plane' }
    const reserve = vi.spyOn(audio, 'beginGameSound')
    const done = soundOut(root, 1, word, 'blend', false, {})
    await tick(1)
    expect(fetchClip.mock.calls.map(([url]) => url)).toContain(import.meta.env.BASE_URL + 'audio/sound-snacks/plane.mp3')
    expect(reserve).toHaveBeenCalledExactlyOnceWith(expect.closeTo(.79))
    expect(sources.map(s => s.buffer)).toMatchObject([{ file: 'ai.mp3' }, { file: 'n.mp3' }, { file: 'plane.mp3' }])
    expect(sources[2]!.start).toHaveBeenCalledWith(expect.closeTo(4.67))
    expect(lit()).toEqual(['0'])
    await tick(335)
    expect(lit()).toEqual(['1'])
    await tick(340)
    expect(lit()).toEqual(['0', '1', '2'])
    await tick(160)
    await done
    expect(speak).not.toHaveBeenCalled()
    expect(lit()).toEqual([])
    expect(vi.getTimerCount()).toBe(0)
  })

  it('echoes just the matched picture word, with no repeated phoneme or TTS', async () => {
    const done = soundOut(root, 1, { text: 'moon', sounds: ['m'], recording: 'sound-snacks/moon' }, 'word', false, {})
    await tick(150)
    await done
    expect(sources.map(s => s.buffer)).toMatchObject([{ file: 'moon.mp3' }])
    expect(sources[0]!.start).toHaveBeenCalledWith(4)
    expect(speak).not.toHaveBeenCalled()
    expect(vi.getTimerCount()).toBe(0)
  })

  it('applies rate and pitch separately and cuts off the whole queued blend on shuffle', async () => {
    const stretch = vi.spyOn(voiceSamples, 'stretchVoice').mockImplementation((_, clip) => clip)
    const done = soundOut(root, 1, { text: 'car', sounds: ['ar'], recording: 'sound-snacks/car' }, 'blend', false, options)
    await tick(20)
    expect(stretch).toHaveBeenCalledExactlyOnceWith(audio.getContext(), expect.objectContaining({ file: 'car.mp3' }), expect.closeTo(1.1 / 1.3))
    expect(sources[1]!.playbackRate.value).toBeCloseTo(1.3 / 1.1)
    root.dataset.phonicsAudio = '2'
    await tick(1)
    await done
    for (const source of sources) {
      expect(source.stop).toHaveBeenCalledOnce()
      expect(source.disconnect).toHaveBeenCalledOnce()
    }
    expect(lit()).toEqual([])
    expect(speak).not.toHaveBeenCalled()
  })

  it('still reads the picture if just the isolated phoneme is missing', async () => {
    fetchClip.mockRejectedValueOnce(new Error('missing nasal'))
    const done = soundOut(root, 1, { text: 'ring', sounds: ['ng'], recording: 'sound-snacks/ring' }, 'blend', false, {})
    await tick(650)
    await done
    expect(sources.map(s => s.buffer)).toMatchObject([{ file: 'ring.mp3' }])
    expect(speak).not.toHaveBeenCalled()
  })

  it('uses shared English speech once if only the picture recording is unavailable', async () => {
    const decode = TestContext.prototype.decodeAudioData
    vi.spyOn(TestContext.prototype, 'decodeAudioData').mockImplementation(async function (this: TestContext, data) {
      if (new TextDecoder().decode(data) === 'mug.mp3') throw new Error('bad word recording')
      return decode.call(this, data)
    })
    const done = soundOut(root, 1, { text: 'mug', sounds: ['m'], recording: 'sound-snacks/mug' }, 'blend', false, options)
    await tick(1200)
    await done
    expect(sources.map(s => s.buffer)).toMatchObject([{ file: 'm.mp3' }])
    expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ ...options, lang: 'en-US', text: 'mug' }))
  })
})
