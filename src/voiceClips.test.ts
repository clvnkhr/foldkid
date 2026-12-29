import { gzipSync } from 'node:zlib'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createVoiceClips } from './voiceClips'

const filename = '1234567890abcdef.bin'
const manifest = () => ({
  pages: [filename],
  rate: 0.75,
  clips: [
    ['zh', '一衣医', 0, 0, 2, 'yī'],
    ['zh', '意亿', 0, 2, 2, 'yì'],
    ['zh', '的', 0, 4, 2, 'de'],
    ['en', 'one', 0, 6, 2],
    ['zh', '十一', 0, 8, 2],
  ],
})
const pack = (samples: number[]) => new Response(new Uint8Array(gzipSync(new Uint8Array(samples))))
const audio = () => pack([1, 1, 4, 4, 5, 5, 9, 9, 11, 11])
const setup = () => {
  const fetch = vi.fn(async (url: string) => url.endsWith('clips.json') ? Response.json(manifest()) : audio())
  vi.stubGlobal('fetch', fetch)
  return { fetch, clips: createVoiceClips('/test/') }
}
afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('local speech clips', () => {
  it('requires an exact recording even when both words exist separately', async () => {
    const index = {
      ...manifest(),
      clips: [
        ['en', 'green', 0, 0, 2],
        ['en', 'cuboid', 0, 2, 2],
        ['en', 'triangular prism', 0, 4, 2],
        ['en', 'green cuboid', 0, 6, 2],
        ['en', 'one', 0, 8, 2],
      ],
    }
    const { fetch, clips } = setup()
    fetch.mockResolvedValueOnce(Response.json(index))
    expect(await clips.get('green triangular prism', 'en', 1.125)).toBeUndefined()
    expect(fetch).toHaveBeenCalledTimes(1)
    const direct = await clips.get('green cuboid', 'en', 1.125)
    expect(direct?.speed).toBe(1.5)
    expect(new Uint8Array(direct!.bytes)).toEqual(new Uint8Array([9, 9]))
    expect(await clips.get('green one', 'en', 1)).toBeUndefined()
    expect(await clips.get('one cuboid', 'en', 1)).toBeUndefined()
    expect(await clips.get('red cuboid', 'en', 1)).toBeUndefined()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('keeps tones separate and gives WebKit its own decodable copy, even for homophones', async () => {
    const { fetch, clips } = setup()
    const [one, same, fourth, de] = await Promise.all([...'一衣意的'].map(text => clips.get(text, 'zh', 1)))
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(['/test/clips.json', '/test/' + filename])
    expect(one?.reading).toBe('yī')
    expect(new Uint8Array(one!.bytes)).toEqual(new Uint8Array([1, 1]))
    expect(same?.bytes).not.toBe(one?.bytes)
    expect(same?.bytes).toEqual(one?.bytes)
    expect(fourth?.reading).toBe('yì')
    expect(new Uint8Array(fourth!.bytes)).toEqual(new Uint8Array([4, 4]))
    expect(de?.reading).toBe('de')
    expect(new Uint8Array(de!.bytes)).toEqual(new Uint8Array([5, 5]))
    structuredClone(one!.bytes, { transfer: [one!.bytes] })
    expect((await clips.get('医', 'zh', 1))?.bytes.byteLength).toBe(2)
  })
  it('keeps phrases whole and makes clips available at custom tempos even without a model', async () => {
    const { clips } = setup()
    expect((await clips.get('one', 'en', 0.75))?.bytes.byteLength).toBe(2)
    expect((await clips.get('十一', 'zh', 0.75))?.bytes.byteLength).toBe(2)
    expect(await clips.get('一', 'en', 0.75)).toBeUndefined()
    expect((await clips.get('one', 'en', 1.2))?.speed).toBeCloseTo(1.6)
    expect((await clips.get('一', 'zh', 0.6))?.speed).toBeCloseTo(0.8)
    expect(await clips.get('十', 'zh', 0.75)).toBeUndefined()
    expect(await clips.get('衣服', 'zh', 0.75)).toBeUndefined()
  })
  it('shares spoken numbers across games without misreading digit strings and decimals', async () => {
    const { clips } = setup()
    expect((await clips.get('1', 'en', 1))?.bytes).toEqual((await clips.get('one', 'en', 1))!.bytes)
    expect((await clips.get('1', 'zh', 1))?.reading).toBe('yī')
    expect((await clips.get('11', 'zh', 1))?.bytes).toEqual((await clips.get('十一', 'zh', 1))!.bytes)
    for (const text of ['01', '-0', '1.0', '1 + 2', '10%']) expect(await clips.get(text, 'en', 1)).toBeUndefined()
  })
  it('refreshes a retired pack once for concurrent taps and uses the new offsets and speed', async () => {
    const { fetch } = setup()
    const current = 'fedcba0987654321.bin'
    const index = 'clips.json?v=0123456789abcdef'
    const clips = createVoiceClips('/test/', index)
    fetch.mockResolvedValueOnce(Response.json(manifest()))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
      .mockResolvedValueOnce(Response.json({
        pages: [current], rate: 1,
        clips: [['en', 'one', 0, 2, 2], ['zh', '一衣医', 0, 4, 2, 'yī']],
      }))
      .mockResolvedValueOnce(pack([0, 0, 12, 13, 14, 15]))
    const [one, yi] = await Promise.all([clips.get('1', 'en', 1), clips.get('一', 'zh', 1)])
    expect(new Uint8Array(one!.bytes)).toEqual(new Uint8Array([12, 13]))
    expect(one?.speed).toBe(1)
    expect(new Uint8Array(yi!.bytes)).toEqual(new Uint8Array([14, 15]))
    expect(yi?.reading).toBe('yī')
    expect((await clips.get('医', 'zh', 1))?.bytes).toEqual(yi?.bytes)
    expect(fetch.mock.calls.map(([url]) => url)).toEqual([index, filename, 'clips.json?latest', current].map(name => '/test/' + name))
    expect(fetch).toHaveBeenCalledWith('/test/clips.json?latest', expect.objectContaining({ cache: 'reload' }))
  })
  it('limits a missing recording to one index refresh and leaves unrelated HTTP failures alone', async () => {
    const { fetch, clips } = setup()
    await clips.prepare()
    fetch.mockResolvedValueOnce(new Response(null, { status: 503 }))
    await expect(clips.get('one', 'en', 1)).rejects.toThrow('HTTP 503')
    expect(fetch).toHaveBeenCalledTimes(2)
    fetch.mockResolvedValueOnce(new Response(null, { status: 410 }))
      .mockResolvedValueOnce(Response.json({ ...manifest(), pages: ['abcdef0123456789.bin'] }))
      .mockResolvedValueOnce(new Response(null, { status: 404 }))
    await expect(clips.get('one', 'en', 1)).rejects.toThrow('HTTP 404')
    expect(fetch).toHaveBeenCalledTimes(5)
  })
  it('does not start a new download after release during a missing-pack lookup', async () => {
    const { fetch, clips } = setup()
    await clips.prepare()
    let finish!: (response: Response) => void
    fetch.mockImplementationOnce(() => new Promise(resolve => { finish = resolve }))
    const stale = clips.get('one', 'en', 1)
    await Promise.resolve()
    clips.release()
    await clips.prepare()
    finish(new Response(null, { status: 404 }))
    await expect(stale).rejects.toThrow('HTTP 404')
    expect(fetch).toHaveBeenCalledTimes(3)
    const another = clips.get('one', 'en', 1)
    clips.release()
    await expect(another).resolves.toBeUndefined()
    expect(fetch).toHaveBeenCalledTimes(3)
  })
  it('can retry a broken index and a truncated pack without reusing failed requests', async () => {
    const { fetch, clips } = setup()
    fetch.mockResolvedValueOnce(Response.json({ ...manifest(), pages: ['../bad.bin'] }))
    await expect(clips.prepare()).rejects.toThrow('Invalid voice clip index')
    await clips.prepare()
    fetch.mockResolvedValueOnce(new Response(new Uint8Array([1])))
    await expect(clips.get('一', 'zh', 1)).rejects.toThrow('Invalid voice pack size')
    fetch.mockResolvedValueOnce(pack(new Array<number>(65537).fill(1)))
    await expect(clips.get('一', 'zh', 1)).rejects.toThrow('Invalid voice pack size')
    fetch.mockResolvedValueOnce(pack([1]))
    await expect(clips.get('一', 'zh', 1)).rejects.toThrow('Truncated')
    expect((await clips.get('一', 'zh', 1))?.reading).toBe('yī')
    expect(fetch).toHaveBeenCalledTimes(6)
  })
  it('aborts stalled downloads on timeout or unmount and permits a fresh load', async () => {
    vi.useFakeTimers()
    const stalled = (_url: string, options?: RequestInit) => new Promise<Response>((_resolve, reject) => {
      options?.signal?.addEventListener('abort', () => reject(new Error('aborted')))
    })
    const { fetch, clips } = setup()
    fetch.mockImplementationOnce(stalled)
    const timedOut = expect(clips.prepare()).rejects.toThrow('aborted')
    await vi.advanceTimersByTimeAsync(8000)
    await timedOut
    await clips.prepare()
    fetch.mockImplementationOnce(stalled)
    const stopped = expect(clips.get('一', 'zh', 1)).rejects.toThrow('aborted')
    await Promise.resolve()
    clips.release()
    await stopped
    expect(vi.getTimerCount()).toBe(0)
    expect((await clips.get('一', 'zh', 1))?.reading).toBe('yī')
  })
})
