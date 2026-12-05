import { Effect, Stream } from 'effect'
import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf } from '../i18n'
import type { Message } from './earlyLearning'
import { trainRoute, trainState, trainWagons } from './earlyLearningMath'
import { beamWidths, timberFor, timberTrial, timberWidth, yardLanes } from './earlyLearningWorkshopBuild'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import type { LearningTrial } from './earlyLearningTypes'

const layBridge = (round: number, wins: number): LearningTrial => {
  const length = 3 + round % (wins < 2 ? 2 : 4)
  const choices = Array.from({ length }, (_, index) => ({
    id: String(index), picture: { symbol: '🪵', label: 'earlyBridgeBoard' as const },
  }))
  const answer = choices.map(choice => choice.id)
  return {
    prompt: 'earlyWorkshopBridge', scene: [], answer,
    choices: [...choices, { id: 'cross', picture: { symbol: '🐢', label: 'earlyWorkshopCross' } }],
    freePlay: (history, choice) => choice === 'cross'
      ? history.length === answer.length ? [...history, choice] : history
      : answer.includes(choice) && !history.includes(choice) ? [...history, choice] : history,
    achieved: history => history.includes('cross'),
  }
}

export const workshopTrials = { towerBuilders: timberTrial, bridgeBuilder: layBridge }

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

