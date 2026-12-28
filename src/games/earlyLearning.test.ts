import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { describe, expect, it, vi } from 'vitest'
import * as Audio from '../audio'
import { t } from '../i18n'
import * as Main from '../main'
import { ClickedCounter, ClickedEarlyLearning, ClickedLanding } from '../message'
import * as Speech from '../speech'
import * as Counter from './counter'
import * as Learning from './earlyLearning'
import { EarlyLearningGame, EarlyLearningRoom, earlyLearningCatalogue, earlyLearningRooms } from './earlyLearningCatalogue'
import { scanSighting } from './earlyLearningDiscovery'

const quietUpdate = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})

const mountedPond = () => {
  const stage = document.createElement('div')
  stage.dataset.earlyFeedback = 'pond-0'
  document.body.append(stage)
  return stage
}

describe('early learning rooms', () => {
  it('places each activity in exactly one mixed room', () => {
    const activities = Object.values(earlyLearningRooms).flatMap(room => [...room.games])
    expect(activities.sort()).toEqual([...EarlyLearningGame.literals].sort())
  })

  it.each(EarlyLearningRoom.literals.filter(room => room !== 'teddy' && room !== 'workshop'))('opens %s and lets each completed activity be replayed directly', room => {
    let model = { ...Main.init()[0], muted: true }
    const apply = (message: Main.Message) => {
      const [next, commands] = Main.update(model, message)
      expect(commands).toEqual([])
      model = next
    }
    apply(ClickedEarlyLearning({ room }))
    expect(model.page).toEqual({ _tag: 'PageEarlyLearning', room })
    expect(Main.view(model).title).toContain(t(earlyLearningRooms[room].title))
    for (const game of earlyLearningRooms[room].games) {
      if (model.earlyLearning[room].game !== game) apply(Learning.Switched({ room, round: model.earlyLearning[room].round, game }))
      const { round } = model.earlyLearning[room]
      expect(model.earlyLearning[room]).toMatchObject({ game, turn: 0, step: 0, history: [] })
      const payload = { room, round }
      const trial = Learning.trialFor(game, 0)
      if (trial.preview) apply(Learning.Ready(payload))
      const solution = game === 'shadowSafari' ? trial.answer.flatMap(id => [scanSighting(id), id]) : trial.answer
      solution.forEach(choice => apply(Learning.Picked({ ...payload, choice, step: model.earlyLearning[room].step })))
      expect(trial.achieved?.(model.earlyLearning[room].history) ?? model.earlyLearning[room].step === trial.answer.length).toBe(true)
      apply(Learning.Next(payload))
      expect(model.earlyLearning[room]).toMatchObject({ game, turn: 1, step: 0 })
    }
    const progress = model.earlyLearning[room]
    apply(ClickedLanding())
    apply(Learning.Picked({ room, round: progress.round, step: 0, choice: Learning.trialFor(progress.game, 1).answer[0]! }))
    apply(ClickedEarlyLearning({ room }))
    expect(model.earlyLearning[room]).toEqual({ ...progress, round: progress.round + 1 })
    for (const other of EarlyLearningRoom.literals.filter(id => id !== room)) expect(model.earlyLearning[other].round).toBe(0)
  })

  it('opens the workshop yard and lets a child choose the bridge while keeping their build', () => {
    const model = { ...Main.init()[0], muted: true }
    Story.story(Main.update, Story.with(model),
      Story.message(ClickedEarlyLearning({ room: 'workshop' })),
      Story.message(Learning.Picked({ room: 'workshop', round: 0, step: 0, choice: 'n0:4' })),
      Story.message(Learning.Next({ room: 'workshop', round: 0 })),
      Story.model(next => expect(next.earlyLearning.workshop.game).toBe('towerBuilders')),
      Story.message(Learning.Switched({ room: 'workshop', round: 0, game: 'bridgeBuilder' })),
      Story.message(Learning.Switched({ room: 'workshop', round: 1, game: 'towerBuilders' })),
      Story.model(next => expect(next.earlyLearning.workshop.history.length).toBeGreaterThan(0)),
      Story.Command.expectNone(),
    )
  })

  it('accepts two different objects tapped at the same time without counting one twice', () => {
    const room = 'pond'
    const initial = Learning.init()
    const payload = { room, round: 0 } as const
    const [first, second] = Learning.trialFor(initial.pond.game, 0).answer
    Story.story(quietUpdate, Story.with(initial),
      Story.message(Learning.Next(payload)),
      Story.message(Learning.Picked({ ...payload, step: 1, choice: first! })),
      Story.message(Learning.Picked({ ...payload, step: -1, choice: first! })),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: 'missing' })),
      Story.model(model => expect(model).toBe(initial)),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: first! })),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: first! })),
      Story.model(model => expect(model.pond.history).toEqual([first])),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: second! })),
      Story.model(model => expect(model.pond.history).toEqual([first, second])),
      Story.Command.expectNone(),
    )
  })

  it('spends a chance on the wrong lily pad and discards stale room actions', () => {
    const room = 'pond'
    const payload = { room, round: 0 } as const
    const initial = Learning.init()
    const wrong = '4'
    Story.story(quietUpdate, Story.with({ ...initial, pond: { ...initial.pond, game: 'lilyPadNumbers' } }),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: wrong })),
      Story.model(model => expect(model[room]).toMatchObject({ step: 1, history: ['miss:4'] })),
      Story.message(Learning.Switched({ ...payload, game: 'oddOneOut' })),
      Story.model(model => expect(model[room].game).toBe('lilyPadNumbers')),
      Story.message(Learning.Switched({ ...payload, game: 'snackPlates' })),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: '1' })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model[room]).toMatchObject({ game: 'snackPlates', round: 1, step: 0, wrong: null })),
      Story.Command.expectNone(),
    )
  })

  it('advances difficulty only for the activity completed, even when replayed directly', () => {
    const room = 'pairs'
    const trial = Learning.trialFor('goTogether', 0)
    const [first, second] = trial.answer
    Story.story(quietUpdate, Story.with(Learning.init()),
      Story.message(Learning.Picked({ room, round: 0, step: 0, choice: second! })),
      Story.message(Learning.Picked({ room, round: 0, step: 0, choice: first! })),
      Story.message(Learning.Switched({ room, round: 0, game: 'goTogether' })),
      Story.model(model => expect(model.pairs).toMatchObject({ game: 'goTogether', turn: 1, step: 0 })),
      Story.message(Learning.Switched({ room, round: 1, game: 'oddOneOut' })),
      Story.model(model => expect(model.pairs).toMatchObject({ game: 'oddOneOut', turn: 0, step: 0 })),
      Story.Command.expectNone(),
    )
  })

  it('keeps Teddy’s outfits when moving between make-believe activities', () => {
    const room = 'teddy'
    Story.story(quietUpdate, Story.with(Learning.init()),
      Story.message(Learning.Switched({ room, round: 0, game: 'dressWeather' })),
      Story.message(Learning.Picked({ room, round: 1, step: 0, choice: 'coat' })),
      Story.message(Learning.Next({ room, round: 1 })),
      Story.model(model => expect(model.teddy).toMatchObject({ game: 'dressWeather', history: ['coat'] })),
      Story.message(Learning.Switched({ room, round: 1, game: 'feelingsFaces' })),
      Story.message(Learning.Picked({ room, round: 2, step: 0, choice: 'sad' })),
      Story.message(Learning.Switched({ room, round: 2, game: 'dressWeather' })),
      Story.model(model => expect(model.teddy).toMatchObject({ game: 'dressWeather', history: ['coat'], turn: 0 })),
      Story.Command.expectNone(),
    )
  })

  it('makes every activity available directly with a named button', () => {
    const room = 'studio'
    const spin = Scene.role('button', { name: t(earlyLearningCatalogue.spinToMatch.title) })
    Scene.scene({
      update: (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', false, {}),
      view: model => Learning.view(model, room, 'en', false),
    },
      Scene.with(Learning.init()),
      Scene.expect(Scene.role('group', { name: t(earlyLearningCatalogue.puzzleHalves.title) })).toHaveAttr('data-early-feedback', 'studio-0'),
      Scene.Mount.resolve({ name: 'earlyLearningDrag' }, Learning.SoundPlayed()),
      Scene.click(spin),
      Scene.expect(Scene.role('group', { name: t(earlyLearningCatalogue.spinToMatch.title) })).toHaveAttr('data-early-feedback', 'studio-1'),
      Scene.Mount.resolve({ name: 'earlyLearningTurntable' }, Learning.SoundPlayed()),
      Scene.Command.expectNone(),
    )
  })

  it('ignores late pond releases after moving to Counter and preserves its click and number', () => {
    const initial = { ...Main.init()[0], muted: false }
    const choice = Learning.trialFor('fireflyCount', 0).answer[0]!
    Story.story(Main.update, Story.with(initial),
      Story.message(ClickedEarlyLearning({ room: 'pond' })),
      Story.message(ClickedLanding()),
      Story.message(ClickedCounter()),
      Story.message(Learning.Picked({ room: 'pond', round: 0, step: 0, choice })),
      Story.message(Learning.SoundPlayed()),
      Story.model(model => expect(model.earlyLearning.pond.history).toEqual([])),
      Story.Command.expectNone(),
      Story.message(Counter.PressedIncrement({ duration: 0 })),
      Story.model(model => expect(model.counter.count).toBe(1)),
      Story.Command.expectExact({ name: 'PlayClick' }, { name: 'Speak' }),
      Story.Command.resolveAll(
        [{ name: 'PlayClick' }, Counter.SoundPlayed()],
        [{ name: 'Speak' }, Counter.SoundPlayed()],
      ),
      Story.Command.expectNone(),
    )
  })

  it('discards queued counts and chimes after a room change or navigation', async () => {
    const initial = Learning.init()
    const pond = { ...initial.pond, game: 'fillFrame' as const }
    const answer = Learning.trialFor(pond.game, 0).answer
    const history = answer.slice(0, -1)
    const [, commands] = Learning.update({ ...initial, pond: { ...pond, history, step: history.length } },
      Learning.Picked({ room: 'pond', round: 0, step: history.length, choice: answer.at(-1)! }), 'en', false, {})
    expect(commands.map(command => command.name)).toEqual(['EarlyLearningSpeakCount', 'EarlyLearningCelebrate'])
    const stage = mountedPond()
    const voice = vi.spyOn(Speech, 'speakNow').mockImplementation(() => {})
    const chime = vi.spyOn(Audio, 'chime')
    try {
      stage.dataset.earlyFeedback = 'pond-1'
      for (const command of commands) expect(await Effect.runPromise(command.effect)).toEqual(Learning.SoundPlayed())
      stage.remove()
      for (const command of commands) expect(await Effect.runPromise(command.effect)).toEqual(Learning.SoundPlayed())
      expect(voice).not.toHaveBeenCalled()
      expect(chime).not.toHaveBeenCalled()
    } finally {
      stage.remove()
      chime.mockRestore()
      voice.mockRestore()
    }
  })

  it('opens silently and counts in the root language with the current voice settings', async () => {
    const room = 'pond'
    const initial: Main.Model = { ...Main.init()[0], muted: false, language: 'fr', speechRate: .7, speechPitch: 1.3 }
    const open = ClickedEarlyLearning({ room })
    const trial = Learning.trialFor(initial.earlyLearning.pond.game, 0)
    const pick = Learning.Picked({ room, round: 0, step: 0, choice: trial.answer[0]! })
    const [opened, commands] = Main.update(initial, open)
    const [, countCommands] = Main.update(opened, pick)
    const stage = mountedPond()
    const voice = vi.spyOn(Speech, 'speakNow').mockImplementation(() => {})
    try {
      expect(commands).toEqual([])
      expect(countCommands[0]?.name).toBe('EarlyLearningSpeakCount')
      expect(await Effect.runPromise(countCommands[0]!.effect)).toEqual(Learning.SoundPlayed())
      expect(voice.mock.calls).toEqual([
        ['1', { lang: 'fr', rate: .7, pitch: 1.3 }],
      ])
    } finally {
      stage.remove()
      voice.mockRestore()
    }
  })
})
