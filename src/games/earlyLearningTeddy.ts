import { html } from 'foldkit/html'
import { t } from '../i18n'
import type { Message } from './earlyLearning'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import { teddyCareStage } from './earlyLearningTeddyCare'
import { garment, teddyBear, teddyBin, teddyFurniture, teddyPuppet, teddyWindow } from './earlyLearningTeddyArt'
import { basketForItem, baskets, feelings, floorObjects, selectedItem, wardrobeClothes, weatherOptions } from './earlyLearningTeddyPlay'

const outfitLayers = ['umbrella', 'coat', 'dress', 'scarf', 'hat', 'sunglasses']
const rugSpots = [[14, 32], [28, 16], [42, 40], [57, 16], [72, 36], [86, 18]] as const

export const teddyStage = (props: EarlyLearningStageProps) => {
  if (props.game === 'teddyRoutine') return teddyCareStage(props)
  const h = html<Message>()
  const { game, round, step, language, pick, label, history } = props
  const dress = game === 'dressWeather'
  const mirror = game === 'feelingsFaces'
  const tidy = game === 'cleanUpCrew'
  const chosen = history[0]
  const mood = mirror ? feelings.find(option => option.id === chosen) ?? feelings[0]! : undefined
  const outfit = dress ? outfitLayers.filter(id => history.includes(id)) : []
  const weather = dress ? weatherOptions.find(option => option.id === chosen) ?? weatherOptions[0]! : undefined
  const selected = tidy ? selectedItem(history) : undefined
  const allTidy = tidy && floorObjects.every(({ id }) => basketForItem(history, id))
  const revision = `${game}-${round}-${step}`
  const controls = t('earlyLearningChoices', language)

  const option = (id: string, name: string) => [
    h.Type('button'), h.AriaLabel(name), h.Key(id),
    h.Attribute('data-multitouch-revision', revision), h.OnClick(pick(id)),
  ]
  const bear = h.div([
    h.Class('early-teddy-bear'),
    ...(dress || mirror ? [h.Attribute('data-early-drop', '')] : []),
  ], [
    h.div([h.Class('early-teddy-plush'), h.Role('img'), h.AriaLabel(mood ? label(mood.picture) : t('earlyTeddy', language))], [
      h.div([h.Class('early-teddy-actor'), h.Key(mirror || allTidy ? revision : game),
        h.Attribute('data-mood', step > 0 ? mood?.id ?? (allTidy ? 'happy' : '') : '')], [
        teddyBear(h, mood?.id ?? (outfit.length || allTidy ? 'happy' : 'curious'), outfit),
      ]),
    ]),
    ...(mirror ? [h.button([
      h.Class('early-teddy-hug'), ...option('hug', t('earlyTeddyHug', language)),
    ], [h.span([h.AriaHidden(true)], ['♥'])])] : []),
    ...(mirror && chosen === 'hug' ? [h.span([h.Class('early-teddy-heart'), h.Key(revision), h.AriaHidden(true)], ['♥'])] : []),
    ...(allTidy ? [h.span([h.Class('early-teddy-heart'), h.Key(revision), h.AriaHidden(true)], ['✧  ✦  ✧'])] : []),
  ])

  const wardrobe = h.div([h.Class('early-teddy-wardrobe'), h.Role('group'), h.AriaLabel(controls)], wardrobeClothes.map(({ id, picture }) => h.button([
    h.Class('early-teddy-garment'), ...option(id, label(picture)), h.Attribute('data-early-drag', id),
    h.AriaPressed(String(outfit.includes(id))), h.Attribute('data-worn', String(outfit.includes(id))),
  ], [h.span([h.Class('early-teddy-hook'), h.AriaHidden(true)], ['⌁']), garment(h, id)])))

  const puppets = h.div([h.Class('early-teddy-puppets'), h.Role('group'), h.AriaLabel(controls)], feelings.map(({ id, picture }) => h.button([
    h.Class('early-teddy-puppet'), ...option(id, label(picture)), h.AriaPressed(String(mood?.id === id)),
    h.Attribute('data-early-drag', id),
  ], [teddyPuppet(h, id)])))

  const basketRow = h.div([h.Class('early-teddy-bins'), h.Role('group'), h.AriaLabel(controls)], baskets.map(({ id, picture }) => {
    const collected = floorObjects.filter(item => basketForItem(history, item.id) === id)
    return h.button([h.Class('early-teddy-bin'), ...option(id, label(picture)), h.Attribute('data-early-drop-pair', id),
      h.Attribute('data-tidy-ready', String(Boolean(selected))),
    ], [
      h.div([h.Class('early-teddy-bin-keeps'), h.AriaHidden(true)], collected.map(item => h.span([h.Key(item.id)], [String(item.picture.symbol)]))),
      teddyBin(h, id),
      h.span([h.Class('early-teddy-bin-label'), h.AriaHidden(true)], [String(picture.symbol)]),
    ])
  }))

  const objects = h.div([h.Class('early-teddy-floor-items')], floorObjects.flatMap(({ id, picture }, index) => {
    const [x, y] = rugSpots[index]!
    return basketForItem(history, id) ? [] : [h.button([
      h.Class('early-teddy-loose'), ...option(id, label(picture)), h.Attribute('data-early-drag', id),
      h.AriaPressed(String(selected === id)), h.Style({ '--toy-x': `${x}%`, '--toy-y': `${y}%` }),
    ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])]
  }))

  return h.div([
    h.Class('early-teddy-stage'), h.Attribute('data-activity', dress ? 'dress' : mirror ? 'feelings' : 'cleanup'),
    h.Attribute('dir', 'ltr'),
    h.Attribute('data-tidy', String(allTidy)),
  ], [
    h.div([h.Class('early-teddy-floor'), h.AriaHidden(true)], []),
    h.div([h.Class('early-teddy-rug'), h.AriaHidden(true)], []),
    ...(weather && weather.id !== 'sun' ? [h.div([
      h.Class('early-teddy-weather-play'), h.Attribute('data-weather', weather.id),
      h.Attribute('data-umbrella', String(outfit.includes('umbrella'))), h.AriaHidden(true),
    ], [])] : []),
    weather ? h.button([h.Class('early-teddy-window'), ...option('weather', t('earlyTeddyChangeWeather', language)),
      h.AriaDescription(label(weather.picture)),
    ], [teddyWindow(h, weather.id), h.span([h.Class('early-teddy-window-turn'), h.AriaHidden(true)], ['↻'])]) :
      h.div([h.Class('early-teddy-window'), h.AriaHidden(true)], [teddyWindow(h, 'sun')]),
    h.div([h.Class('early-teddy-sideboard'), h.AriaHidden(true)], [teddyFurniture(h)]),
    h.div([h.Class('early-teddy-bunting'), h.AriaHidden(true)], [h.i([], []), h.i([], []), h.i([], []), h.i([], [])]),
    bear,
    ...(dress ? [wardrobe] : []),
    ...(mirror ? [puppets] : []),
    ...(tidy ? [objects, basketRow] : []),
    h.p([h.Class('early-teddy-accessible'), h.Role('status'), h.AriaLive('polite')], [
      mood ? label(mood.picture) : '',
    ]),
  ])
}
