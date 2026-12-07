import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'
import { t } from '../i18n'
import * as Learning from './earlyLearning'
import type { EarlyLearningGame } from './earlyLearningCatalogue'
import { teddyStage } from './earlyLearningTeddy'
import { readTeddyCare } from './earlyLearningTeddyCareDomain'
import { teddyGuests } from './earlyLearningTeddyPlay'

const room = 'teddy'
const payload = { room, round: 0 } as const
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
      ...current, round: current.turn, trial, won: Boolean(trial.achieved?.(current.history)), language: 'en', muted: true,
      label: picture => picture.label ? t(picture.label) : String(picture.symbol),
      pick: choice => Learning.Picked({ ...payload, step: current.step, choice }), ready: Learning.Ready(payload),
    })
  },
}

const choose = (step: number, choice: string) => Story.message(Learning.Picked({ ...payload, step, choice }))
const button = (key: Parameters<typeof t>[0]) => Scene.role('button', { name: t(key) })
const status = Scene.role('status')

describe('Teddy’s House challenges', () => {
  it('tries an outfit in the chosen weather and lets Teddy change before trying again', () => {
    const outdoors = button('earlyTeddyGoOutside')
    const wardrobe = (id: string) => Scene.selector(`[data-garment="${id}"]`)
    Scene.scene(scene, Scene.with(initial('dressWeather')),
      Scene.click(button('earlyWeatherSunglasses')),
      Scene.click(button('earlyTeddyChangeWeather')),
      Scene.expect(Scene.selector('.early-teddy-rain')).toExist(),
      Scene.click(outdoors),
      Scene.expect(status).toHaveText(t('earlyTeddyWet')),
      Scene.expect(Scene.selector('.early-teddy-stage[data-outdoors="false"]')).toExist(),
      Scene.click(button('earlyWeatherUmbrella')),
      Scene.expect(wardrobe('sunglasses')).toExist(),
      Scene.expect(wardrobe('umbrella')).toExist(),
      Scene.click(outdoors),
      Scene.expect(Scene.selector('.early-teddy-stage[data-outdoors="true"]')).toExist(),
      Scene.expect(outdoors).toBeDisabled(),
      Scene.Command.expectNone(),
    )
  })

  it('checks both cold-weather layers and starts a fresh outfit after a win', () => {
    Story.story(scene.update, Story.with(initial('dressWeather')),
      choose(0, 'weather'),
      choose(1, 'weather'),
      choose(2, 'coat'),
      choose(3, 'outdoors'),
      Story.model(model => expect(model.teddy).toMatchObject({ wrong: 'outdoors', history: ['snow', 'coat'] })),
      choose(3, 'scarf'),
      choose(4, 'outdoors'),
      choose(5, 'coat'),
      Story.model(model => expect(model.teddy).toMatchObject({ wrong: null, history: ['snow', 'coat', 'scarf', 'outdoors'] })),
      Story.message(Learning.Next(payload)),
      Story.model(model => expect(model.teddy).toMatchObject({ game: 'dressWeather', round: 1, turn: 1, history: [] })),
      Story.Command.expectNone(),
    )
  })

  it('shows Teddy’s unmet needs, allows room hopping, and keeps Teddy asleep on success', () => {
    const doze = button('earlyTeddyTrySleep')
    Scene.scene(scene, Scene.with(initial('teddyRoutine')),
      Scene.click(button('earlyTeddyBedRoom')),
      Scene.click(doze),
      Scene.expect(status).toHaveText(t('earlyTeddyStillHungry')),
      Scene.click(button('earlyTeddyBlanket')),
      Scene.click(button('earlyTeddyLamp')),
      Scene.click(Scene.selector('button[data-star="one"]')),
      Scene.click(Scene.selector('button[data-star="two"]')),
      Scene.expect(Scene.selector('.early-teddy-care-stars line')).toExist(),
      Scene.click(button('earlyTeddyBreakfastRoom')),
      Scene.click(button('earlyTeddyWaffle')),
      Scene.click(button('picnicBasketStrawberry')),
      Scene.expect(button('picnicBasketApple')).toBeDisabled(),
      Scene.click(button('earlyTeddyBedRoom')),
      Scene.click(doze),
      Scene.expect(status).toHaveText(t('earlyTeddyStillDirty')),
      Scene.click(button('earlyTeddyBathRoom')),
      Scene.click(Scene.selector('button[data-stain="paw"]')),
      Scene.click(Scene.selector('button[data-stain="right"]')),
      Scene.click(button('earlyTeddySponge')),
      Scene.expect(Scene.selector('.early-teddy-care-stain')).not.toExist(),
      Scene.click(button('earlyTeddyBedRoom')),
      Scene.click(doze),
      Scene.expect(status).toHaveText(t('earlyTeddyAsleep')),
      Scene.expect(Scene.selector('.early-teddy-care[data-asleep="true"]')).toExist(),
      Scene.expect(doze).toBeDisabled(),
      Scene.Command.expectNone(),
    )
  })

  it('cleans only real stains and lets a meal make Teddy dirty again', () => {
    Story.story(scene.update, Story.with(initial('teddyRoutine')),
      choose(0, 'soap:left'),
      choose(0, 'wash'),
      choose(1, 'soap:right'),
      choose(1, 'soap:left'),
      Story.model(model => expect(readTeddyCare(model.teddy.history, 0).dirty).toEqual([])),
      choose(2, 'breakfast'),
      choose(3, 'apple'),
      choose(3, 'apple'),
      choose(3, 'strawberry'),
      choose(5, 'wash'),
      Story.model(model => expect(readTeddyCare(model.teddy.history, 0)).toMatchObject({
        room: 'wash', dirty: ['left', 'right'], fed: ['apple', 'strawberry'],
      })),
      Story.Command.expectNone(),
    )
  })

  it('keeps a misplaced toy on the rug and accepts it when put in the toy basket', () => {
    const train = button('earlyTeddyTrain')
    const clothes = button('earlyClothesBin')
    Scene.scene(scene, Scene.with(initial('cleanUpCrew')),
      Scene.click(train),
      Scene.click(clothes),
      Scene.expect(status).toHaveText(t('earlyTeddyWrongBasket')),
      Scene.expect(train).toExist(),
      Scene.expect(Scene.selector('[data-early-drop-pair="clothes"][data-early-retry="true"]')).toExist(),
      Scene.click(button('earlyToyBin')),
      Scene.expect(Scene.selector('[data-early-drop-pair="toys"] .early-teddy-bin-keeps')).toHaveText('🚂'),
      Scene.expect(train).not.toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('sorts all six items in any order and only celebrates once', () => {
    const update = (model: Learning.Model, message: Learning.Message) => Learning.update(model, message, 'en', false, {})
    const celebration = { name: 'EarlyLearningCelebrate', effect: Effect.succeed(Learning.SoundPlayed()) }
    Story.story(update, Story.with(initial('cleanUpCrew')),
      choose(0, 'train:clothes'),
      Story.model(model => expect(model.teddy).toMatchObject({ step: 0, history: [], wrong: 'train:clothes' })),
      choose(0, 'train:toys'),
      choose(0, 'cup:dishes'),
      choose(0, 'mitten:clothes'),
      choose(0, 'train:toys'),
      choose(3, 'puzzle:toys'),
      choose(4, 'spoon:dishes'),
      choose(5, 'sock:clothes'),
      Story.Command.expectExact(celebration),
      Story.Command.resolve(celebration, Learning.SoundPlayed()),
      choose(6, 'sock'),
      Story.model(model => expect(model.teddy).toMatchObject({ step: 6, wrong: null })),
      Story.Command.expectNone(),
    )
  })

  it('lets the player match either bear first and keeps wrong puppets available', () => {
    Scene.scene(scene, Scene.with(initial('feelingsFaces')),
      Scene.click(Scene.selector('button[data-early-drop-pair="seat-1"]')),
      Scene.click(Scene.selector('button[data-early-drag="happy"]')),
      Scene.expect(status).toHaveText(t('earlyLearningTryAgain')),
      Scene.expect(Scene.selector('button[data-early-drop-pair="seat-1"][data-early-retry="true"]')).toExist(),
      Scene.click(Scene.selector('button[data-early-drag="sad"]')),
      Scene.expect(Scene.selector('button[data-early-drop-pair="seat-1"][data-matched="true"]')).toExist(),
      Scene.click(Scene.selector('button[data-early-drag="happy"]')),
      Scene.expect(Scene.selector('button[data-early-drop-pair="seat-0"][data-matched="true"]')).toExist(),
      Scene.expect(Scene.selector('button[data-early-drag="happy"]')).toBeDisabled(),
      Scene.Command.expectNone(),
    )
  })

  it('starts with two guests and increases to three with different expressions', () => {
    expect(teddyGuests(0).map(guest => guest.mood.id)).toEqual(['happy', 'sad'])
    expect(teddyGuests(1).map(guest => guest.mood.id)).toEqual(['surprised', 'angry'])
    expect(teddyGuests(2).map(guest => guest.mood.id)).toEqual(['angry', 'happy', 'surprised'])
  })

  it('keeps an unfinished outfit while another activity is open', () => {
    Story.story(scene.update, Story.with(initial('dressWeather')),
      choose(0, 'scarf'),
      Story.message(Learning.Switched({ room, round: 0, game: 'feelingsFaces' })),
      Story.message(Learning.Picked({ room, round: 1, step: 0, choice: 'happy' })),
      Story.message(Learning.Switched({ room, round: 1, game: 'dressWeather' })),
      Story.model(model => expect(model.teddy).toMatchObject({ game: 'dressWeather', history: ['scarf'] })),
      Story.Command.expectNone(),
    )
  })
})
