import { html } from 'foldkit/html'
import { t } from '../i18n'
import type { Message } from './earlyLearning'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import { teddyCareStage } from './earlyLearningTeddyCare'
import { garment, teddyBear, teddyBin, teddyFurniture, teddyPuppet, teddyWindow } from './earlyLearningTeddyArt'
import {
  basketForItem, baskets, feelings, floorObjects, nextTeddyGuest, selectedItem, teddyFaceMismatch, teddyGuests,
  teddyTidyAttempt, teddyWeather, teddyWeatherProblem, wardrobeClothes,
} from './earlyLearningTeddyPlay'

const outfitLayers = ['umbrella', 'coat', 'dress', 'scarf', 'hat', 'sunglasses']
const rugSpots = [[14, 32], [28, 16], [42, 40], [57, 16], [72, 36], [86, 18]] as const
const weatherReactions = {
  earlyTeddyWet: '💦', earlyTeddyCold: '❄️', earlyTeddyHot: '🥵', earlyTeddyBright: '☀️',
} as const

const feelingsStage = ({ history, wrong, won, round, step, language, label, pick }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const guests = teddyGuests(round)
  const nextGuest = nextTeddyGuest(history, round)
  const mismatch = wrong ? teddyFaceMismatch(history, round, wrong) : undefined
  const pickOption = (id: string, name: string, disabled = won) => [
    h.Type('button'), h.Key(id), h.AriaLabel(name), h.Disabled(disabled),
    h.Attribute('data-multitouch-revision', `faces-${round}-${step}`), h.OnClick(pick(id)),
  ]
  return h.div([h.Class('early-teddy-stage'), h.Attribute('data-activity', 'feelings'), h.Dir('ltr')], [
    h.div([h.Class('early-teddy-floor'), h.AriaHidden(true)], []),
    h.div([h.Class('early-teddy-bunting'), h.AriaHidden(true)], [h.i([], []), h.i([], []), h.i([], []), h.i([], [])]),
    h.div([h.Class('early-teddy-guests'), h.Role('group'), h.AriaLabel(t('earlyTeddyGuests', language))],
      guests.map(({ seat, mood }) => {
        const matched = history.includes(seat)
        return h.button([
          h.Class('early-teddy-guest'), ...pickOption(seat, label(mood.picture), matched || won),
          h.AriaPressed(String(nextGuest?.seat === seat)), h.Attribute('data-early-drop-pair', seat),
          h.Attribute('data-early-retry', String(mismatch === seat)),
          h.Attribute('data-matched', String(matched)),
        ], [
          teddyBear(h, mood.id, []),
          h.span([h.Class('early-teddy-guest-check'), h.AriaHidden(true)], [matched ? '✓' : mismatch === seat ? '↺' : '◇']),
        ])
      })),
    h.div([h.Class('early-teddy-puppets'), h.Role('group'), h.AriaLabel(t('earlyLearningChoices', language))],
      feelings.map(({ id, picture }) => h.button([
        h.Class('early-teddy-puppet'), ...pickOption(id, label(picture)), h.Attribute('data-early-drag', id),
      ], [teddyPuppet(h, id)]))),
    h.p([h.Class('early-teddy-accessible'), h.Role('status'), h.AriaLive('polite')], [
      mismatch ? t('earlyLearningTryAgain', language) : '',
    ]),
  ])
}

