import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf } from '../i18n'
import type { Message } from './earlyLearning'
import { scanSighting } from './earlyLearningDiscovery'
import { learningGesture } from './earlyLearningGesture'
import { missedGuess, missLimit, missesLeft, placeMatch, selectedMatch, selectedSlot, selectMatch } from './earlyLearningGuessing'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import { isWoodlandSprite, woodlandLandscape, woodlandSprite } from './earlyLearningWoodlandArt'

const buttonRevision = ({ game, round, step, preview }: EarlyLearningStageProps) => `${game}-${round}-${step}-${preview}`
const feedbackMark = (wrong: boolean, won: boolean) => {
  const h = html<Message>()
  return wrong || won
    ? [h.span([h.Class('woodland-action-mark'), h.AriaHidden(true)], [won ? '✓' : '↶'])]
    : []
}

const woodlandChances = (history: readonly string[], language: string, icon: string, search: boolean) => {
  const h = html<Message>()
  const left = missesLeft(history)
  return h.div([
    h.Class('woodland-chances'), h.Role('meter'), h.AriaLabel(t(search ? 'earlySearchChances' : 'earlyMatchingChances', language)),
    h.Attribute('aria-valuemin', '0'), h.Attribute('aria-valuemax', String(missLimit)), h.Attribute('aria-valuenow', String(left)),
  ], Array.from({ length: missLimit }, (_, index) =>
    h.span([h.AriaHidden(true), h.Attribute('data-spent', String(index >= left))], [index >= left ? '×' : icon])))
}

const hidingLayouts = [
  [[20, 70], [51, 83], [80, 57]],
  [[20, 53], [79, 52], [33, 82], [68, 82]],
  [[21, 51], [77, 52], [16, 81], [50, 84], [84, 81]],
] as const

const bunnyStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, preview, won, failed, pick, label, history, language } = props
  const layout = hidingLayouts[trial.choices.length - 3] ?? hidingLayouts[0]
  const locale = normalizeLanguage(language)
  const number = new Intl.NumberFormat(locale)
  const peekLabels = trial.preview?.scene.filter(picture => picture.badge).map(label) ?? []
  const progress = tf('earlyLearningProgress', language,
    number.format(trial.answer.filter(id => history.includes(id)).length), number.format(trial.answer.length))
  return h.div([h.Class('woodland-field'), h.Attribute('data-woodland', 'bunny')], [
    woodlandLandscape(),
    woodlandChances(history, language, '🥕', true),
    h.div([h.Class('woodland-search-progress'), h.Role('img'), h.AriaLabel(progress)],
      trial.answer.map(id => h.span([
        h.Key(id), h.AriaHidden(true), h.Attribute('data-found', String(history.includes(id))),
      ], [woodlandSprite('rabbit')]))),
    h.span([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')],
      [preview ? new Intl.ListFormat(locale).format(peekLabels) : '']),
    h.div([h.Class('woodland-spots'), h.AriaBusy(preview)], trial.choices.map(({ id, picture }, index) => {
      const found = history.includes(id)
      const order = trial.answer.indexOf(id)
      const hopping = preview && order >= 0
      const missed = missedGuess(history, id)
      const peeking = hopping || found || (failed && order >= 0)
      const peekingPicture = trial.preview?.scene[index]
      const [x, y] = layout[index]!
      return h.button([
        h.Class('woodland-spot'), h.Key(id), h.Type('button'),
        h.AriaLabel(label(peeking && peekingPicture ? peekingPicture : picture)),
        h.Attribute('data-multitouch-revision', buttonRevision(props)),
        h.Attribute('data-peeking', String(peeking && !hopping)), h.Attribute('data-retry', String(missed)),
        h.Style({ '--woodland-x': `${x}%`, '--woodland-y': `${y}%`, '--woodland-layer': String(index + 1) }),
        h.Disabled(preview || found || missed || won || Boolean(failed)), h.OnClick(pick(id)),
      ], [
        h.span([h.Class('woodland-spot-shadow'), h.AriaHidden(true)], []),
        ...(peeking ? [h.span([
          h.Class('woodland-bunny'), h.AriaHidden(true), h.Attribute('data-hopping', String(hopping)),
          h.Style({ '--woodland-run': `${50 - x}cqw`, '--woodland-delay': `${order * 420}ms` }),
        ], [woodlandSprite('rabbit')])] : []),
        h.span([h.Class('woodland-landmark'), h.AriaHidden(true)], [isWoodlandSprite(id) ? woodlandSprite(id) : String(picture.symbol)]),
        ...feedbackMark(missed, found),
      ])
    })),
  ])
}

const homeStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, failed, label, pick, language, history } = props
  const selected = selectedMatch(history)
  const aimed = selectedSlot(history)
  const habitats = trial.choices.filter(({ id }) => id.startsWith('place:'))
  const locked = won || Boolean(failed)
  return h.div([h.Class('woodland-field'), h.Attribute('data-woodland', 'home'), h.Attribute('data-won', String(won))], [
    woodlandLandscape(),
    woodlandChances(history, language, '♥', false),
    ...trial.answer.map((match, index) => {
      const [id, home] = match.split(':') as [string, string]
      const homed = history.includes(match)
      const missed = aimed !== undefined && missedGuess(history, `${id}:${aimed}`)
      const position = (index + .5) / trial.answer.length * 100
      const homePosition = 5 + (habitats.findIndex(({ id }) => id === placeMatch(home)) + .5) / habitats.length * 90
      return h.button([
        h.Class('woodland-roaming-animal'), h.Key(id), h.Type('button'), h.AriaLabel(label(trial.scene[index]!)),
        h.AriaPressed(String(selected === id)), h.Attribute('data-homed', String(homed)),
        h.Attribute('data-ready', String(aimed !== undefined && !homed && !locked)), h.Attribute('data-retry', String(missed)),
        h.Style({ '--woodland-animal-x': `${position}%`, '--woodland-home': `${homePosition}%` }),
        ...(homed ? [] : [h.Attribute('data-early-drag', id)]), h.Attribute('data-multitouch-revision', buttonRevision(props)),
        h.Disabled(homed || locked), h.OnClick(pick(selectMatch(id))),
      ], [h.span([h.AriaHidden(true)], [String(trial.scene[index]!.symbol)]), ...feedbackMark(missed, false)])
    }),
    h.div([h.Class('woodland-habitats')], habitats.map(({ id: action, picture }) => {
      const id = action.slice('place:'.length)
      const homed = trial.answer.some(match => match.endsWith(`:${id}`) && history.includes(match))
      const missed = selected !== undefined && missedGuess(history, `${selected}:${id}`)
      return h.button([
        h.Class('woodland-habitat'), h.Key(id), h.Type('button'), h.AriaLabel(label(picture)),
        h.AriaPressed(String(aimed === id)),
        h.Attribute('data-habitat', id), h.Attribute('data-retry', String(missed)),
        h.Attribute('data-ready', String(selected !== undefined && !homed && !locked)),
        h.Attribute('data-early-drop-pair', id), h.Attribute('data-multitouch-revision', buttonRevision(props)),
        h.Disabled(locked || homed), h.OnClick(pick(action)),
      ], [
        h.span([h.AriaHidden(true)], [isWoodlandSprite(id) ? woodlandSprite(id) : String(picture.symbol)]),
        ...feedbackMark(missed, homed),
      ])
    })),
  ])
}

const nightSpots = [[18, 43], [66, 34], [52, 73], [83, 70], [19, 76]] as const

const shadowStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, failed, label, pick, history, language } = props
  const nearAnimals = (element: HTMLElement, point: { x: number; y: number }, radius: number) =>
    [...element.querySelectorAll<HTMLElement>('[data-night-animal]')].map(animal => {
      const rect = animal.getBoundingClientRect()
      return { animal, distance: Math.hypot(rect.x + rect.width / 2 - point.x, rect.y + rect.height / 2 - point.y) }
    }).filter(({ distance }) => distance <= radius).sort((a, b) => a.distance - b.distance)
  const flashlight = learningGesture<Message>({
    followMouse: true,
    paint: (element, { x, y }) => {
      const frame = element.getBoundingClientRect()
      element.style.setProperty('--light-x', `${x - frame.left}px`)
      element.style.setProperty('--light-y', `${y - frame.top}px`)
      for (const animal of element.querySelectorAll('[data-lit]')) animal.removeAttribute('data-lit')
      for (const { animal } of nearAnimals(element, { x, y }, Math.min(89, frame.width / 4))) {
        animal.setAttribute('data-lit', '')
      }
    },
    release: (element, point, step) => {
      const closest = nearAnimals(element, point, Math.min(46, element.clientWidth / 8))
        .find(({ animal }) => !animal.matches(':disabled'))?.animal.dataset.nightAnimal
      return closest ? pick(scanSighting(closest), step) : undefined
    },
  })
  return h.div([h.Class('woodland-night'), h.OnMount({ name: 'earlyLearningFlashlight', f: flashlight })], [
    woodlandLandscape(),
    h.div([h.Class('woodland-night-beam'), h.AriaHidden(true)], []),
    woodlandChances(history, language, '✦', true),
    h.div([h.Class('woodland-night-journal'), h.Role('group'), h.AriaLabel(t('earlySafariJournal', language))],
      trial.answer.map((id, index) => h.span([
        h.Key(id), h.Role('img'), h.AriaLabel(label(trial.scene[index]!)), h.Attribute('data-seen', String(history.includes(id))),
      ], [h.span([h.AriaHidden(true)], [String(trial.scene[index]!.symbol)])]))),
    ...trial.choices.filter(({ id }) => !id.startsWith('scan:')).map(({ id, picture }, index) => {
      const [x, y] = nightSpots[index]!
      const found = history.includes(id)
      const seen = history.includes(scanSighting(id)) || Boolean(failed)
      const missed = missedGuess(history, id)
      return h.button([
        h.Class('woodland-night-animal'), h.Type('button'), h.Key(id), h.AriaLabel(seen ? label(picture) : t('earlySafariShadow', language)),
        h.Attribute('data-night-animal', id), h.Attribute('data-found', String(found)), h.Attribute('data-retry', String(missed)),
        h.Attribute('data-seen', String(seen)), h.Attribute('data-multitouch-revision', buttonRevision(props)),
        h.Style({ '--animal-x': `${x}%`, '--animal-y': `${y}%` }),
        h.Disabled(found || missed || won || Boolean(failed)), h.OnClick(pick(id)),
      ], [h.span([h.AriaHidden(true)], [String(picture.symbol)]), ...feedbackMark(missed, found)])
    }),
    h.span([h.Class('woodland-night-torch'), h.AriaHidden(true)], ['🔦']),
  ])
}

export const woodlandStage = (props: EarlyLearningStageProps) => {
  switch (props.game) {
    case 'whereBunny': return bunnyStage(props)
    case 'animalHomes': return homeStage(props)
    case 'shadowSafari': return shadowStage(props)
    default: return null
  }
}
