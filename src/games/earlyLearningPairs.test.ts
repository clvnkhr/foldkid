import { Scene, Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import { t } from '../i18n'
import * as Learning from './earlyLearning'
import { pairsStage } from './earlyLearningPairs'

const room = 'pairs'
const starting = Learning.init()
const model: Learning.Model = { ...starting, pairs: { ...starting.pairs, game: 'oddOneOut' } }
const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {})
const payload = { room, round: 0 } as const
const trial = Learning.trialFor('oddOneOut', 0)

const view = (model: Learning.Model) => pairsStage({
  ...model.pairs, trial, won: model.pairs.step === trial.answer.length, language: 'en', muted: true,
  label: picture => String(picture.symbol), pick: choice => Learning.Picked({ ...payload, step: model.pairs.step, choice }),
  ready: Learning.Ready(payload),
})

describe('Odd One Out balloon ride', () => {
  it('first picks up the passenger then lets a tap or either drag direction operate the balloon', () => {
    const card = Scene.selector(`[data-early-drop="${trial.answer[0]}"]`)
    const sky = Scene.selector('[data-early-drop="release"]')
    Scene.scene({ update, view }, Scene.with(model),
      Scene.expect(sky).not.toExist(),
      Scene.expect(Scene.selector('.early-parade-balloon[data-early-drag="balloon"][data-early-drop]')).toExist(),
      Scene.click(card),
      Scene.expect(sky).toExist(),
      Scene.expect(Scene.selector('.early-parade-ride')).toExist(),
      Scene.click(Scene.role('button', { name: t('earlyOddBalloon') })),
      Scene.expect(sky).not.toExist(),
      Scene.expect(Scene.selector('.early-parade[data-won="true"]')).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('cannot launch empty or skip the release after loading', () => {
    Story.story(update, Story.with(model),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: 'release' })),
      Story.model(model => expect(model.pairs.step).toBe(0)),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: trial.answer[0]! })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model.pairs).toMatchObject({ game: 'oddOneOut', step: 1 })),
      Story.message(Learning.Picked({ ...payload, step: 1, choice: 'release' })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model.pairs).toMatchObject({ game: 'goTogether', step: 0 })),
      Story.Command.expectNone(),
    )
  })
})