export const teddyStage = (props: EarlyLearningStageProps) => {
  if (props.game === 'teddyRoutine') return teddyCareStage(props)
  if (props.game === 'feelingsFaces') return feelingsStage(props)
  const h = html<Message>()
  const { game, round, step, language, pick, label, history, won, wrong } = props
  const dress = game === 'dressWeather'
  const outfit = dress ? outfitLayers.filter(id => history.includes(id)) : []
  const weather = dress ? teddyWeather(history, round) : undefined
  const weatherProblem = dress && wrong === 'outdoors' ? teddyWeatherProblem(history, round) : undefined
  const selected = dress ? undefined : selectedItem(history)
  const wrongPlacement = !dress && wrong ? teddyTidyAttempt(history, wrong) : undefined
  const allTidy = !dress && won
  const revision = `${game}-${round}-${step}`
  const controls = t('earlyLearningChoices', language)

  const option = (id: string, name: string) => [
    h.Type('button'), h.AriaLabel(name), h.Key(id), h.Disabled(won),
    h.Attribute('data-multitouch-revision', revision), h.OnClick(pick(id)),
  ]
  const bear = h.div([
    h.Class('early-teddy-bear'),
    ...(dress ? [h.Attribute('data-early-drop', '')] : []),
  ], [
    h.div([h.Class('early-teddy-plush'), h.Role('img'), h.AriaLabel(t('earlyTeddy', language))], [
      h.div([h.Class('early-teddy-actor'), h.Key(won ? revision : game),
        h.Attribute('data-mood', won ? 'happy' : '')], [
        teddyBear(h, weatherProblem ? 'sad' : won ? 'happy' : 'curious', outfit),
      ]),
    ]),
    ...(weatherProblem ? [h.span([h.Class('early-teddy-reaction'), h.AriaHidden(true)], [weatherReactions[weatherProblem]])] : []),
    ...(won ? [h.span([h.Class('early-teddy-heart'), h.Key(revision), h.AriaHidden(true)], ['✧  ✦  ✧'])] : []),
  ])

  const wardrobe = h.div([h.Class('early-teddy-wardrobe'), h.Role('group'), h.AriaLabel(controls)], wardrobeClothes.map(({ id, picture }) => h.button([
    h.Class('early-teddy-garment'), ...option(id, label(picture)), h.Attribute('data-early-drag', id),
    h.AriaPressed(String(outfit.includes(id))), h.Attribute('data-worn', String(outfit.includes(id))),
  ], [h.span([h.Class('early-teddy-hook'), h.AriaHidden(true)], ['⌁']), garment(h, id)])))

  const basketRow = h.div([h.Class('early-teddy-bins'), h.Role('group'), h.AriaLabel(controls)], baskets.map(({ id, picture }) => {
    const collected = floorObjects.filter(item => basketForItem(history, item.id) === id)
    return h.button([h.Class('early-teddy-bin'), ...option(id, label(picture)), h.Attribute('data-early-drop-pair', id),
      h.Attribute('data-tidy-ready', String(Boolean(selected))),
      h.Attribute('data-early-retry', String(wrongPlacement?.basket === id)),
    ], [
      h.div([h.Class('early-teddy-bin-keeps'), h.AriaHidden(true)], collected.map(item => h.span([h.Key(item.id)], [String(item.picture.symbol)]))),
      teddyBin(h, id),
      h.span([h.Class('early-teddy-bin-label'), h.AriaHidden(true)], [wrongPlacement?.basket === id ? '↺' : String(picture.symbol)]),
    ])
  }))

  const objects = h.div([h.Class('early-teddy-floor-items')], floorObjects.flatMap(({ id, picture }, index) => {
    const [x, y] = rugSpots[(index + round) % rugSpots.length]!
    return basketForItem(history, id) ? [] : [h.button([
      h.Class('early-teddy-loose'), ...option(id, label(picture)), h.Attribute('data-early-drag', id),
      h.AriaPressed(String(selected === id)), h.Style({ '--toy-x': `${x}%`, '--toy-y': `${y}%` }),
    ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])]
  }))

  return h.div([
    h.Class('early-teddy-stage'), h.Attribute('data-activity', dress ? 'dress' : 'cleanup'),
    h.Dir('ltr'), h.Attribute('data-outdoors', String(dress && won)),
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
    ...(dress ? [h.button([h.Class('early-teddy-outside'), ...option('outdoors', t('earlyTeddyGoOutside', language)),
      h.Attribute('data-early-retry', String(Boolean(weatherProblem)))], [h.span([h.AriaHidden(true)], [won ? '✓' : '➜'])])]
      : [h.div([h.Class('early-teddy-sideboard'), h.AriaHidden(true)], [teddyFurniture(h)])]),
    h.div([h.Class('early-teddy-bunting'), h.AriaHidden(true)], [h.i([], []), h.i([], []), h.i([], []), h.i([], [])]),
    bear,
    ...(dress ? [wardrobe] : [objects, basketRow]),
    h.p([h.Class('early-teddy-accessible'), h.Role('status'), h.AriaLive('polite')], [
      weatherProblem ? t(weatherProblem, language) : wrongPlacement ? t('earlyTeddyWrongBasket', language) : '',
    ]),
  ])
}
