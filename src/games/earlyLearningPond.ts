import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf } from '../i18n'
import type { Message } from './earlyLearning'
import type { EarlyLearningStageProps } from './earlyLearningStage'

const fireflyPaths = [[24, 30], [73, 26], [50, 47], [17, 59], [83, 56], [38, 72], [65, 72]] as const
const lilyPath = [[15, 68], [37, 40], [62, 65], [84, 39], [84, 83], [13, 25], [57, 17]] as const
const honeyRows = [[0, 1], [2, 3, 4], [5, 6]] as const

export const pondStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { game, round, step, trial, history, won, wrong, language, pick } = props
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  const used = new Set(history)
  const actions = (id: string, name: string, finished = false) => [
    h.Key(id), h.Attribute('type', 'button'), h.Attribute('aria-label', name),
    h.Attribute('data-multitouch-revision', `${game}-${round}-${trial.unordered ? 'free' : step}`),
    h.Attribute('data-wrong', String(wrong === id)), h.Disabled(finished || won), h.OnClick(pick(id)),
  ]
  const position = (x: number, y: number) => h.Style({ '--pond-x': `${x}%`, '--pond-y': `${y}%` })
  const count = (current: number, total: number) => h.div([
    h.Class('early-pond-count'), h.Attribute('role', 'img'),
    h.Attribute('aria-label', tf('earlyLearningProgress', language, number.format(current), number.format(total))),
  ], [
    h.span([h.AriaHidden(true)], [number.format(current)]),
    h.span([h.AriaHidden(true)], ['/']),
    h.span([h.AriaHidden(true)], [number.format(total)]),
  ])
  const reeds = () => h.svg([
    h.Class('early-pond-reeds'), h.ViewBox('0 0 160 135'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [
    h.path([h.D('M24 137 Q25 66 11 29 M43 135 Q40 76 55 51 M73 135 Q77 75 75 14 M110 136 Q109 92 125 65 M143 136 Q143 95 153 81'),
      h.Attribute('fill', 'none'), h.Attribute('stroke', 'currentColor'), h.Attribute('stroke-width', '3'), h.Attribute('stroke-linecap', 'round')], []),
    h.path([h.D('M25 111Q-1 106 5 62Q31 79 25 111M43 112Q37 84 64 70Q64 98 43 112M76 96Q62 65 89 47Q94 78 76 96M109 123Q100 109 90 81Q119 91 109 123M140 126Q130 109 134 88Q155 111 140 126'),
      h.Attribute('fill', 'currentColor')], []),
    h.path([h.D('M15 42 Q11 30 8 21 M54 58Q56 53 59 47 M75 26L74 11'), h.Attribute('fill', 'none'),
      h.Attribute('stroke', 'var(--pond-reed-tip)'), h.Attribute('stroke-width', '8'), h.Attribute('stroke-linecap', 'round')], []),
  ])
  const strawberry = (id: string, draggable = false) => h.span([
    h.Class('early-pond-strawberry'), h.Key(id), h.AriaHidden(true),
    ...(draggable ? [h.Attribute('data-early-drag', 'strawberry')] : []),
  ], [])
  const ladybirds = (quantity: number) => Array.from({ length: quantity }, (_, index) => h.span([
    h.Class('early-pond-ladybird'), h.Key(String(index)), h.AriaHidden(true),
  ], []))

  const contents = () => {
    switch (game) {
      case 'fireflyCount':
        return [
          reeds(), count(step, trial.answer.length),
          ...trial.choices.map(({ id, picture }, index) => {
            const [x, y] = fireflyPaths[index]!
            const lit = used.has(id)
            return h.button([
              ...actions(id, props.label(picture), lit), h.Class('early-pond-firefly'),
              position(round % 2 === 0 ? x : 100 - x, y), h.Attribute('aria-pressed', String(lit)),
            ], [h.span([h.Class('early-pond-firefly-light'), h.AriaHidden(true)], [])])
          }),
        ]
      case 'snackPlates': {
        const portions = trial.scene[0]?.count ?? 1
        return [
          count(step, trial.answer.length),
          h.div([h.Class('early-pond-basket'), h.AriaHidden(true)],
            Array.from({ length: Math.min(5, trial.answer.length - step) }, (_, index) => strawberry(String(step + index), true))),
          h.div([h.Class('early-pond-plates')], trial.choices.map(({ id, picture }) => {
            const served = history.filter(plate => plate === id).length
            const full = served === portions
            return h.button([
              ...actions(id, tf('earlyLearningFilled', language, number.format(served), number.format(portions)), full),
              h.Class('early-pond-plate'), h.Attribute('aria-pressed', String(full)), h.Attribute('data-early-drop', id),
              h.AriaDescription(props.label(picture)),
            ], Array.from({ length: portions }, (_, index) => index < served
              ? strawberry(String(index))
              : h.span([h.Key(String(index)), h.Class('early-pond-plate-mark'), h.AriaHidden(true)], ['·'])))
          })),
        ]
      }
      case 'fillFrame': {
        const prefilled = trial.scene[0]?.filled ?? 0
        return [
          count(prefilled + step, trial.choices.length),
          h.span([h.Class('early-pond-bee'), h.AriaHidden(true)], []),
          h.div([h.Class('early-pond-honeycomb')], honeyRows.map((row, index) => h.div([
            h.Class('early-pond-honeyrow'), h.Key(String(index)),
          ], row.filter(cell => cell < trial.choices.length).map(cell => {
            const { id, picture } = trial.choices[cell]!
            const filled = !trial.answer.includes(id) || used.has(id)
            return h.button([
              ...actions(id, props.label(picture), filled), h.Class('early-pond-cell'),
              h.Attribute('aria-pressed', String(filled)),
            ], [h.span([h.AriaHidden(true)], [])])
          })))),
        ]
      }
      case 'lilyPadNumbers': {
        const frogPad = trial.choices.findIndex(choice => choice.id === history.at(-1))
        const [frogX, frogY] = lilyPath[frogPad] ?? [11, 86]
        return [
          reeds(),
          ...trial.choices.map(({ id, picture }, index) => {
            const [x, y] = lilyPath[index]!
            const visited = used.has(id)
            return h.button([
              ...actions(id, props.label(picture), visited), h.Class('early-pond-pad'), position(x, y),
              h.Attribute('aria-pressed', String(visited)),
              h.Attribute('data-next', String(id === trial.answer[step] && ((round === 0 && step === 0) || wrong !== null))),
            ], [h.span([h.AriaHidden(true)], [number.format(Number(picture.symbol))])])
          }),
          h.span([h.Class('early-pond-frog'), h.AriaHidden(true), position(frogX, frogY)], [
            h.span([h.Class('early-pond-frog-body'), h.Key(String(step))], []),
          ]),
        ]
      }
      case 'sameAmount': {
        const target = trial.scene[0]?.count ?? 1
        const current = (trial.scene[1]?.count ?? 0) + step
        return [
          h.div([h.Class('early-pond-leaves')], [
            h.div([h.Class('early-pond-leaf'), h.Attribute('role', 'img'),
              h.Attribute('aria-label', tf('earlyLearningPictureCount', language, number.format(target), t('earlyPondLadybird', language))),
            ], [h.span([h.Class('early-pond-leaf-count'), h.AriaHidden(true)], [number.format(target)]), ...ladybirds(target)]),
            h.span([h.Class('early-pond-equals'), h.AriaHidden(true)], [won ? '=' : '↔']),
            h.button([
              ...actions('ladybird', t('earlyPondAddLadybird', language)), h.Class('early-pond-leaf early-pond-leaf-target'),
            ], [h.span([h.Class('early-pond-leaf-count'), h.AriaHidden(true)], [number.format(current)]), ...ladybirds(current),
              ...(!won ? [h.span([h.Class('early-pond-leaf-add'), h.AriaHidden(true)], ['+'])] : [])]),
          ]),
        ]
      }
      default:
        return []
    }
  }

  return h.div([h.Class('early-pond'), h.Attribute('data-pond-scene', game), h.Attribute('dir', 'ltr')], contents())
}
