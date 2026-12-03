import { Scene, Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import { t } from '../i18n'
import * as Learning from './earlyLearning'
import type { EarlyLearningGame } from './earlyLearningCatalogue'
import { teddyStage } from './earlyLearningTeddy'

const room = 'teddy'
const initial = (game: EarlyLearningGame): Learning.Model => {
  const model = Learning.init()
  return { ...model, teddy: { ...model.teddy, game } }
}
const scene = {
  update: (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', true, {}),
  view: (model: Learning.Model) => {
    const current = model.teddy
    const trial = Learning.trialFor(current.game, current.turn)
    const payload = { room, round: current.round } as const
    return teddyStage({
      ...current, trial, won: false, language: 'en', muted: true,
      label: picture => picture.label ? t(picture.label) : String(picture.symbol),
      pick: choice => Learning.Picked({ ...payload, step: current.step, choice }), ready: Learning.Ready(payload),
    })
  },
}

describe('Teddy’s House free play', () => {
  it('lets the weather and outfit change independently, and remembers the other accessories', () => {
    const glasses = Scene.role('button', { name: t('earlyWeatherSunglasses') })
    const coat = Scene.role('button', { name: t('earlyWeatherCoat') })
    const partyDress = Scene.role('button', { name: t('earlyTeddyPartyDress') })
    const worn = (id: string) => Scene.selector(`[data-garment="${id}"]`)
    Scene.scene(scene, Scene.with(initial('dressWeather')),
      Scene.click(Scene.role('button', { name: t('earlyTeddyChangeWeather') })),
      Scene.expect(Scene.selector('.early-teddy-rain')).toExist(),
      Scene.click(glasses),
      Scene.click(coat),
      Scene.expect(worn('sunglasses')).toExist(),
      Scene.expect(worn('coat')).toExist(),
      Scene.click(partyDress),
      Scene.expect(worn('coat')).not.toExist(),
      Scene.expect(worn('dress')).toExist(),
      Scene.click(glasses),
      Scene.expect(worn('dress')).toExist(),
      Scene.expect(worn('sunglasses')).not.toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('acts out and replays any routine in the selected order', () => {
    const brush = Scene.role('button', { name: t('earlyRoutineBrush') })
    const bed = Scene.role('button', { name: t('earlyRoutineSleep') })
    Scene.scene(scene, Scene.with(initial('teddyRoutine')),
      Scene.click(bed),
      Scene.expect(Scene.selector('.early-teddy-stage[data-zone="bed"]')).toExist(),
      Scene.expect(Scene.role('status')).toHaveText(t('earlyRoutineSleep')),
      Scene.click(brush),
      Scene.expect(Scene.selector('.early-teddy-stage[data-zone="bath"]')).toExist(),
      Scene.click(bed),
      Scene.expect(Scene.role('status')).toHaveText(t('earlyRoutineSleep')),
      Scene.Command.expectNone(),
    )
  })

  it('places any loose object in a chosen basket and can spill it back on the floor', () => {
    const train = Scene.role('button', { name: t('earlyTeddyTrain') })
    const clothes = Scene.role('button', { name: t('earlyClothesBin') })
    Scene.scene(scene, Scene.with(initial('cleanUpCrew')),
      Scene.expect(Scene.selector('.early-teddy-floor-items')).toHaveText('🧦🧩🥄🧤🚂☕'),
      Scene.click(train),
      Scene.click(clothes),
      Scene.expect(Scene.selector('[data-early-drop-pair="clothes"] .early-teddy-bin-keeps')).toHaveText('🚂'),
      Scene.expect(train).not.toExist(),
      Scene.click(clothes),
      Scene.expect(train).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('accepts arbitrary item-to-bin drops, ignores duplicate drags, and has no win transition', () => {
    const payload = { room, round: 0 } as const
    Story.story(scene.update, Story.with(initial('cleanUpCrew')),
      Story.message(Learning.Picked({ ...payload, step: 0, choice: 'spoon:toys' })),
      Story.message(Learning.Picked({ ...payload, step: 1, choice: 'spoon:dishes' })),
      Story.message(Learning.Picked({ ...payload, step: 1, choice: 'unknown:dishes' })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model.teddy).toMatchObject({ step: 1, history: ['spoon:toys'], wrong: null })),
      Story.Command.expectNone(),
    )
  })

  it('changes Teddy’s expression with every puppet and animates a hug', () => {
    const sad = Scene.role('button', { name: t('earlyFeelingSad') })
    const surprised = Scene.role('button', { name: t('earlyFeelingSurprised') })
    Scene.scene(scene, Scene.with(initial('feelingsFaces')),
      Scene.click(sad),
      Scene.expect(Scene.role('status')).toHaveText(t('earlyFeelingSad')),
      Scene.click(surprised),
      Scene.expect(Scene.role('status')).toHaveText(t('earlyFeelingSurprised')),
      Scene.click(Scene.role('button', { name: t('earlyTeddyHug') })),
      Scene.expect(Scene.selector('.early-teddy-heart')).toExist(),
      Scene.expect(Scene.role('status')).toHaveText(t('earlyFeelingHappy')),
      Scene.Command.expectNone(),
    )
  })

  it('keeps the outfit while another activity is open', () => {
    Story.story(scene.update, Story.with(initial('dressWeather')),
      Story.message(Learning.Picked({ room, round: 0, step: 0, choice: 'scarf' })),
      Story.message(Learning.Switched({ room, round: 0, game: 'feelingsFaces' })),
      Story.message(Learning.Picked({ room, round: 1, step: 0, choice: 'surprised' })),
      Story.message(Learning.Switched({ room, round: 1, game: 'dressWeather' })),
      Story.model(model => expect(model.teddy).toMatchObject({ game: 'dressWeather', history: ['scarf'] })),
      Story.Command.expectNone(),
    )
  })
})
