import { Scene } from 'foldkit/test'
import { describe, it } from 'vitest'
import { t } from '../i18n'
import * as Learning from './earlyLearning'
import type { EarlyLearningGame } from './earlyLearningCatalogue'
import { woodlandStage } from './earlyLearningWoodland'

const room = 'woodland'
const setup = (game: EarlyLearningGame) => {
  const model = Learning.init()
  const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})
  const [initial] = update(model, Learning.Switched({ room, game, round: model[room].round }))
  return { initial, scene: {
    update,
    view: (model: Learning.Model) => {
      const current = model[room]
      const trial = Learning.trialFor(current.game, current.turn)
      const payload = { room, round: current.round } as const
      return woodlandStage({
        ...current, trial, won: trial.achieved?.(current.history) ?? current.step === trial.answer.length,
        failed: trial.failed?.(current.history) ?? false, language: 'en', muted: true,
        label: picture => picture.label ? t(picture.label) : String(picture.symbol),
        pick: choice => Learning.Picked({ ...payload, step: current.step, choice }), ready: Learning.Ready(payload),
      })
    },
  } }
}

describe('Woodland Hideout', () => {
  it('hides the peeking bunny and reveals it again at the same landmark', () => {
    const { initial, scene } = setup('whereBunny')
    const round = initial[room].round
    const trial = Learning.trialFor('whereBunny', 0)
    const landmark = trial.choices.findIndex(choice => choice.id === trial.answer[0])
    const peeking = Scene.role('button', { name: t(trial.preview!.scene[landmark]!.label!) })
    const hiding = Scene.role('button', { name: t(trial.choices[landmark]!.picture.label!) })
    Scene.scene({
      ...scene, view: model => Learning.view(model, room, 'en', true),
    }, Scene.with(initial),
      Scene.expect(peeking).toBeDisabled(), Scene.expect(Scene.selector('.woodland-bunny[data-hopping="true"]')).toExist(),
      Scene.Mount.resolve({ name: 'earlyLearningDrag' }, Learning.SoundPlayed()),
      Scene.Mount.resolve({ name: 'earlyLearningHidePreview' }, Learning.Ready({ room, round })),
      Scene.Mount.expectEnded({ name: 'earlyLearningHidePreview' }),
      Scene.expect(peeking).not.toExist(), Scene.expect(hiding).toExist(),
      Scene.click(hiding), Scene.expect(peeking).toBeDisabled(),
      Scene.click(Scene.role('button', { name: t('patternPlayAgain') })),
      Scene.expect(Scene.role('group', { name: t('earlyWhereBunny') })).toExist(),
      Scene.Mount.resolve({ name: 'earlyLearningHidePreview' }, Learning.Ready({ room, round: round + 1 })),
      Scene.Mount.expectEnded({ name: 'earlyLearningHidePreview' }),
      Scene.Command.expectNone(),
    )
  })

  it('runs out of carrots on two empty hiding spots and retries the same puzzle', () => {
    const { initial, scene } = setup('whereBunny')
    const round = initial[room].round
    const trial = Learning.trialFor('whereBunny', 0)
    const [first, second] = trial.choices.filter(({ id }) => !trial.answer.includes(id)).map(({ picture }) =>
      Scene.role('button', { name: t(picture.label!) }))
    const retry = Scene.role('button', { name: t('earlyLearningRetry') })
    Scene.scene({ ...scene, view: model => Learning.view(model, room, 'en', true) },
      Scene.with(initial),
      Scene.Mount.resolve({ name: 'earlyLearningDrag' }, Learning.SoundPlayed()),
      Scene.Mount.resolve({ name: 'earlyLearningHidePreview' }, Learning.Ready({ room, round })),
      Scene.Mount.expectEnded({ name: 'earlyLearningHidePreview' }),
      Scene.click(first!), Scene.expect(first!).toBeDisabled(),
      Scene.expect(Scene.selector('.woodland-chances[aria-valuenow="1"]')).toExist(),
      Scene.click(second!), Scene.expect(second!).toBeDisabled(),
      Scene.expect(Scene.selector('.woodland-chances[aria-valuenow="0"]')).toExist(),
      Scene.click(retry), Scene.expect(retry).not.toExist(),
      Scene.expect(Scene.selector('.early-learning-stage[data-early-round="0"][data-early-playing="false"]')).toExist(),
      Scene.expect(Scene.selector('.woodland-chances[aria-valuenow="2"]')).toExist(),
      Scene.Mount.resolve({ name: 'earlyLearningHidePreview' }, Learning.Ready({ room, round: round + 1 })),
      Scene.Mount.expectEnded({ name: 'earlyLearningHidePreview' }),
      Scene.Command.expectNone(),
    )
  })

  it('supports route selection in either order and moves each matched animal out of drag mode', () => {
    const { initial, scene } = setup('animalHomes')
    const nest = Scene.role('button', { name: t('earlyHomeNest') })
    const web = Scene.role('button', { name: t('earlyHomeWeb') })
    const bird = Scene.role('button', { name: t('earlyAnimalBird') })
    const spider = Scene.role('button', { name: t('earlyAnimalSpider') })
    Scene.scene(scene, Scene.with(initial),
      Scene.click(web),
      Scene.expect(Scene.selector('[data-habitat="web"][aria-pressed="true"]')).toExist(),
      Scene.click(spider), Scene.expect(spider).toBeDisabled(), Scene.expect(web).toBeDisabled(),
      Scene.click(bird), Scene.click(nest), Scene.expect(bird).toBeDisabled(), Scene.expect(nest).toBeDisabled(),
      Scene.expect(Scene.selector('.woodland-roaming-animal[data-early-drag]')).not.toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('adds the spotted animal to the journal', () => {
    const { initial, scene } = setup('shadowSafari')
    Scene.scene(scene, Scene.with(initial),
      Scene.expect(Scene.role('img', { name: t('earlyAnimalElephant') })).toExist(),
      Scene.Mount.resolve({ name: 'earlyLearningFlashlight' }, Learning.SoundPlayed()),
      Scene.click(Scene.selector('[data-night-animal="elephant"]')),
      Scene.expect(Scene.selector('[data-night-animal="elephant"][data-seen="true"]')).toExist(),
      Scene.expect(Scene.selector('.woodland-night-animal[data-found="true"]')).not.toExist(),
      Scene.click(Scene.role('button', { name: t('earlyAnimalElephant') })),
      Scene.expect(Scene.selector('.woodland-night-animal[data-found="true"]')).toExist(),
      Scene.Command.expectNone(),
    )
  })
})
