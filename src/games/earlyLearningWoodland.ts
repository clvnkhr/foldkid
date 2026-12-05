import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf, type StringKey } from '../i18n'
import type { Message } from './earlyLearning'
import { learningGesture } from './earlyLearningGesture'
import { dialDirection } from './earlyLearningMore'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningPicture } from './earlyLearningTypes'
import { isWoodlandSprite, studioFruit, woodlandLandscape, woodlandSprite } from './earlyLearningWoodlandArt'

const buttonRevision = ({ game, round, step, preview }: EarlyLearningStageProps) => `${game}-${round}-${step}-${preview}`
const fruitNames: Readonly<Record<string, StringKey>> = {
  '🍉': 'picnicBasketWatermelon', '🍏': 'picnicBasketApple', '🍓': 'picnicBasketStrawberry',
  '🍌': 'picnicBasketBanana', '🍇': 'picnicBasketGrapes', '🍐': 'picnicBasketPear', '🍊': 'picnicBasketOrange',
}

const feedbackMark = (wrong: boolean, won: boolean) => {
  const h = html<Message>()
  return wrong || won
    ? [h.span([h.Class('woodland-action-mark'), h.AriaHidden(true)], [won ? '✓' : '↶'])]
    : []
}

const hidingLayouts = [
  [[20, 70], [51, 83], [80, 57]],
  [[20, 53], [79, 52], [33, 82], [68, 82]],
  [[21, 51], [77, 52], [16, 81], [50, 84], [84, 81]],
] as const

const bunnyStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, preview, won, wrong, pick, label, history, language } = props
  const layout = hidingLayouts[trial.choices.length - 3] ?? hidingLayouts[0]
  const locale = normalizeLanguage(language)
  const number = new Intl.NumberFormat(locale)
  const peekLabels = trial.preview?.scene.filter(picture => picture.badge).map(label) ?? []
  const progress = tf('earlyLearningProgress', language, number.format(history.length), number.format(trial.answer.length))
  return h.div([h.Class('woodland-field'), h.Attribute('data-woodland', 'bunny')], [
    woodlandLandscape(),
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
      const peeking = hopping || found
      const peekingPicture = trial.preview?.scene[index]
      const [x, y] = layout[index]!
      return h.button([
        h.Class('woodland-spot'), h.Key(id), h.Type('button'),
        h.AriaLabel(label(peeking && peekingPicture ? peekingPicture : picture)),
        h.Attribute('data-multitouch-revision', buttonRevision(props)),
        h.Attribute('data-peeking', String(found)), h.Attribute('data-retry', String(id === wrong)),
        h.Style({ '--woodland-x': `${x}%`, '--woodland-y': `${y}%`, '--woodland-layer': String(index + 1) }),
        h.Disabled(preview || found || won), h.OnClick(pick(id)),
      ], [
        h.span([h.Class('woodland-spot-shadow'), h.AriaHidden(true)], []),
        ...(peeking ? [h.span([
          h.Class('woodland-bunny'), h.AriaHidden(true), h.Attribute('data-hopping', String(hopping)),
          h.Style({ '--woodland-run': `${50 - x}cqw`, '--woodland-delay': `${order * 420}ms` }),
        ], [woodlandSprite('rabbit')])] : []),
        h.span([h.Class('woodland-landmark'), h.AriaHidden(true)], [isWoodlandSprite(id) ? woodlandSprite(id) : String(picture.symbol)]),
        ...feedbackMark(false, found),
      ])
    })),
  ])
}

const homeStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, wrong, label, pick } = props
  const animal = trial.scene[0]!
  const destination = trial.choices.findIndex(choice => choice.id === trial.answer[0])
  const homeX = (destination + .5) / trial.choices.length * 100
  return h.div([h.Class('woodland-field'), h.Attribute('data-woodland', 'home'), h.Attribute('data-won', String(won))], [
    woodlandLandscape(),
    h.div([h.Class('woodland-roaming-animal'), h.Attribute('role', 'img'), h.Attribute('aria-label', label(animal)),
      h.Style({ '--woodland-home': `${homeX}%` }), ...(won ? [] : [h.Attribute('data-early-drag', 'animal')]),
    ], [h.span([h.AriaHidden(true)], [String(animal.symbol)])]),
    h.div([h.Class('woodland-habitats')], trial.choices.map(({ id, picture }) => h.button([
      h.Class('woodland-habitat'), h.Key(id), h.Attribute('type', 'button'), h.Attribute('aria-label', label(picture)),
      h.Attribute('data-habitat', id), h.Attribute('data-retry', String(id === wrong)),
      h.Attribute('data-early-drop', id), h.Attribute('data-multitouch-revision', buttonRevision(props)),
      h.Disabled(won), h.OnClick(pick(id)),
    ], [
      h.span([h.AriaHidden(true)], [isWoodlandSprite(id) ? woodlandSprite(id) : String(picture.symbol)]),
      ...feedbackMark(id === wrong, won && id === trial.answer[0]),
    ]))),
  ])
}

const nightSpots = [[18, 43], [66, 34], [52, 73], [83, 70], [19, 76]] as const

const shadowStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, wrong, label, pick, history, language } = props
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
      return closest ? pick(closest, step) : undefined
    },
  })
  return h.div([h.Class('woodland-night'), h.OnMount({ name: 'earlyLearningFlashlight', f: flashlight })], [
    woodlandLandscape(),
    h.div([h.Class('woodland-night-beam'), h.AriaHidden(true)], []),
    h.div([h.Class('woodland-night-journal'), h.Role('group'), h.AriaLabel(t('earlySafariJournal', language))],
      trial.answer.map((id, index) => h.span([
        h.Key(id), h.Role('img'), h.AriaLabel(label(trial.scene[index]!)), h.Attribute('data-seen', String(history.includes(id))),
      ], [h.span([h.AriaHidden(true)], [String(trial.scene[index]!.symbol)])]))),
    ...trial.choices.map(({ id, picture }, index) => {
      const [x, y] = nightSpots[index]!
      const found = history.includes(id)
      return h.button([
        h.Class('woodland-night-animal'), h.Type('button'), h.Key(id), h.AriaLabel(label(picture)),
        h.Attribute('data-night-animal', id), h.Attribute('data-found', String(found)), h.Attribute('data-retry', String(wrong === id)),
        h.Style({ '--animal-x': `${x}%`, '--animal-y': `${y}%` }), h.Disabled(found || won), h.OnClick(pick(id)),
      ], [h.span([h.AriaHidden(true)], [String(picture.symbol)]), ...feedbackMark(false, found)])
    }),
    h.span([h.Class('woodland-night-torch'), h.AriaHidden(true)], ['🔦']),
  ])
}

