import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { soundOut } from './phonicsAudio'
import * as Snacks from './soundSnacks'
import { matches } from './soundSnacksDomain'

vi.mock('./phonicsAudio', () => ({ soundOut: vi.fn(), stopPhonicsAudio: vi.fn() }))
const update = (model: Snacks.Model, msg: Snacks.Message) => Snacks.update(model, msg, 'en', false, {})
const mute = (model: Snacks.Model, msg: Snacks.Message) => Snacks.update(model, msg, 'en', true, {})
const feed = (revision: number, puppet: number, snack: number, tongue = false) =>
  Snacks.Fed({ revision, puppet, snack, tongue })
const pick = (revision: number, puppet: boolean, index: number) => Snacks.Picked({ revision, puppet, index })
const done = (token: number) => Snacks.Heard({ token })
const serve = (revision: number, sample = .935) => Snacks.Served({ revision, sample })
const echo = { name: 'SoundSnacksEcho' }
const pair = { name: 'SoundSnacksPair' }
const tray = { name: 'SoundSnacksNewTray' }
const listen = (revision: number) => Snacks.Listen({ revision })
const rhymes = (revision: number) => Snacks.Changed({ mode: 'rhyme', revision })

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  document.body.replaceChildren()
})

describe('Sound Snacks', () => {
  it('takes taps in either order, gives a second chance for a miss, and guards a full puppet', () => {
    Story.story(update, Story.with(Snacks.init),
      Story.message(pick(0, false, 0)),
      Story.Command.expectExact(echo),
      Story.Command.resolveAll([echo, done(1)]),
      Story.message(pick(1, true, 0)),
      Story.Command.resolveAll([echo, done(2)]),
      Story.model(m => expect(m).toMatchObject({ last: { puppet: 0, snack: 0, ok: false }, eaten: [], mistakes: 1, choice: null })),
      Story.message(pick(2, false, 0)),
      Story.Command.resolveAll([echo, done(3)]),
      Story.message(pick(3, true, 1)),
      Story.Command.resolveAll([echo, done(3)]),
      Story.message(feed(3, 1, 3)),
      Story.message(feed(4, 1, 0)),
      Story.message(pick(4, false, 0)),
      Story.model(m => expect(m).toMatchObject({ eaten: [0], last: { ok: true }, audio: 4 })),
      Story.message(done(4)),
      Story.model(m => expect(m.last).toBeNull()),
      Story.Command.resolveAll([pair, done(5)]),
      Story.message(feed(4, 1, 3, true)),
      Story.Command.resolveAll([echo, done(6)]),
      Story.Command.resolveAll([pair, done(7)]),
      Story.message(feed(5, 1, 2)),
      Story.message(pick(5, true, 1)),
      Story.model(m => expect(m.eaten).toEqual([0, 3])),
      Story.Command.expectNone(),
    )
  })

  it('locks a finished tray until the matching result and then moves up to three puppets', () => {
    Story.story(update, Story.with(Snacks.init),
      Story.message(feed(0, 0, 1)),
      Story.Command.resolveAll([echo, done(1)]),
      Story.Command.resolveAll([pair, done(2)]),
      Story.message(feed(1, 1, 3)),
      Story.Command.resolveAll([echo, done(3)]),
      Story.Command.resolveAll([pair, done(4)]),
      Story.message(feed(2, 0, 2)),
      Story.Command.resolveAll([echo, done(5)]),
      Story.Command.resolveAll([pair, done(6)]),
      Story.message(feed(3, 1, 0)),
      Story.Command.resolveAll([echo, done(6)]),
      Story.message(serve(4)),
      Story.message(done(7)),
      Story.Command.expectExact(tray),
      Story.Command.resolveAll([tray, serve(3)]),
      Story.message(done(7)),
      Story.message(Snacks.Shuffle({ revision: 4 })),
      Story.message(rhymes(4)),
      Story.message(listen(4)),
      Story.message(serve(4, 1)),
      Story.message(serve(4, NaN)),
      Story.model(m => expect(m).toMatchObject({ round: 0, revision: 4, eaten: [1, 3, 2, 0] })),
      Story.message(serve(4)),
      Story.message(serve(4)),
      Story.model(m => {
        expect(m).toMatchObject({ round: 1, streak: 2, eaten: [], choice: null, mistakes: 0, listen: false })
        expect(m.meal.puppets).toHaveLength(3)
        expect(m.meal.snacks).toHaveLength(6)
      }),
      Story.Command.expectNone(),
    )
  })

  it('lets a child recover with fewer choices and change sounds without stale bites or auto-advances', () => {
    Story.story(mute, Story.with(Snacks.init),
      Story.message(listen(0)),
      Story.message(serve(0)),
      Story.message(feed(0, -1, 1)),
      Story.message(feed(0, 2, 1)),
      Story.message(feed(0, 1, 4)),
      Story.message({ ...feed(0, 1, 0), snack: .25 }),
      Story.message(pick(0, true, 2)),
      Story.message(pick(0, false, -1)),
      Story.message(feed(0, 0, 0)),
      Story.message(feed(1, 0, 3)),
      Story.message(feed(2, 1, 0)),
      Story.message(feed(3, 1, 3)),
      Story.message(feed(4, 0, 1)),
      Story.message(feed(5, 0, 2)),
      Story.Command.expectExact(tray),
      Story.Command.resolveAll([tray, serve(6)]),
      Story.model(m => {
        expect(m.streak).toBe(0)
        expect(m.meal.snacks).toHaveLength(2)
      }),
      Story.message(pick(7, true, 0)),
      Story.message(pick(8, true, 1)),
      Story.model(m => expect(m.choice).toEqual({ puppet: true, index: 1 })),
      Story.message(pick(9, true, 1)),
      Story.model(m => expect(m.choice).toBeNull()),
      Story.message(rhymes(10)),
      Story.message(feed(10, 0, 0)),
      Story.message(serve(6)),
      Story.message(Snacks.Shuffle({ revision: 11 })),
      Story.model(m => expect(m).toMatchObject({ round: 3, meal: { mode: 'rhyme' }, choice: null, eaten: [], listen: false })),
      Story.Command.expectNone(),
    )
  })

  it('plays entirely through accessible native controls, with visible second chances and a busy state', () => {
    const button = (name: string) => Scene.role('button', { name })
    Scene.scene({ update, view: (m: Snacks.Model) => Snacks.view(m, 'en', false) },
      Scene.with(Snacks.init),
      Scene.Mount.resolve({ name: 'soundSnacksDrag' }, done(0)),
      Scene.expect(button('First sound')).toHaveAttr('aria-pressed', 'true'),
      Scene.click(button('Listen without letters')),
      Scene.expectAll(Scene.all.selector('.snack-word[data-listen]')).toHaveCount(6),
      Scene.click(button('Snack: milk')),
      Scene.Command.resolveAll([echo, done(2)]),
      Scene.expect(button('Snack: milk')).toHaveAttr('aria-pressed', 'true'),
      Scene.click(button('Feed the sun puppet')),
      Scene.Command.resolveAll([echo, done(3)]),
      Scene.expect(button('Feed the moon puppet')).toHaveAttr('data-help', ''),
      Scene.expect(Scene.role('status')).toHaveText('sun and milk sound different'),
      Scene.click(button('Feed the moon puppet')),
      Scene.expect(Scene.role('status')).toHaveText('moon and milk match!'),
      Scene.Command.resolveAll([echo, done(4)]),
      Scene.Command.resolveAll([pair, done(5)]),
      Scene.expect(Scene.selector('[data-cookie="0"]')).toBeDisabled(),
      Scene.click(button('Rhymes')),
      Scene.expect(button('Rhymes')).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(button('Listen without letters')).toHaveAttr('aria-pressed', 'true'),
      Scene.Command.expectNone(),
    )
    Scene.scene({ update: mute, view: (m: Snacks.Model) => Snacks.view(m, 'en', true) },
      Scene.with({ ...Snacks.init, eaten: [1, 2, 0], listen: true }),
      Scene.Mount.resolve({ name: 'soundSnacksDrag' }, done(0)),
      Scene.expect(button('Listen without letters')).toBeDisabled(),
      Scene.expect(button('Listen without letters')).toHaveAttr('aria-pressed', 'false'),
      Scene.expect(button('Feed the sun puppet')).toBeDisabled(),
      Scene.click(button('Snack: mouse')),
      Scene.click(button('Feed the moon puppet')),
      Scene.expect(Scene.role('main')).toHaveAttr('aria-busy', 'true'),
      Scene.expect(Scene.role('status')).toHaveText('Everyone is full!'),
      Scene.expect(button('New sounds')).toBeDisabled(),
      Scene.Command.resolveAll([tray, serve(2)]),
      Scene.expect(Scene.role('main')).toHaveAttr('aria-busy', 'false'),
      Scene.Command.expectNone(),
    )
  })

  it('requests phonemes followed by one whole English word and drops out-of-date results', async () => {
    const root = document.createElement('main')
    root.className = 'sound-snacks'
    document.body.append(root)
    const opts = { pitch: 1.1, rate: .8 }
    const [snack, [cue]] = Snacks.update(Snacks.init, pick(0, false, 1), 'ja', false, opts)
    root.dataset.phonicsAudio = String(snack.audio)
    expect(await Effect.runPromise(cue!.effect)).toEqual(done(1))
    expect(soundOut).toHaveBeenCalledExactlyOnceWith(root, 1, { text: 'sock', sounds: ['s'], recording: 'sound-snacks/sock' }, 'blend', false, opts)
    const [newRound] = update(snack, rhymes(1))
    root.dataset.phonicsAudio = String(newRound.audio)
    await Effect.runPromise(cue!.effect)
    expect(soundOut).toHaveBeenCalledOnce()
    const puppet = newRound.meal.puppets.findIndex((_, i) => matches(newRound.meal, 0, i))
    const [matched, [echoCue]] = update(newRound, feed(2, puppet, 0))
    root.dataset.phonicsAudio = String(matched.audio)
    vi.mocked(soundOut).mockRejectedValueOnce(new Error('No devices'))
    expect(await Effect.runPromise(echoCue!.effect)).toEqual(done(3))
    expect(Snacks.interrupt(matched)).toMatchObject({ choice: null, eaten: [0], last: null })
    root.remove()
    await Effect.runPromise(echoCue!.effect)
    expect(soundOut).toHaveBeenCalledTimes(2)
  })

  it('keeps the next move playable during the reply and drops a stale answer before it speaks', async () => {
    const root = document.createElement('main')
    root.className = 'sound-snacks'
    document.body.append(root)
    const [first, [milk]] = update(Snacks.init, feed(0, 1, 0))
    root.dataset.phonicsAudio = String(first.audio)
    const [reply, [moon]] = update(first, await Effect.runPromise(milk!.effect))
    expect(reply).toMatchObject({ revision: 1, audio: 2, last: null, eaten: [0] })
    expect(moon!.name).toEqual(pair.name)
    const [second] = update(reply, feed(1, 0, 1))
    root.dataset.phonicsAudio = String(second.audio)
    expect(update(second, await Effect.runPromise(moon!.effect))).toEqual([second, []])
    expect(soundOut).toHaveBeenCalledOnce()
    expect(second.eaten).toEqual([0, 1])
  })

  it('keeps the final word alive after reduced motion finishes, with a bound for stuck playback', async () => {
    vi.useFakeTimers()
    const root = document.createElement('main')
    root.className = 'sound-snacks'
    root.dataset.phonicsAudio = '2'
    document.body.append(root)
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 320, 600))
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    vi.spyOn(query, 'matches', 'get').mockReturnValue(true)
    vi.spyOn(window, 'matchMedia').mockReturnValue(query)
    const [bite] = update({ ...Snacks.init, eaten: [1, 2, 0] }, feed(0, 1, 3))
    const [finished, [advance]] = update(bite, done(1))
    const start = () => Effect.runPromise(advance!.effect)
    let end!: () => void
    vi.mocked(soundOut).mockImplementationOnce(() => new Promise<void>(resolve => { end = resolve }))
    const received = vi.fn()
    const first = start().then(received)
    await vi.advanceTimersByTimeAsync(1100)
    expect(soundOut).toHaveBeenCalledExactlyOnceWith(root, 2, { text: 'moon', sounds: [], recording: 'sound-snacks/moon' }, 'word', false, {})
    expect(received).not.toHaveBeenCalled()
    end()
    await vi.advanceTimersByTimeAsync(5)
    await first
    expect(received).toHaveBeenCalledWith(expect.objectContaining({ _tag: 'SoundSnacksServed', revision: finished.revision }))

    vi.mocked(soundOut).mockImplementationOnce(() => new Promise<void>(() => {}))
    const second = start()
    await vi.advanceTimersByTimeAsync(6500)
    expect(await second).toMatchObject({ _tag: 'SoundSnacksServed', revision: finished.revision })
  })

  it('completes a muted tray when DOM and sound are unavailable and ignores late results after exit', async () => {
    const [finished, [advance]] = mute({ ...Snacks.init, eaten: [1, 0, 2] }, feed(0, 1, 3, true))
    const result = await Effect.runPromise(advance!.effect)
    expect(result).toMatchObject({ _tag: 'SoundSnacksServed', revision: 1 })
    const resumed = Snacks.interrupt(finished)
    expect(resumed.round).toBe(1)
    expect(update(resumed, result)[0]).toBe(resumed)
    expect(soundOut).not.toHaveBeenCalled()
  })
})