const tower = ({ step, language, pick, history }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const spilled = history[0] === 'spill'
  const pieces = timberFor(history)
  const last = pieces.at(-1)?.id
  const height = Math.max(0, ...pieces.map(piece => piece.y + 1))
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  return h.div([h.Class('early-workshop early-workshop-yard'), h.Attribute('data-spilled', String(spilled))], [
    h.div([h.Class('early-workshop-cloud'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-site')], [
      h.div([h.Class('early-workshop-yard-floor'), h.Role('group'), h.AriaLabel(t('earlyWorkshopFoundation', language)),
      ], [
        h.div([h.Class('early-workshop-lanes'), h.AriaHidden(true)], Array.from({ length: yardLanes }, (_, lane) =>
          h.i([h.Key(String(lane)), h.Attribute('data-early-drop-pair', String(lane))], []))),
        ...pieces.map(piece => {
          const lane = piece.x + Math.floor((timberWidth(piece) - 1) / 2)
          const position = h.Style({
            '--timber-left': `${piece.x / yardLanes * 100}%`, '--timber-width': `${timberWidth(piece) / yardLanes * 100}%`,
            '--timber-row': String(piece.y), '--timber-tumble': `${(piece.id % 2 ? -1 : 1) * (0.75 + piece.id % 3 * 0.65)}rem`,
          })
          const attrs = [h.Class('early-workshop-block early-workshop-timber'), h.Key(String(piece.id)), position,
            h.Attribute('data-color', String(piece.grain)), h.Attribute('data-new', String(piece.id === last))]
          return spilled ? h.i([...attrs, h.AriaHidden(true)], []) : h.button([
            ...attrs, h.Type('button'), h.AriaLabel(t('earlyWorkshopMoveBeam', language)),
            h.Attribute('data-early-drag', `p${piece.id}`), h.Attribute('data-early-drop-pair', String(lane)),
            h.Attribute('data-early-drag-required', ''), h.OnClick(pick(`p${piece.id}:${(lane + 1) % yardLanes}`)),
          ], [])
        }),
        ...(!spilled && height >= 4 ? [h.span([h.Class('early-workshop-height-star'), h.Key(String(height)), h.AriaHidden(true)], ['✦'])] : []),
      ]),
      crane(step),
    ]),
    h.div([h.Class('early-workshop-pieces'), h.Role('group'), h.AriaLabel(t('earlyTowerBlock', language))], [
      ...beamWidths.map((width, grain) => h.button([
        h.Class('early-workshop-block early-workshop-cargo'), h.Key(String(grain)), h.Type('button'),
        h.AriaLabel(tf('earlyLearningPictureCount', language, number.format(width), t('earlyTowerBlock', language))),
        h.Style({ '--timber-stock': String(width) }), h.Attribute('data-color', String(grain)),
        h.Attribute('data-early-drag', `n${grain}`), h.Attribute('data-early-drag-required', ''),
        h.OnClick(pick(`n${grain}:${Math.floor(yardLanes / 2)}`)),
      ], [])),
      h.button([
        h.Class('early-workshop-tool'), h.Type('button'), h.AriaLabel(t(spilled ? 'earlyWorkshopReset' : 'earlyWorkshopKnock', language)),
        h.Disabled(!pieces.length), h.OnClick(pick(spilled ? 'reset' : 'knock')),
      ], [h.span([h.AriaHidden(true)], [spilled ? '↺' : '🔨'])]),
    ]),
  ])
}

const bridge = ({ trial, history, language, label, pick }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const used = new Set(history)
  const planks = trial.choices.slice(0, trial.answer.length)
  const open = planks.find(choice => !used.has(choice.id))
  const crossed = used.has('cross')
  const ready = !open && !crossed
  const clearLength = crossed ? planks.length : Math.min(planks.length / 2, open ? Number(open.id) : planks.length)
  return h.div([h.Class('early-workshop early-workshop-river')], [
    h.div([h.Class('early-workshop-bank'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-bank'), h.AriaHidden(true), ...(ready ? [h.Attribute('data-early-drop', 'cross')] : [])],
      ready || crossed ? ['🌿'] : []),
    h.button([
      h.Class('early-workshop-turtle'), h.Type('button'), h.AriaLabel(t('earlyWorkshopCross', language)), h.Disabled(!ready),
      ...(ready ? [h.Attribute('data-early-drag', 'turtle')] : []), h.OnClick(pick('cross')),
      h.Style({ '--turtle-distance': `${clearLength * 76 / planks.length}%` }),
    ], [
      h.svg([h.ViewBox('0 0 90 62'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.ellipse([h.Cx('42'), h.Cy('51'), h.Attribute('rx', '35'), h.Attribute('ry', '5'), h.Fill('#196058'), h.Opacity('.25')], []),
        h.path([h.D('M65 37Q70 18 81 25Q93 34 82 44L68 44M22 39l-7 13h14l4-9m14-1 3 10h13l-4-12M17 39 5 43l12 2'), h.Fill('#9bbd5c')], []),
        h.path([h.D('M14 40C16 6 64 7 71 39Q48 52 14 40Z'), h.Fill('#347968')], []),
        h.path([h.D('M27 31 35 20l15 2 7 12-9 8-16-3zM17 37l10-6m30 3 12 1'), h.Fill('none'), h.Stroke('#a2cf87'), h.StrokeWidth('2.5')], []),
        h.circle([h.Cx('81'), h.Cy('32'), h.R('2.5'), h.Fill('#182a28')], []),
      ]),
    ]),
    h.div([h.Class('early-workshop-spans'), h.Role('group'), h.AriaLabel(label({ symbol: '🪵', label: 'earlyBridgeTile' }))],
      planks.map(({ id, picture }) => h.span([
        h.Class('early-workshop-plank'), h.Key(id), h.Role('img'), h.AriaLabel(label(picture)),
        ...(used.has(id) ? [] : [h.Attribute('data-early-drop', id)]), h.Attribute('data-laid', String(used.has(id))),
      ], []))),
    ...(open ? [h.button([
      h.Class('early-workshop-supply'), h.Key(open.id), h.Type('button'), h.AriaLabel(label(open.picture)),
      h.Attribute('data-early-drag', open.id), h.Attribute('data-early-drag-required', ''), h.OnClick(pick(open.id)),
    ], [h.span([h.AriaHidden(true)], [new Intl.NumberFormat(normalizeLanguage(language)).format(planks.length - history.length)])])] : []),
  ])
}

const travelTime = 1500

const train = ({ trial, won, history, round, language, label, pick, paused }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const wagons = trainWagons(round)
  const route = trainRoute(round)
  const { wagons: fitted, moving, stop, deliveries } = trainState(history)
  const loading = fitted.size < trial.answer.length
  const waiting = !loading && stop < deliveries
  const destination = route[stop]
  const canDeliver = !moving && !waiting && !won && destination !== undefined
  const drive = !moving && waiting && !won
  return h.div([
    h.Class('early-workshop early-workshop-railway'), h.Attribute('data-rolling', String(moving)),
  ], [
    h.div([h.Class('early-workshop-cloud'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-track'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-route'), h.AriaHidden(true)], route.map((_, index) => h.i([
      h.Key(String(index)), h.Attribute('data-delivered', String(index < deliveries)),
    ], [index < deliveries ? '✓' : '•']))),
    ...(!loading && !moving && destination !== undefined ? [h.div([
      h.Class('early-workshop-station'), h.Key(String(stop)), h.Role('img'),
      h.AriaLabel(label(wagons[destination]!)), h.Attribute('data-arrived', String(waiting || won)),
      h.Style({ '--station-roof': ['#a45d63', '#356c83', '#80639d'][stop] ?? '#a45d63' }),
      ...(canDeliver ? [h.Attribute('data-early-drop-pair', 'station')] : []),
    ], [h.span([h.AriaHidden(true)], [waiting || won ? '★' : String(wagons[destination]!.symbol)])])] : []),
    h.div([h.Class('early-workshop-train'), h.Role('group'), h.AriaLabel(label(trial.scene[0]!))], [
      h.span([h.Class('early-workshop-engine'), h.AriaHidden(true)], moving ? [h.i([h.Class('early-workshop-steam')], [])] : []),
      ...trial.scene.slice(1).map((picture, index) => {
        const fill = fitted.get(index)
        const current = fill === undefined ? picture : wagons[fill]!
        const gap = current.symbol === ''
        return h.span([
          h.Class('early-workshop-carriage'), h.Key(String(index)), h.Role('img'), h.AriaLabel(label(current)),
          h.Attribute('data-color', String(wagons.findIndex(wagon => wagon.symbol === current.symbol))),
          h.Attribute('data-gap', String(gap)), h.Attribute('data-new', String(fill !== undefined && history.at(-1) === `${fill}:${index}`)),
          ...(gap ? [h.Attribute('data-early-drop-pair', String(index))] : []),
        ], [h.span([h.AriaHidden(true)], [String(current.symbol)])])
      }),
    ]),
    h.div([h.Class('early-workshop-wagons')], loading ? wagons.map((picture, index) => {
      const available = trial.choices.filter(choice => choice.id.startsWith(`${index}:`) && !fitted.has(Number(choice.id.split(':')[1])))
      const keyboardChoice = available.find(choice => trial.answer.includes(choice.id)) ?? available[0]
      return h.button([
        h.Class('early-workshop-carriage'), h.Key(String(index)), h.Type('button'), h.AriaLabel(label(picture)),
        h.Attribute('data-color', String(index)), h.Attribute('data-early-drag', String(index)), h.Attribute('data-early-drag-required', ''),
        h.OnClick(pick(keyboardChoice?.id ?? '')),
      ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])
    }) : [
      ...wagons.map((picture, index) => h.button([
        h.Class('early-workshop-parcel'), h.Key(String(index)), h.Type('button'), h.AriaLabel(label(picture)),
        h.Attribute('data-color', String(index)), h.Attribute('data-early-drag', `cargo${index}`), h.Attribute('data-early-drag-required', ''),
        h.Disabled(!canDeliver), h.OnClick(pick(`cargo${index}:station`)),
      ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])),
      h.button([
        h.Class('early-workshop-throttle'), h.Type('button'), h.AriaLabel(t('earlyWorkshopDrive', language)),
        h.Attribute('data-ready', String(drive)), h.Disabled(!drive), h.OnClick(pick('depart')),
      ], [h.span([h.AriaHidden(true)], ['▶'])]),
    ]),
    ...(moving && !paused ? [h.span([
      h.Hidden(true), h.Key(`train-journey-${stop}`),
      h.OnMount({ name: 'earlyWorkshopTrainJourney', f: () => Stream.fromEffect(Effect.sleep(travelTime).pipe(Effect.as(pick('arrive')))) }),
    ], [])] : []),
  ])
}

export const workshopStage = (props: EarlyLearningStageProps) => {
  switch (props.game) {
    case 'towerBuilders': return tower(props)
    case 'bridgeBuilder': return bridge(props)
    default: return train(props)
  }
}
