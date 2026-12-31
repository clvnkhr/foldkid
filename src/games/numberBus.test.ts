import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { speakNow } from '../speech'
import * as Bus from './numberBus'
import { aboard, capacity, nextMove, type Place } from './numberBusDomain'

vi.mock('../speech', () => ({ speakNow: vi.fn() }))
const update = (model: Bus.Model, msg: Bus.Message) => Bus.update(model, msg, 'en', false, {})
const silent = (model: Bus.Model, msg: Bus.Message) => Bus.update(model, msg, 'en', true, {})
const move = (revision: number, group: number, from: Place = -1, deck: Place = 0, dragged = true) =>
  Bus.Moved({ revision, group, from, deck, dragged })
const present = { name: 'NumberBusPresent' }
const nextStop = { name: 'NumberBusNextStop' }
const done = (revision: number) => Bus.Presented({ revision })
const arrive = (revision: number, sample = .34) => Bus.Arrived({ revision, sample })

afterEach(() => {
  vi.useRealTimers()
  vi.restoreAllMocks()
  vi.clearAllMocks()
  document.body.replaceChildren()
})

describe('Number Bus', () => {
  it('counts up, rejects a family without splitting it, allows undo, then departs exactly once', () => {
    Story.story(update, Story.with(Bus.init),
      Story.message(move(0, 1)),
      Story.Command.expectExact(present),
      Story.Command.resolveAll([present, done(1)]),
      Story.message(move(1, 2)),
      Story.model(m => expect(m).toMatchObject({ rejected: 2, shortDeck: 0, stop: { decks: [[1]] }, leaving: false })),
      Story.Command.resolveAll([present, done(2)]),
      Story.message(move(2, 2)),
      Story.model(m => expect(m.hint).toBe(true)),
      Story.Command.resolveAll([present, done(3)]),
      Story.message(move(3, 1, 0, -1)),
      Story.Command.resolveAll([present, done(4)]),
      Story.message(move(4, 2)),
      Story.Command.expectExact(present, nextStop),
      Story.Command.resolveAll([present, done(5)], [nextStop, arrive(4)]),
      Story.message(Bus.Reset({ revision: 5 })),
      Story.message(Bus.Chosen({ revision: 5, bus: 3 })),
      Story.message(move(5, 2, 0, -1)),
      Story.message(arrive(5, NaN)),
      Story.message(arrive(5, 1)),
      Story.model(m => expect(m).toMatchObject({ leaving: true, stop: { decks: [[2]] }, trip: 0 })),
      Story.message(arrive(5)),
      Story.message(arrive(5)),
      Story.model(m => expect(m).toMatchObject({ leaving: false, stop: { columns: 2, decks: [[]] }, progress: 1, trip: 1 })),
      Story.Command.expectNone(),
    )
  })

  it('keeps silent play interactive, rejects stale, malformed, duplicate and nonexistent moves', () => {
    Story.story(silent, Story.with(Bus.init),
      Story.message(move(0, 0, -1, 1)),
      Story.message(move(0, -1)),
      Story.message({ ...move(0, 0), group: .5 }),
      Story.message(move(0, 3)),
      Story.message(move(0, 0, 0, -1)),
      Story.message(move(0, 0, -1, -1)),
      Story.message(Bus.Counted({ revision: 0, n: 4 })),
      Story.message(Bus.Counted({ revision: 0, n: -1 })),
      Story.message({ _tag: 'NumberBusCounted', revision: 0, n: 1.5 }),
      Story.message(arrive(0)),
      Story.message(Bus.Reset({ revision: 0 })),
      Story.model(m => expect(m).toBe(Bus.init)),
      Story.message(move(0, 0)),
      Story.message(move(0, 1)),
      Story.message(move(1, 0)),
      Story.model(m => expect(m.stop.decks).toEqual([[0]])),
      Story.message(Bus.Reset({ revision: 1 })),
      Story.message(move(2, 2)),
      Story.Command.expectExact(nextStop),
      Story.Command.resolveAll([nextStop, arrive(3)]),
      Story.model(m => expect(m.trip).toBe(1)),
      Story.Command.expectNone(),
    )
  })

  it('advances through all three buses then keeps creating double-deck puzzles', () => {
    let game = Bus.init
    const goals: number[] = []
    const tiers: number[] = []
    for (let i = 0; i < 12; i++) {
      goals.push(capacity(game.stop))
      tiers.push(game.stop.bus)
      for (let turn = 0; !game.leaving && turn < 10; turn++) {
        const { group, deck } = nextMove(game.stop)!
        const from = game.stop.decks.findIndex(row => row.includes(group)) as Place
        const [next, commands] = silent(game, move(game.revision, group, from, deck))
        expect(commands.map(c => c.name)).toEqual(next.leaving ? [nextStop.name] : [])
        game = next
      }
      expect(aboard(game.stop)).toBe(capacity(game.stop))
      game = silent(game, arrive(game.revision, (i + .5) / 12))[0]
    }
    expect(tiers).toEqual([1, 1, 1, 2, 2, 2, 3, 3, 3, 3, 3, 3])
    expect(goals).toEqual([3, 2, 3, 4, 5, 6, 6, 8, 10, 6, 8, 10])
  })

  it('has accessible count controls, passenger names, status, reset and departure lock', () => {
    const button = (name: string) => Scene.role('button', { name })
    Scene.scene({ update, view: (m: Bus.Model) => Bus.view(m, 'en') },
      Scene.with(Bus.init),
      Scene.Mount.resolve({ name: 'numberBusDrag' }, done(0)),
      Scene.expect(button('Reset')).toBeDisabled(),
      Scene.expect(button('Minibus')).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(Scene.role('status')).toHaveAttr('aria-live', 'polite'),
      Scene.click(button('2')),
      Scene.Command.resolveAll([present, done(0)]),
      Scene.click(button('Show a move')),
      Scene.expect(button('Show a move')).toHaveAttr('aria-pressed', 'true'),
      Scene.click(button('Board the rabbit group of 1')),
      Scene.Command.resolveAll([present, done(2)]),
      Scene.expect(button('Let the rabbit group of 1 off')).toExist(),
      Scene.expect(Scene.role('status')).toHaveText('1 of 3 seats filled'),
      Scene.expectAll(Scene.all.selector('[data-filled]')).toHaveCount(1),
      Scene.click(button('Board the fox group of 2')),
      Scene.expect(Scene.role('main')).toHaveAttr('aria-busy', 'true'),
      Scene.expect(button('School bus')).toBeDisabled(),
      Scene.expect(button('Count the passengers')).toHaveText('1 + 2 = 3'),
      Scene.expect(Scene.role('status')).toHaveText('Full bus!'),
      Scene.Command.resolveAll([present, done(3)], [nextStop, arrive(3)]),
      Scene.expect(Scene.role('main')).toHaveAttr('aria-busy', 'false'),
      Scene.click(button('Double-decker')),
      Scene.expect(button('Double-decker')).toHaveAttr('aria-pressed', 'true'),
      Scene.expectAll(Scene.all.selector('.bus-row')).toHaveCount(2),
      Scene.Command.expectNone(),
    )
  })

  it('taps into the indicated deck even if the upper deck has space', () => {
    const stop = { bus: 3 as const, columns: 5, decks: [[0], [1]], groups: [1, 3, 2, 4, 3].map((size, animal) => ({ size, animal })) }
    expect(nextMove(stop)).toEqual({ group: 2, deck: 1 })
    Scene.scene({ update: silent, view: (m: Bus.Model) => Bus.view(m, 'en') },
      Scene.with({ ...Bus.init, stop, hint: true }),
      Scene.Mount.resolve({ name: 'numberBusDrag' }, done(0)),
      Scene.click(Scene.role('button', { name: 'Board the rabbit group of 2' })),
      Scene.expectAll(Scene.all.selector('[data-seated="2"][data-place="1"]')).toHaveCount(1),
      Scene.Command.resolveAll([present, done(1)]),
      Scene.Command.expectNone(),
    )
  })

  it('speaks the requested count in the family language only on the current visible round', async () => {
    const root = document.createElement('main')
    root.className = 'number-bus'
    document.body.append(root)
    const [state, [board]] = Bus.update(Bus.init, move(0, 1), 'fr', false, { rate: .76, pitch: 1.1 })
    root.dataset.playToken = String(state.revision)
    expect(await Effect.runPromise(board!.effect)).toEqual(done(1))
    expect(speakNow).toHaveBeenCalledExactlyOnceWith('deux', { lang: 'fr', rate: .76, pitch: 1.1 })
    const [, [over]] = update(state, move(1, 2))
    expect(over!.args).toMatchObject({ n: 1 })
    root.dataset.playToken = '2'
    await Effect.runPromise(board!.effect)
    await Effect.runPromise(silent(state, move(1, 2))[1][0]!.effect)
    expect(speakNow).toHaveBeenCalledOnce()
    vi.mocked(speakNow).mockImplementationOnce(() => { throw Error('speech unavailable') })
    expect(await Effect.runPromise(over!.effect)).toEqual(done(2))
  })

  it('always resolves the next stop without a mounted bus and under reduced motion', async () => {
    const [leaving, [depart]] = silent(Bus.init, move(0, 2))
    const result = await Effect.runPromise(depart!.effect)
    expect(result).toMatchObject({ _tag: 'NumberBusArrived', revision: 1 })
    const resumed = Bus.interrupt(leaving)
    expect(resumed.leaving).toBe(false)
    expect(update(resumed, result)[0]).toBe(resumed)
    const root = document.createElement('main')
    root.className = 'number-bus'
    root.dataset.playToken = '1'
    document.body.append(root)
    vi.spyOn(root, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 0, 80, 40))
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    vi.spyOn(media, 'matches', 'get').mockReturnValue(true)
    vi.spyOn(window, 'matchMedia').mockReturnValue(media)
    const arrived = await Effect.runPromise(depart!.effect)
    expect(arrived).toMatchObject({ _tag: 'NumberBusArrived', revision: 1 })
  })
})