const directionArrow = (rotation: number) => {
  const h = html<Message>()
  return h.svg([
    h.Class('picture-studio-needle'), h.ViewBox('0 0 100 100'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
    h.Style({ '--studio-needle-angle': `${rotation}deg` }),
  ], [
    h.path([h.D('M49 12Q50 10 52 13L75 48Q77 53 72 54H60V77Q60 82 55 82H44Q39 82 39 77V54H27Q22 54 25 49Z'), h.Fill('currentColor')], []),
    h.path([h.D('M50 20L33 47M46 59V73'), h.Fill('none'), h.Attribute('stroke', '#fff8e4'),
      h.Attribute('stroke-width', '4'), h.Attribute('stroke-linecap', 'round')], []),
    h.circle([h.Attribute('cx', '50'), h.Attribute('cy', '50'), h.Attribute('r', '4'), h.Fill('#fff8e4')], []),
  ])
}

const turntableStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, label, pick, language, history } = props
  const [target, start, linkedTarget, linkedStart] = trial.scene
  const origin = (start?.rotation ?? 0) / 90
  const current = dialDirection(history, origin)
  const currentPicture = trial.choices.find(choice => choice.id === String(current))?.picture
  const angle = (element: HTMLElement, { x, y }: { x: number; y: number }): number => {
    const rect = element.getBoundingClientRect()
    return (Math.atan2(y - rect.top - rect.height / 2, x - rect.left - rect.width / 2) * 180 / Math.PI + 450) % 360
  }
  const turn = learningGesture<Message>({
    paint: (element, point) => {
      element.setAttribute('data-dial-moving', '')
      element.style.setProperty('--studio-drag-angle', `${angle(element, point)}deg`)
    },
    clear: element => {
      element.removeAttribute('data-dial-moving')
      element.style.removeProperty('--studio-drag-angle')
    },
    release: (element, point, step) => pick(String(Math.round(angle(element, point) / 90) % 4), step),
  })
  return h.div([h.Class('picture-studio'), h.Attribute('data-studio', 'spin'), h.Attribute('data-won', String(won))], [
    h.span([h.Class('picture-studio-confetti'), h.AriaHidden(true)], ['✦']),
    h.div([h.Class('picture-studio-disks')], [
      h.div([h.Class('picture-studio-reference'), h.Role('img'), h.AriaLabel(target ? label(target) : '')],
        [directionArrow(target?.rotation ?? 0)]),
      h.span([h.Class('picture-studio-equals'), h.AriaHidden(true)], [won ? '✓' : '=']),
      h.button([
        h.Class('picture-studio-dial'), h.Type('button'), h.AriaLabel(t('earlySpinTurn', language)),
        h.Attribute('data-multitouch-revision', buttonRevision(props)), h.Disabled(won), h.OnClick(pick('turn')),
        h.OnMount({ name: 'earlyLearningTurntable', f: turn }),
      ], [directionArrow(current * 90), h.span([h.Class('picture-studio-handle'), h.AriaHidden(true)], ['↻'])]),
    ]),
    ...(linkedTarget && linkedStart ? [h.div([h.Class('picture-studio-linked'), h.AriaHidden(true)], [
      h.span([], [directionArrow(linkedTarget.rotation ?? 0)]),
      h.span([], ['⚙']),
      h.span([], [directionArrow((linkedStart.rotation ?? 0) - (current - origin) * 90)]),
    ])] : []),
    h.span([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')],
      [currentPicture ? label(currentPicture) : '']),
  ])
}

const halvesStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, wrong, label, pick, language } = props
  const fruit = trial.scene[0]!
  const fruitLabel = (picture: LearningPicture): string => {
    const name = fruitNames[String(picture.symbol)]
    return name ? t(name, language) : label(picture)
  }
  return h.div([h.Class('picture-studio'), h.Attribute('data-studio', 'halves'), h.Attribute('data-won', String(won))], [
    h.div([h.Class('picture-studio-mat'), h.Attribute('role', 'img'), h.Attribute('aria-label', fruitLabel(fruit)),
      h.Attribute('data-early-drop', ''),
    ], [
      h.span([h.Class('picture-studio-fruit-left'), h.AriaHidden(true)], [studioFruit(String(fruit.symbol))]),
      h.span([h.Class('picture-studio-fruit-right'), h.AriaHidden(true)], [studioFruit(String(fruit.symbol))]),
    ]),
    h.div([h.Class('picture-studio-pieces')], trial.choices.map(({ id, picture }, index) => h.button([
      h.Class('picture-studio-piece'), h.Key(id), h.Attribute('type', 'button'), h.Attribute('aria-label', fruitLabel(picture)),
      h.Attribute('data-early-drag', id), h.Attribute('data-retry', String(id === wrong)),
      h.Attribute('data-placed', String(won && id === trial.answer[0])),
      h.Attribute('data-multitouch-revision', buttonRevision(props)),
      h.Style({ '--studio-paper-tip': `${(index - (trial.choices.length - 1) / 2) * 11}deg` }),
      h.Disabled(won), h.OnClick(pick(id)),
    ], [
      h.span([h.Class('picture-studio-cutout'), h.AriaHidden(true)], [studioFruit(String(picture.symbol))]),
      ...feedbackMark(id === wrong, false),
    ]))),
  ])
}

export const woodlandStage = (props: EarlyLearningStageProps) => {
  switch (props.game) {
    case 'whereBunny': return bunnyStage(props)
    case 'animalHomes': return homeStage(props)
    case 'shadowSafari': return shadowStage(props)
    case 'spinToMatch': return turntableStage(props)
    case 'puzzleHalves': return halvesStage(props)
    default: return null
  }
}
