import { Scene, Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import * as Game from './soundSwap'
import { wordFor } from './soundSwapDomain'

const update = (model: Game.Model, message: Game.Message) => Game.update(model, message, 'en', false, {})
const play = { name: 'SoundSwapPlay' }
const advance = { name: 'SoundSwapNextGoal' }
const heard = (token: number) => Game.Heard({ token })

describe('Sound Swap', () => {
  it.each([
    'cot dot shot shop ship zip',
    'slip flip flop flap flat flag',
    'stamp stomp stump slump clump clamp cramp crimp crisp',
    'ship chip', 'ship shop', 'ship shin',
  ])('plays %s with exactly one selected tile changing per move', chain => {
    const words = chain.split(' ')
    const start = words[0]!
    const path = words.slice(1)
    Story.story(update, Story.with({ ...Game.init, current: start, path }),
      ...path.flatMap((text, index) => {
        const from = wordFor(words[index]!)
        const slot = from.reels.findIndex(reel => reel.includes(text))
        const revision = index * 2
        const final = index === path.length - 1
        return [
          Story.message(Game.Selected({ slot, revision })),
          Story.Command.resolveAll([play, heard(revision + 1)]),
          Story.message(Game.Swapped({ slot, revision: revision + 1, text })),
          Story.model<Game.Model>(model => {
            expect(model.current).toBe(text)
            expect(model.moved).toBe(slot)
            expect(model.selected).toBe(-1)
            const result = wordFor(model.current)
            expect(from.parts.map((part, i) => i === slot ? result.parts[slot] : part)).toEqual(result.parts)
            expect(from.sounds[slot]).not.toBe(result.sounds[slot])
            expect(model.stars).toBe(Number(final))
          }),
          ...(final ? [Story.Command.resolveAll([play, heard(revision + 2)],
            [advance, Game.Advanced({ revision: revision + 2, sample: .2 })])] :
            [Story.Command.resolveAll([play, heard(revision + 2)])]),
        ]
      }),
      Story.Command.expectNone(),
    )
  })

  it('requires a selected slot, accepts only a real replacement there, and keeps the word after winning', () => {
    Story.story(update, Story.with(Game.init),
      Story.message(Game.Swapped({ slot: 0, revision: 0, text: 'dot' })),
      Story.message(Game.Selected({ slot: 4, revision: 0 })),
      Story.message({ _tag: 'SoundSwapSelected', slot: .5, revision: 0 }),
      Story.model(model => expect(model).toBe(Game.init)),
      Story.message(Game.Selected({ slot: 0, revision: 0 })),
      Story.Command.expectExact(play),
      Story.Command.resolveAll([play, heard(1)]),
      Story.message(Game.Swapped({ slot: 1, revision: 1, text: 'cat' })),
      Story.message(Game.Swapped({ slot: 0, revision: 1, text: 'zot' })),
      Story.message(Game.Swapped({ slot: 0, revision: 1, text: 'dog' })),
      Story.message(Game.Swapped({ slot: 0, revision: 0, text: 'dot' })),
      Story.model(model => expect(model).toMatchObject({ current: 'cot', selected: 0 })),
      Story.Command.expectNone(),
      Story.message(Game.Swapped({ slot: 0, revision: 1, text: 'dot' })),
      Story.Command.expectExact(play, advance),
      Story.Command.resolveAll([play, heard(2)]),
      Story.Command.resolveAll([advance, Game.Advanced({ revision: 1, sample: .3 })]),
      Story.message(Game.Swapped({ slot: 0, revision: 1, text: 'dot' })),
      Story.message(Game.Selected({ slot: 0, revision: 2 })),
      Story.message(Game.Undo({ revision: 2 })),
      Story.message(Game.Advanced({ revision: 2, sample: 1 })),
      Story.model(model => expect(model).toMatchObject({ current: 'dot', path: [], selected: -1, stars: 1 })),
      Story.message(Game.Advanced({ revision: 2, sample: .5 })),
      Story.model(model => expect(model).toMatchObject({ current: 'dot', path: ['shot'], stars: 1, revision: 3 })),
      Story.Command.expectNone(),
    )
  })

  it('allows detours, recalculates a hint, undoes one change and keeps alternate spellings together', () => {
    Story.story(update, Story.with(Game.init),
      Story.message(Game.Selected({ revision: 0, slot: 1 })),
      Story.Command.resolveAll([play, heard(1)]),
      Story.message(Game.Swapped({ revision: 1, slot: 1, text: 'cat' })),
      Story.Command.resolveAll([play, heard(2)]),
      Story.message(Game.Hint({ revision: 2 })),
      Story.model(model => {
        expect(model.path).toHaveLength(2)
        expect(wordFor('cat').reels.flat()).toContain(model.path[0])
        expect(model.selected).toBe(-1)
      }),
      Story.message(Game.Undo({ revision: 3 })),
      Story.Command.resolveAll([play, heard(3)]),
      Story.model(model => expect(model).toMatchObject({ current: 'cot', history: [], moved: 1, hint: false })),
      Story.message(Game.Undo({ revision: 4 })),
      Story.message(Game.Started({ revision: 4, text: 'ship' })),
      Story.Command.expectNone(),
    )
  })

  it('opens longer chains via sizes and allows a deliberate fresh start from the picture library', () => {
    Story.story(update, Story.with(Game.init),
      Story.message(Game.Started({ revision: 0, text: 'clock' })),
      Story.Command.resolveAll([play, heard(1)]),
      Story.model(model => expect(model.current).toBe('clock')),
      Story.message(Game.Started({ revision: 1, text: 'slips' })),
      Story.Command.resolveAll([play, heard(2)]),
      Story.model(model => expect(model.current).toBe('slips')),
      Story.message(Game.ToggleMap({ revision: 2 })),
      Story.message(Game.Started({ revision: 3, text: 'nonword' })),
      Story.message(Game.Selected({ revision: 3, slot: 0 })),
      Story.Command.expectNone(),
      Story.message(Game.Started({ revision: 3, text: 'drink' })),
      Story.Command.resolveAll([play, heard(4)]),
      Story.model(model => expect(model).toMatchObject({ current: 'drink', map: 0, selected: -1, moved: -1 })),
      Story.Command.expectNone(),
    )
  })

  it('browses other word sizes and cancels without losing the current chain', () => {
    Story.story(update, Story.with(Game.init),
      Story.message(Game.ToggleMap({ revision: 0 })),
      Story.message(Game.Browse({ revision: 1, size: 5 })),
      Story.message(Game.Started({ revision: 2, text: 'cat' })),
      Story.model(model => expect(model.map).toBe(5)),
      Story.message(Game.ToggleMap({ revision: 2 })),
      Story.model(model => expect(model).toMatchObject({ current: 'cot', path: ['dot'], map: 0 })),
      Story.Command.expectNone(),
    )
  })

  it('offers native named controls and reveals choices only for the chosen sound', () => {
    const button = (name: string) => Scene.role('button', { name })
    const sound = button('Hear the sound of sh')
    const swap = button('Swap to z')
    Scene.scene({ update, view: (model: Game.Model) => Game.view(model, 'en') },
      Scene.with({ ...Game.init, current: 'ship', path: ['zip'] }),
      Scene.Mount.resolve({ name: 'soundSwapReels' }, heard(0)),
      Scene.expect(button('3 sounds')).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(button('Undo swap')).toBeDisabled(),
      Scene.expect(swap).not.toExist(),
      Scene.click(button('Show a helpful swap')),
      Scene.expect(sound).toHaveAttr('aria-pressed', 'false'),
      Scene.expect(swap).not.toExist(),
      Scene.click(sound),
      Scene.expect(swap).toHaveAttr('data-hint', 'true'),
      Scene.Command.resolveAll([play, heard(1)]),
      Scene.expect(sound).toHaveAttr('aria-pressed', 'true'),
      Scene.expectAll(Scene.all.selector('[data-swap-cell]')).toHaveCount(3),
      Scene.click(swap),
      Scene.expect(Scene.role('status')).toContainText('You made zip!'),
      Scene.expectAll(Scene.all.selector('.swap-arrive')).toHaveCount(1),
      Scene.Command.resolveAll([play, heard(2)]),
      Scene.Command.resolveAll([advance, Game.Advanced({ revision: 3, sample: .5 })]),
      Scene.click(button('Sound out and blend zip')),
      Scene.Command.resolveAll([play, heard(3)]),
      Scene.Command.expectNone(),
    )
  })
})
