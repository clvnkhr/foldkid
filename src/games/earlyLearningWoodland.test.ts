import { Scene } from 'foldkit/test'
import { describe, it } from 'vitest'
import { t } from '../i18n'
import * as Learning from './earlyLearning'
import type { EarlyLearningGame, EarlyLearningRoom } from './earlyLearningCatalogue'
import { woodlandStage } from './earlyLearningWoodland'

const setup = (room: EarlyLearningRoom, game: EarlyLearningGame) => {
  const model = Learning.init()
  const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})
  const [initial] = update(model, Learning.Switched({ room, game, round: model[room].round }))
  return { initial, scene: {
    update,
    view: (model: Learning.Model) => {
      const current = model[room]
      const trial = Learning.trialFor(current.game, current.turn)
      const payload = { room, round: current.round }
      return woodlandStage({
        ...current, trial, won: trial.achieved?.(current.history) ?? current.step === trial.answer.length, language: 'en', muted: true,
        label: picture => picture.label ? t(picture.label) : String(picture.symbol),
        pick: choice => Learning.Picked({ ...payload, step: current.step, choice }), ready: Learning.Ready(payload),
      })
    },
  } }
}

describe('Woodland Hideout and Picture Studio', () => {
  it('hides the peeking bunny and reveals it again at the same landmark', () => {
    const { initial, scene } = setup('woodland', 'whereBunny')
    const room = 'woodland'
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
      Scene.Mount.resolve({ name: 'earlyLearningNextActivity' }, Learning.Next({ room, round })),
      Scene.Mount.expectEnded({ name: 'earlyLearningNextActivity' }),
      Scene.expect(Scene.role('group', { name: t('earlyAnimalHomes') })).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('accepts a tapped habitat and moves the animal out of drag mode', () => {
    const { initial, scene } = setup('woodland', 'animalHomes')
    const nest = Scene.role('button', { name: t('earlyHomeNest') })
    Scene.scene(scene, Scene.with(initial),
      Scene.expect(Scene.selector('.woodland-roaming-animal[data-early-drag]')).toExist(),
      Scene.click(nest), Scene.expect(nest).toBeDisabled(),
      Scene.expect(Scene.selector('.woodland-roaming-animal[data-early-drag]')).not.toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('adds the spotted animal to the journal', () => {
    const { initial, scene } = setup('woodland', 'shadowSafari')
    Scene.scene(scene, Scene.with(initial),
      Scene.expect(Scene.role('img', { name: t('earlyAnimalElephant') })).toExist(),
      Scene.Mount.resolve({ name: 'earlyLearningFlashlight' }, Learning.SoundPlayed()),
      Scene.click(Scene.role('button', { name: t('earlyAnimalElephant') })),
      Scene.expect(Scene.selector('.woodland-night-animal[data-found="true"]')).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('turns the dial itself and announces the aligned direction', () => {
    const { initial, scene } = setup('studio', 'spinToMatch')
    const dial = Scene.role('button', { name: t('earlySpinTurn') })
    Scene.scene(scene, Scene.with(initial),
      Scene.expect(Scene.role('status')).toHaveText(t('earlySpinUp')),
      Scene.Mount.resolve({ name: 'earlyLearningTurntable' }, Learning.SoundPlayed()),
      Scene.click(dial), Scene.expect(dial).toBeDisabled(),
      Scene.expect(Scene.role('status')).toHaveText(t('earlySpinRight')),
      Scene.Command.expectNone(),
    )
  })

  it('slots in a matching half through its tap fallback', () => {
    const { initial, scene } = setup('studio', 'puzzleHalves')
    Scene.scene(scene, Scene.with(initial),
      Scene.expect(Scene.selector('.picture-studio-mat[data-early-drop]')).toExist(),
      Scene.click(Scene.role('button', { name: t('picnicBasketWatermelon') })),
      Scene.expect(Scene.selector('.picture-studio-piece[data-placed="true"]')).toBeDisabled(),
      Scene.Command.expectNone(),
    )
  })
})
