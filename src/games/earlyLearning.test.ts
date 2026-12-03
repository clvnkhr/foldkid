import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { describe, expect, it, vi } from 'vitest'
import { t } from '../i18n'
import * as Main from '../main'
import { ClickedEarlyLearning, ClickedLanding } from '../message'
import * as Speech from '../speech'
import * as Learning from './earlyLearning'
import { EarlyLearningGame, earlyLearningCatalogue } from './earlyLearningCatalogue'

describe('early learning games', () => {
  it.each(EarlyLearningGame.literals)('opens %s, completes a round and preserves its own progress', game => {
    let model = { ...Main.init()[0], muted: true }
    const apply = (message: Main.Message) => {
      const [next, commands] = Main.update(model, message)
      expect(commands).toEqual([])
      model = { ...next, muted: true }
    }
    const payload = { game, round: 0 }
    const trial = Learning.trialFor(game, 0)
    apply(ClickedEarlyLearning({ game }))
    expect(model.page).toEqual({ _tag: 'PageEarlyLearning', game })
    expect(Main.view(model).title).toContain(t(earlyLearningCatalogue[game].title))
    if (trial.preview) apply(Learning.Ready(payload))
    trial.answer.forEach((choice, step) => apply(Learning.Picked({ ...payload, choice, step })))
    expect(model.earlyLearning[game].step).toBe(trial.answer.length)
    apply(Learning.Next(payload))
    apply(ClickedLanding())
    apply(Learning.Picked({ game, round: 1, step: 0, choice: Learning.trialFor(game, 1).answer[0]! }))
    apply(ClickedEarlyLearning({ game }))
    expect(model.earlyLearning[game]).toMatchObject({ round: 1, step: 0, wrong: null })
    for (const other of EarlyLearningGame.literals.filter(id => id !== game)) {
      expect(model.earlyLearning[other].round).toBe(0)
    }
  })

  it('uses visual feedback, rejects stale multi-touch picks, and lets a wrong choice retry', () => {
    const game = 'snackPlates'
    const initial = Learning.init()
    const round = 0
    const trial = Learning.trialFor(game, round)
    const right = trial.answer[0]!
    const wrong = trial.choices.find(choice => choice.id !== right)!.id
    const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})

    Story.story(update, Story.with(initial),
      Story.message(Learning.Next({ game, round })),
      Story.message(Learning.Picked({ game, round, step: 0, choice: 'missing' })),
      Story.model(model => expect(model).toBe(initial)),
      Story.message(Learning.Picked({ game, round, step: 0, choice: wrong })),
      Story.model(model => expect(model[game]).toMatchObject({ step: 0, wrong })),
      Story.message(Learning.Picked({ game, round, step: 0, choice: right })),
      Story.message(Learning.Picked({ game, round, step: 0, choice: right })),
      Story.model(model => expect(model[game]).toMatchObject({ step: 1, wrong: null })),
      Story.message(Learning.Picked({ game, round, step: 1, choice: right })),
      Story.message(Learning.Picked({ game, round, step: 2, choice: right })),
      Story.model(model => expect(model[game].step).toBe(2)),
      Story.Command.expectNone(),
    )
  })

  it('lets a child study Bunny’s hiding place and reveal the choices when ready', () => {
    const game = 'whereBunny'
    const trial = Learning.trialFor(game, 0)
    const correct = trial.choices.find(choice => choice.id === trial.answer[0])!
    const choice = Scene.role('button', { name: t(correct.picture.label!) })
    Scene.scene({
      update: (model: Learning.Model, msg: Learning.Message) => Learning.update(model, msg, 'en', true, {}),
      view: (model: Learning.Model) => Learning.view(model, game, 'en', true),
    }, Scene.with(Learning.init()),
    Scene.expect(Scene.role('button', { name: 'Ready' })).toExist(),
    Scene.expect(choice).not.toExist(),
    Scene.expect(Scene.selector('.early-learning-badge')).toHaveText('🐰'),
    Scene.click(Scene.role('button', { name: 'Ready' })),
    Scene.expect(Scene.selector('.early-learning-badge')).not.toExist(),
    Scene.click(choice),
    Scene.expect(choice).toBeDisabled(),
    Scene.expect(Scene.role('status')).toContainText('You did it!'),
    Scene.expect(Scene.selector('.early-learning-badge')).toHaveText('🐰'),
    Scene.Command.expectNone())
  })

  it('narrates in the root language and uses a single completion sound', async () => {
    const game = 'fireflyCount'
    const initial: Main.Model = { ...Main.init()[0], muted: false, language: 'fr', speechRate: .7, speechPitch: 1.3 }
    const open = ClickedEarlyLearning({ game })
    const trial = Learning.trialFor(game, 0)
    const pick = Learning.Picked({ game, round: 0, step: 0, choice: trial.answer[0]! })
    const [, commands] = Main.update(initial, open)
    const voice = vi.spyOn(Speech, 'speakNow').mockImplementation(() => {})
    try {
      expect(commands[0]?.name).toBe('EarlyLearningSpeakPrompt')
      expect(await Effect.runPromise(commands[0]!.effect)).toEqual(Learning.SoundPlayed())
      expect(voice).toHaveBeenCalledWith(t(trial.prompt, 'fr'), { lang: 'fr', rate: .7, pitch: 1.3 })
    } finally {
      voice.mockRestore()
    }
    Story.story(Main.update, Story.with(initial),
      Story.message(open),
      Story.Command.resolveAll([{ name: 'EarlyLearningSpeakPrompt' }, Learning.SoundPlayed()]),
      Story.message(pick),
      Story.Command.resolveAll([{ name: 'EarlyLearningCelebrate' }, Learning.SoundPlayed()]),
      Story.message(pick),
      Story.Command.expectNone(),
    )
  })
})
