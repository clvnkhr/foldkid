import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf, type StringKey } from '../i18n'
import type { Message } from './earlyLearning'
import { learningGesture } from './earlyLearningGesture'
import { dialDirections, fruitBoard } from './earlyLearningMore'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningPicture } from './earlyLearningTypes'
import { studioFruit } from './earlyLearningWoodlandArt'

const buttonRevision = ({ game, round, step }: EarlyLearningStageProps) => [game, round, step].join('-')

const fruitNames: Readonly<Record<string, StringKey>> = {
  '🍉': 'picnicBasketWatermelon', '🍏': 'picnicBasketApple', '🍓': 'picnicBasketStrawberry',
  '🍌': 'picnicBasketBanana', '🍇': 'picnicBasketGrapes', '🍐': 'picnicBasketPear', '🍊': 'picnicBasketOrange',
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
  const { trial, won, failed, label, pick, language, history } = props
  const [target, start, linkedTarget, linkedStart] = trial.scene
  const origin = (start?.rotation ?? 0) / 90
  const [current, linkedAngle] = dialDirections(history, origin, (linkedStart?.rotation ?? 0) / 90)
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
        h.Attribute('data-multitouch-revision', buttonRevision(props)), h.Disabled(won || failed === true), h.OnClick(pick('turn')),
        h.OnMount({ name: 'earlyLearningTurntable', f: turn }),
      ], [directionArrow(current * 90), h.span([h.Class('picture-studio-handle'), h.AriaHidden(true)], ['↻'])]),
    ]),
    ...(linkedTarget && linkedStart ? [h.div([h.Class('picture-studio-linked')], [
      h.span([h.Role('img'), h.AriaLabel(label(linkedTarget))], [directionArrow(linkedTarget.rotation ?? 0)]),
      h.span([h.AriaHidden(true)], ['⚙']),
      h.button([
        h.Type('button'), h.AriaLabel(t('earlySpinTurn', language)), h.OnClick(pick('linked')), h.Disabled(won || failed === true),
        h.AriaDescription(label(trial.choices[linkedAngle]!.picture)),
      ], [directionArrow(linkedAngle * 90)]),
    ])] : []),
    h.button([
      h.Class('picture-studio-check'), h.Type('button'), h.AriaLabel(t('earlyPondCheck', language)), h.OnClick(pick('check')),
      h.Disabled(won || failed === true),
    ], [h.span([h.AriaHidden(true)], ['✓'])]),
    h.span([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')],
      [currentPicture ? label(currentPicture) : '']),
  ])
}

const halvesStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { trial, won, failed, history, label, pick, language } = props
  const { placed, selected, misses } = fruitBoard(history)
  const pieces = trial.choices.filter(choice => choice.id.startsWith('select:'))
  const numeral = new Intl.NumberFormat(normalizeLanguage(language))
  const fruitLabel = (picture: LearningPicture): string => {
    const name = fruitNames[String(picture.symbol)]
    return name ? t(name, language) : label(picture)
  }
  return h.div([h.Class('picture-studio'), h.Attribute('data-studio', 'halves'), h.Attribute('data-won', String(won))], [
    h.div([h.Class('picture-studio-lives'), h.Role('img'), h.AriaLabel(tf('earlyLearningProgress', language,
      numeral.format(2 - misses), numeral.format(2)))], [h.span([h.AriaHidden(true)], ['♥'.repeat(2 - misses) + '♡'.repeat(misses)])]),
    h.div([h.Class('picture-studio-mats')], trial.scene.map((fruit, slot) => {
      const fitted = placed.has(trial.answer[slot]!)
      const attrs = [
        h.Class('picture-studio-mat'), h.Key(String(slot)), h.AriaLabel(fruitLabel(fruit)),
        h.Attribute('data-fitted', String(fitted)), h.Attribute('data-early-drop-pair', String(slot)),
      ]
      const contents = [
        h.span([h.Class('picture-studio-fruit-left'), h.AriaHidden(true)], [studioFruit(String(fruit.symbol))]),
        h.span([h.Class('picture-studio-fruit-right'), h.AriaHidden(true)], [studioFruit(String(fruit.symbol))]),
      ]
      return selected !== undefined && !fitted && !failed
        ? h.button([...attrs, h.Type('button'), h.OnClick(pick(`${selected}:${slot}`))], contents)
        : h.div([...attrs, h.Role('img')], contents)
    })),
    h.div([h.Class('picture-studio-pieces')], pieces.map(({ id, picture }, index) => {
      const fitted = [...placed].some(choice => choice.startsWith(`${index}:`))
      return h.button([
        h.Class('picture-studio-piece'), h.Key(id), h.Type('button'), h.AriaLabel(fruitLabel(picture)),
        h.Attribute('data-early-drag', String(index)), h.AriaPressed(String(selected === String(index))),
        h.Attribute('data-retry', String(history.at(-1)?.startsWith(`miss:${index}:`) ?? false)),
        h.Attribute('data-placed', String(fitted)), h.Attribute('data-multitouch-revision', buttonRevision(props)),
        h.Style({ '--studio-paper-tip': `${(index - (pieces.length - 1) / 2) * 8}deg` }),
        h.Disabled(won || fitted || failed === true), h.OnClick(pick(id)),
      ], [h.span([h.Class('picture-studio-cutout'), h.AriaHidden(true)], [studioFruit(String(picture.symbol))])])
    })),
  ])
}

export const studioStage = (props: EarlyLearningStageProps) => props.game === 'spinToMatch' ? turntableStage(props) : halvesStage(props)
