import { html } from 'foldkit/html'
import { normalizeLanguage, t } from '../i18n'
import type { Message } from './earlyLearning'
import { trainWagons } from './earlyLearningMath'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningTrial } from './earlyLearningTypes'

const buildTower = (round: number, wins: number): LearningTrial => {
  const heights = wins < 2 ? [3 + round % 3] : [2 + round % 3, 2 + (round + 1) % 3]
  const choices = heights.flatMap((height, platform) => Array.from({ length: height }, (_, index) => ({
    id: `${platform * 5 + index}:${platform}`, picture: { symbol: '■', label: 'earlyTowerBlock' as const },
  })))
  return {
    prompt: heights.length === 1 ? 'earlyWorkshopStack' : 'earlyWorkshopTowers',
    scene: heights.map(count => ({ symbol: '■', label: 'earlyTowerBlock', count })),
    choices: choices.map((_, index) => choices[(index + round) % choices.length]!),
    answer: choices.map(choice => choice.id), unordered: true,
  }
}

const layBridge = (round: number, wins: number): LearningTrial => {
  const length = 3 + round % (wins < 2 ? 2 : 4)
  const choices = Array.from({ length }, (_, index) => ({
    id: String(index), picture: { symbol: '🪵', label: 'earlyBridgeBoard' as const },
  }))
  return { prompt: 'earlyWorkshopBridge', scene: [], choices, answer: choices.map(choice => choice.id), unordered: true }
}

export const workshopTrials = { towerBuilders: buildTower, bridgeBuilder: layBridge }

