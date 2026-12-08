import { Effect } from 'effect'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { resetContext, warmAudio } from './audio'
import * as CharacterLab from './games/characterLab'
import * as Counter from './games/counter'
import { speakNow, stopSpeech } from './speech'

vi.mock('./generatedSpeechClips.json', () => ({
  default: {
    en: { files: ['en-0-01234567.mp3'], clips: { one: [0, 100, 440], two: [0, 700, 500] } },
    zh: { files: ['zh-0-89abcdef.mp3'], clips: { 水: [0, 150, 490] } },
  },
}))

const started: ReturnType<typeof audioSource>[] = []
const audioSource = () => ({
  buffer: null,
  playbackRate: { value: 1 },
  detune: { value: 0 },
  onended: null,
  connect: vi.fn(),
  disconnect: vi.fn(),
  start: vi.fn(),
  stop: vi.fn(),
})

const decode = vi.fn(async () => ({}))
const destination = {}
class MockContext {
  state: AudioContextState = 'running'
  readonly destination = destination
  readonly decodeAudioData = decode
  createBufferSource() {
    const source = audioSource()
    started.push(source)
    return source
  }
  async close() { this.state = 'closed' }
}

const browserSpeak = vi.fn()
const browserResume = vi.fn()
const makeResponse = () => new Response(new Uint8Array([1, 2, 3]))
const request = vi.fn(async (_url: string) => makeResponse())
let app: HTMLDivElement

beforeEach(() => {
  vi.clearAllMocks()
  started.length = 0
  vi.stubGlobal('navigator', { userAgent: 'Mobile Safari iPhone', platform: 'iPhone', maxTouchPoints: 5 })
  vi.stubGlobal('AudioContext', MockContext)
  vi.stubGlobal('fetch', request)
  vi.stubGlobal('speechSynthesis', {
    speaking: true, pending: false, getVoices: () => [], speak: browserSpeak, resume: browserResume, cancel: vi.fn(),
  })
  vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
  app = document.createElement('div')
  app.setAttribute('data-speech-context', 'counter')
  document.body.append(app)
})

afterEach(() => {
  app.remove()
  resetContext()
  vi.unstubAllGlobals()
})

describe('bundled game speech', () => {
  it('says one on iPhone through the shared audio path even when system speech falsely reports success', async () => {
    warmAudio()
    const [model, commands] = Counter.update(Counter.init, Counter.PressedIncrement({ duration: 0 }))
    expect(model.count).toBe(1)
    const speech = commands.find(command => command.name === 'Speak')
    expect(await Effect.runPromise(speech!.effect)).toMatchObject({ _tag: 'CounterSoundPlayed' })
    await vi.waitFor(() => expect(started).toHaveLength(1))
    expect(started[0]?.start).toHaveBeenCalledExactlyOnceWith(0, 0.1, 0.44)
    expect(started[0]?.connect).toHaveBeenCalledWith(destination)
    expect(request).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('en-0-01234567.mp3'), expect.anything())
    expect(decode).toHaveBeenCalledOnce()
    expect(browserSpeak).not.toHaveBeenCalled()
    expect(browserResume).not.toHaveBeenCalled()
  })

  it('speaks a Character Lab piece on a desktop-identifying iPad with no speech API', async () => {
    vi.stubGlobal('navigator', { userAgent: 'Safari', platform: 'MacIntel', maxTouchPoints: 5 })
    vi.stubGlobal('speechSynthesis', undefined)
    const [, commands] = CharacterLab.update(CharacterLab.init(), CharacterLab.DroppedCharacter({ character: '水' }), 'en', false, {})
    await Effect.runPromise(commands.find(command => command.name === 'CharacterLabSpeakCharacter')!.effect)
    await vi.waitFor(() => expect(started).toHaveLength(1))
    expect(started[0]?.start).toHaveBeenCalledExactlyOnceWith(0, 0.15, 0.49)
    expect(request).toHaveBeenCalledExactlyOnceWith(expect.stringContaining('zh-0-89abcdef.mp3'), expect.anything())
  })

  it('coalesces rapid feedback during download and shares one decoded pack', async () => {
    let finish!: (response: Response) => void
    request.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    speakNow('one')
    await vi.waitFor(() => expect(request).toHaveBeenCalledTimes(1))
    speakNow('two')
    finish(makeResponse())
    await vi.waitFor(() => expect(started).toHaveLength(1))
    expect(started[0]?.start).toHaveBeenCalledExactlyOnceWith(0, 0.7, 0.5)
    expect(request).toHaveBeenCalledOnce()
    expect(decode).toHaveBeenCalledOnce()
  })

  it('stops a playing clip after the app changes to a muted or different page', async () => {
    speakNow('one')
    await vi.waitFor(() => expect(started).toHaveLength(1))
    app.setAttribute('data-speech-context', 'muted')
    await vi.waitFor(() => expect(started[0]?.stop).toHaveBeenCalledOnce())
    expect(started[0]?.disconnect).toHaveBeenCalled()
  })

  it('rejects a delayed narration after its owner stops it', async () => {
    const owner = Symbol()
    let finish!: (response: Response) => void
    request.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    speakNow('one', {}, owner)
    await vi.waitFor(() => expect(request).toHaveBeenCalledOnce())
    stopSpeech(owner)
    finish(makeResponse())
    await vi.waitFor(() => expect(decode).toHaveBeenCalledOnce())
    expect(started).toHaveLength(0)
    expect(browserSpeak).not.toHaveBeenCalled()
  })

  it('preserves system speech for phrases outside the recording catalogue', async () => {
    speakNow('uncatalogued text')
    await vi.waitFor(() => expect(browserSpeak).toHaveBeenCalledOnce())
    expect(browserSpeak).toHaveBeenCalledWith(expect.objectContaining({ text: 'uncatalogued text' }))
    expect(started).toHaveLength(0)
  })
})
