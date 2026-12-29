import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { cancelGameSpeech } from '../audio'
import * as Main from '../main'
import { ClickedPhonemeGarden } from '../message'
import * as Garden from './phonemeGarden'
import { gardens } from './phonemeGardenCatalogue'

const update = (model: Garden.Model, msg: Garden.Message) => Garden.update(model, msg, 'en', false, {})
const mute = (model: Garden.Model, msg: Garden.Message) => Garden.update(model, msg, 'en', true, {})
const play = { name: 'PhonemeGardenPlay' }
const choose = { name: 'PhonemeGardenChoose' }
const played = (token: number) => Garden.SoundPlayed({ token })
const pick = (slot: number, revision: number) => Garden.Picked({ slot, revision })
const next = (revision: number, sample = 0) => Garden.Next({ revision, sample })
const find = Garden.Mode({ revision: 0, find: true })

afterEach(() => {
  cancelGameSpeech()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  document.body.replaceChildren()
})

describe('Phoneme Garden', () => {
  it('repeats a sound on every flower press and reads the picture separately', () => {
    Story.story(update, Story.with(Garden.init()),
      Story.message(pick(1, 0)),
      Story.Command.expectExact(play),
      Story.Command.resolveAll([play, played(1)]),
      Story.message(pick(1, 1)),
      Story.Command.expectExact(play),
      Story.Command.resolveAll([play, played(2)]),
      Story.model(model => expect(model).toMatchObject({ slot: 1, example: 0 })),
      Story.message(Garden.ListenTo({ word: true, revision: 2 })),
      Story.Command.resolveAll([play, played(3)]),
      Story.message(Garden.Example({ revision: 2 })),
      Story.Command.resolveAll([play, played(4)]),
      Story.model(model => expect(model).toMatchObject({ slot: 1, example: 1 })),
      Story.Command.expectNone(),
    )
  })

  it('maps every spelling to an isolated recording without feeding letter names to speech', () => {
    for (const [page, flowers] of gardens.entries()) {
      for (const [slot, flower] of flowers.entries()) {
        const [selected, [sound]] = update({ ...Garden.init(), page }, pick(slot, 0))
        expect(sound?.args).toEqual({ sound: flower.phone, listen: 0, word: '' })
        const [, [word]] = update(selected, Garden.ListenTo({ word: true, revision: 1 }))
        expect(word?.args).toEqual({ sound: flower.phone, listen: 'word', word: flower.examples[0]!.word })
      }
    }
  })

  it('lets the child retry a different sound and rewards a match exactly once', () => {
    Story.story(update, Story.with(Garden.init()),
      Story.message(find),
      Story.Command.expectExact(choose),
      Story.Command.resolveAll([choose, next(1)], [play, played(2)]),
      Story.message(pick(2, 2)),
      Story.Command.resolveAll([play, played(3)]),
      Story.model(model => expect(model).toMatchObject({ slot: 0, miss: 2, found: [] })),
      Story.message(pick(0, 3)),
      Story.model(model => expect(model).toMatchObject({ phase: 'won', found: [0], miss: -1 })),
      Story.Command.expectExact(play, choose),
      Story.Command.resolveAll([play, played(4)], [choose, next(4)], [play, played(5)]),
      Story.message(pick(0, 5)),
      Story.message(pick(0, 3)),
      Story.message(next(4)),
      Story.model(model => expect(model).toMatchObject({ slot: 1, found: [0], phase: 'ready' })),
      Story.Command.expectNone(),
    )
  })

  it('finishes all six without repetition while muted, even across the last page boundary', () => {
    Story.story(mute, Story.with({ ...Garden.init(), page: 6 }),
      Story.message(find),
      Story.Command.resolveAll([choose, next(1)]),
      ...Array.from({ length: 6 }, (_, i) => [
        Story.message(pick(i, i * 2 + 2)),
        Story.model<Garden.Model>(model => expect(model.found).toHaveLength(i + 1)),
        Story.Command.expectExact(choose),
        Story.Command.resolveAll([choose, next(i * 2 + 3)]),
      ]).flat(),
      Story.model(model => expect(model).toMatchObject({ page: 0, found: [], find: true, phase: 'ready' })),
      Story.Command.expectNone(),
    )
  })

  it('rejects malformed, duplicate, late and locked answers and wraps page buttons in either direction', () => {
    const won: Garden.Model = { ...Garden.init(), find: true, phase: 'won', found: [0] }
    Story.story(mute, Story.with(won),
      Story.message(pick(1, 0)), Story.message(Garden.Example({ revision: 0 })),
      Story.message(next(0, 1)), Story.message(next(0, -.1)),
      Story.model(model => expect(model).toBe(won)),
      Story.message(Garden.Mode({ revision: 0, find: false })),
      Story.message(next(0)), Story.message(pick(3, 0)), Story.message(pick(-1, 1)), Story.message(pick(6, 1)),
      Story.message({ _tag: 'PhonemeGardenPicked', revision: 1, slot: .5 }),
      Story.message(Garden.Page({ direction: -1, revision: 1 })),
      Story.model(model => expect(model).toMatchObject({ page: 6, find: false, slot: 0, found: [] })),
      Story.message(Garden.Page({ direction: 1, revision: 2 })),
      Story.model(model => expect(model.page).toBe(0)),
      Story.Command.expectNone(),
    )
  })

  it('shows the exact sound in the picture word and separate named controls', () => {
    const button = (name: string) => Scene.role('button', { name })
    Scene.scene({ update, view: (model: Garden.Model) => Garden.view(model, 'en') },
      Scene.with({ ...Garden.init(), page: 4 }),
      Scene.Mount.resolve({ name: 'phonemeGardenAudio' }, played(0)),
      Scene.expectAll(Scene.all.selector('.phoneme-flower')).toHaveCount(6),
      Scene.expect(button('Explore sounds')).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(button('Hear ship')).toExist(),
      Scene.expect(Scene.selector('.phoneme-word strong')).toHaveText('sh'),
      Scene.click(button('Find the sound')),
      Scene.Command.resolveAll([choose, next(1)], [play, played(2)]),
      Scene.expect(Scene.selector('.phoneme-word strong')).toHaveText('?'),
      Scene.click(button('Hear the sound of sh')),
      Scene.expect(button('Hear the sound of sh')).toBeDisabled(),
      Scene.expect(Scene.role('status')).toHaveText('You found the sound in ship!'),
      Scene.expect(Scene.selector('.phoneme-word strong')).toHaveText('sh'),
      Scene.Command.resolveAll([play, played(3)], [choose, next(3)], [play, played(4)]),
      Scene.expect(button('Hear chick')).toExist(),
      Scene.expect(button('Hear the sound of sh')).toBeDisabled(),
      Scene.Command.expectNone(),
    )
  })

  it('speaks English examples with the app voice settings, discarding superseded and unmounted cues', async () => {
    const speak = vi.fn()
    vi.stubGlobal('speechSynthesis', { getVoices: () => [], cancel: vi.fn(), speak })
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
    const [opened] = Main.update({ ...Main.init()[0], language: 'fr', speechRate: .78, speechPitch: 1.3, muted: false }, ClickedPhonemeGarden())
    const [example, [first]] = Main.update(opened, Garden.ListenTo({ word: true, revision: 0 }))
    const [nextWord, [second]] = Main.update(example, Garden.Example({ revision: 0 }))
    const root = document.createElement('div')
    root.className = 'phoneme-game'
    root.dataset.phonicsAudio = String(nextWord.phonemeGarden.audio)
    document.body.append(root)
    expect(await Effect.runPromise(first!.effect)).toEqual(played(1))
    expect(speak).not.toHaveBeenCalled()
    expect(await Effect.runPromise(second!.effect)).toEqual(played(2))
    expect(speak).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: 'snake', lang: 'en-US', rate: .78, pitch: 1.3 }))
    root.remove()
    await Effect.runPromise(second!.effect)
    expect(speak).toHaveBeenCalledOnce()
  })
})