const crane = (step: number) => {
  const h = html<Message>()
  return h.svg([
    h.Class('early-workshop-crane'), h.ViewBox('0 0 210 188'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [
    h.ellipse([h.Cx('149'), h.Cy('177'), h.Attribute('rx', '59'), h.Attribute('ry', '8'), h.Fill('#50625950')], []),
    h.path([h.D('M131 148V40h31v108zM21 28h166v25H21zM138 28l9-19 9 19z'), h.Fill('#ffdb7a'), h.Stroke('#68483b'), h.StrokeWidth('4'), h.StrokeLinejoin('round')], []),
    h.path([h.D('m31 51 21-21 21 21 21-21 21 21 21-21 21 21 21-21M135 56l24 22-24 21 24 22-24 21'), h.Fill('none'), h.Stroke('#b36b48'), h.StrokeWidth('3'), h.StrokeLinejoin('round')], []),
    h.path([h.D('M17 24h17v31H17zM175 24h20v33h-20z'), h.Fill('#ed8e67'), h.Stroke('#68483b'), h.StrokeWidth('3'), h.StrokeLinejoin('round')], []),
    h.path([h.D('M100 146h25v-13h39l13 13h20v23h-97z'), h.Fill('#ee9363'), h.Stroke('#68483b'), h.StrokeWidth('4'), h.StrokeLinejoin('round')], []),
    h.path([h.D('M132 137h25l9 9h-34z'), h.Fill('#e3f8f6'), h.Stroke('#5e6e68'), h.StrokeWidth('2'), h.StrokeLinejoin('round')], []),
    ...[114, 145, 180].map(x => h.g([h.Key(String(x))], [
      h.circle([h.Cx(String(x)), h.Cy('170'), h.R('11'), h.Fill('#574846')], []),
      h.circle([h.Cx(String(x)), h.Cy('170'), h.R('4'), h.Fill('#eac489')], []),
    ])),
    h.g([h.Class('early-workshop-hook'), h.Key(String(step))], [
      h.path([h.D('M54 55v48m0 0v5a6 6 0 1 1-6 6'), h.Fill('none'), h.Stroke('#56464b'), h.StrokeWidth('3.5'), h.StrokeLinecap('round')], []),
      h.rect([h.X('44'), h.Y('97'), h.Width('20'), h.Height('9'), h.Attribute('rx', '3'), h.Fill('#ed8e67'), h.Stroke('#68483b'), h.StrokeWidth('2')], []),
    ]),
  ])
}

const toneFor = (source: string, platform: string, multiple: boolean): string =>
  multiple ? platform === '0' ? '3' : '1' : String(Number(source) % 4)

const tower = ({ trial, won, step, language, label, pick, history }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const multiple = trial.scene.length > 1
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  const placed = new Set(history)
  const platform = (index: number) => {
    const filled = history.filter(id => id.endsWith(`:${index}`))
    const count = trial.scene[index]?.count ?? 0
    return h.div([
      h.Class('early-workshop-platform'), h.Key(String(index)), h.Role('img'),
      ...(filled.length === count ? [] : [h.Attribute('data-early-drop-pair', String(index))]),
      h.Attribute('data-platform', String(index)), h.Attribute('data-full', String(filled.length === count)),
      h.AriaLabel(label({ symbol: '■', style: 'frame', count, filled: filled.length })),
    ], [
      h.div([h.Class('early-workshop-scaffold'), h.AriaHidden(true)], Array.from({ length: count }, (_, slot) => {
        const source = filled[slot]?.split(':')[0]
        return h.i([
          h.Class('early-workshop-block'), h.Key(String(slot)), h.Attribute('data-solid', String(source !== undefined)),
          h.Attribute('data-color', toneFor(source ?? '0', String(index), multiple)),
          h.Attribute('data-new', String(step > 0 && filled[slot] === history.at(-1))),
        ], [])
      })),
      h.span([h.Class('early-workshop-footing'), h.AriaHidden(true)], [number.format(count)]),
    ])
  }
  return h.div([h.Class('early-workshop early-workshop-yard'), h.Attribute('data-twin', String(multiple))], [
    h.div([h.Class('early-workshop-cloud'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-site')], [
      h.div([h.Class('early-workshop-platforms'), h.Role('group'), h.AriaLabel(t('earlyWorkshopFoundation', language))], trial.scene.map((_, index) => platform(index))),
      crane(step),
    ]),
    h.div([h.Class('early-workshop-pieces'), h.Role('group'), h.AriaLabel(t('earlyTowerBlock', language))], trial.choices.map(({ id, picture }) => {
      const [source, target] = id.split(':') as [string, string]
      const used = placed.has(id)
      return h.button([
        h.Class('early-workshop-block early-workshop-cargo'), h.Key(id), h.Type('button'), h.AriaLabel(label(picture)),
        h.Attribute('data-color', toneFor(source, target, multiple)), h.Attribute('data-carried', String(used)),
        h.Attribute('data-early-drag', source), h.Attribute('data-early-drag-required', ''),
        h.Disabled(won || used), h.OnClick(pick(id)),
      ], [h.span([h.AriaHidden(true)], ['◆'])])
    })),
  ])
}

const bridge = ({ trial, history, language, label, pick }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const used = new Set(history)
  const open = trial.choices.find(choice => !used.has(choice.id))
  const clearLength = open ? Number(open.id) : trial.choices.length
  return h.div([h.Class('early-workshop early-workshop-river')], [
    h.div([h.Class('early-workshop-bank'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-bank'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-turtle'), h.AriaHidden(true), h.Style({ '--turtle-distance': `${clearLength * 76 / trial.choices.length}%` })], [
      h.svg([h.ViewBox('0 0 90 62'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.ellipse([h.Cx('42'), h.Cy('51'), h.Attribute('rx', '35'), h.Attribute('ry', '5'), h.Fill('#196058'), h.Opacity('.25')], []),
        h.path([h.D('M65 37Q70 18 81 25Q93 34 82 44L68 44M22 39l-7 13h14l4-9m14-1 3 10h13l-4-12M17 39 5 43l12 2'), h.Fill('#9bbd5c')], []),
        h.path([h.D('M14 40C16 6 64 7 71 39Q48 52 14 40Z'), h.Fill('#347968')], []),
        h.path([h.D('M27 31 35 20l15 2 7 12-9 8-16-3zM17 37l10-6m30 3 12 1'), h.Fill('none'), h.Stroke('#a2cf87'), h.StrokeWidth('2.5')], []),
        h.circle([h.Cx('81'), h.Cy('32'), h.R('2.5'), h.Fill('#182a28')], []),
      ]),
    ]),
    h.div([h.Class('early-workshop-spans'), h.Role('group'), h.AriaLabel(label({ symbol: '🪵', label: 'earlyBridgeTile' }))],
      trial.choices.map(({ id, picture }) => h.span([
        h.Class('early-workshop-plank'), h.Key(id), h.Role('img'), h.AriaLabel(label(picture)),
        ...(used.has(id) ? [] : [h.Attribute('data-early-drop', id)]), h.Attribute('data-laid', String(used.has(id))),
      ], []))),
    ...(open ? [h.button([
      h.Class('early-workshop-supply'), h.Key(open.id), h.Type('button'), h.AriaLabel(label(open.picture)),
      h.Attribute('data-early-drag', open.id), h.Attribute('data-early-drag-required', ''), h.OnClick(pick(open.id)),
    ], [h.span([h.AriaHidden(true)], [new Intl.NumberFormat(normalizeLanguage(language)).format(trial.choices.length - history.length)])])] : []),
  ])
}

const train = ({ trial, won, history, round, wrong, label, pick }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const wagons = trainWagons(round)
  const fitted = new Map(history.map(entry => {
    const [wagon, slot] = entry.split(':')
    return [Number(slot), Number(wagon)] as const
  }))
  const stock = [...wagons.keys()].sort((left, right) => (left + round) % wagons.length - (right + round) % wagons.length)
  const wrongWagon = wrong?.split(':')[0]
  return h.div([h.Class('early-workshop early-workshop-railway'), h.Attribute('data-rolling', String(won))], [
    h.div([h.Class('early-workshop-cloud'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-track'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-train'), h.Role('group'), h.AriaLabel(label(trial.scene[0]!))], [
      h.span([h.Class('early-workshop-engine'), h.AriaHidden(true)], []),
      ...trial.scene.slice(1).map((picture, index) => {
        const fill = fitted.get(index)
        const current = fill === undefined ? picture : wagons[fill]!
        const gap = current.symbol === ''
        return h.span([
          h.Class('early-workshop-carriage'), h.Key(String(index)), h.Role('img'), h.AriaLabel(label(current)),
          h.Attribute('data-color', String(wagons.findIndex(wagon => wagon.symbol === current.symbol))),
          h.Attribute('data-gap', String(gap)), h.Attribute('data-new', String(fill !== undefined && history.at(-1) === `${fill}:${index}`)),
          ...(gap ? [h.Attribute('data-early-drop', ''), h.Attribute('data-early-drop-pair', String(index))] : []),
        ], [h.span([h.AriaHidden(true)], [String(current.symbol)])])
      }),
    ]),
    h.div([h.Class('early-workshop-wagons')], stock.map(index => {
      const picture = wagons[index]!
      const destinations = trial.choices.filter(choice => choice.id.startsWith(`${index}:`) && !fitted.has(Number(choice.id.split(':')[1])))
      const keyboardChoice = destinations.find(choice => trial.answer.includes(choice.id)) ?? destinations[0]
      return h.button([
        h.Class('early-workshop-carriage'), h.Key(String(index)), h.Type('button'), h.AriaLabel(label(picture)),
        h.Attribute('data-color', String(index)), h.Attribute('data-early-drag', String(index)), h.Attribute('data-early-drag-required', ''),
        h.Attribute('data-early-retry', String(wrongWagon === String(index))), h.Disabled(won), h.OnClick(pick(keyboardChoice?.id ?? '')),
      ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
    })),
  ])
}

export const workshopStage = (props: EarlyLearningStageProps) => {
  switch (props.game) {
    case 'towerBuilders': return tower(props)
    case 'bridgeBuilder': return bridge(props)
    default: return train(props)
  }
}
