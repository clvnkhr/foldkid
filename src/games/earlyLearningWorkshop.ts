import { Effect, Stream } from 'effect'
import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf } from '../i18n'
import type { Message } from './earlyLearning'
import { bridgePlan, bridgeState, bridgeTrial } from './earlyLearningBridge'
import { trainMissLimit, trainRoute, trainState, trainWagons } from './earlyLearningMath'
import { beamWidths, selectedTimber, timberDemolished, timberFor, timberGoal, timberHeight, timberTrial, timberWidth, yardLanes } from './earlyLearningWorkshopBuild'
import { mountWreckingBall } from './earlyLearningWorkshopPhysics'
import type { EarlyLearningStageProps } from './earlyLearningStage'
export const workshopTrials = { towerBuilders: timberTrial, bridgeBuilder: bridgeTrial }

const crane = () => {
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
    h.rect([h.X('35'), h.Y('47'), h.Width('24'), h.Height('10'), h.Attribute('rx', '3'), h.Fill('#ed8e67'), h.Stroke('#68483b'), h.StrokeWidth('2')], []),
    h.circle([h.Cx('47'), h.Cy('54'), h.R('2.5'), h.Fill('#68483b'), h.Attribute('data-wreck-pivot', '')], []),
  ])
}

const wreckingBall = (phase: 'idle' | 'swing' | 'paused' | 'wrecked', token: number, done?: Message) => {
  const h = html<Message>()
  return h.svg([
    h.Class('early-workshop-wrecking-ball'), h.Key(phase === 'paused' ? 'wreck-paused' : `wreck-${token}`),
    h.AriaHidden(true), h.Attribute('focusable', 'false'),
    h.OnMount({ name: 'earlyWorkshopWreckingBall', f: mountWreckingBall(phase, done) }),
  ], [
    h.defs([], [
      h.radialGradient([h.Id('workshop-wrecking-steel'), h.Cx('32%'), h.Cy('23%'), h.R('77%')], [
        h.stop([h.Attribute('offset', '0'), h.Attribute('stop-color', '#b0bfcb')], []),
        h.stop([h.Attribute('offset', '.48'), h.Attribute('stop-color', '#5f7087')], []),
        h.stop([h.Attribute('offset', '1'), h.Attribute('stop-color', '#263447')], []),
      ]),
    ]),
    h.line([h.Attribute('data-wreck-cable', ''), h.Stroke('#373947'), h.StrokeWidth('4'), h.StrokeLinecap('round')], []),
    h.circle([h.Attribute('data-wreck-wave', ''), h.Opacity('0'), h.Fill('none'), h.Stroke('#ffed9d'), h.StrokeWidth('3'), h.StrokeDasharray('5 5')], []),
    h.g([h.Attribute('data-wreck-ball', '')], [
      h.rect([h.X('-.24'), h.Y('-1.27'), h.Width('.48'), h.Height('.44'), h.Attribute('rx', '.11'), h.Fill('#455169'), h.Stroke('#293346'), h.StrokeWidth('.09')], []),
      h.circle([h.R('1'), h.Fill('url(#workshop-wrecking-steel)'), h.Stroke('#273144'), h.StrokeWidth('.09')], []),
      h.path([h.D('M-.85 .35Q-.1 .69 .76 .37M-.62 -.54Q-.46 -.73 -.25 -.78'), h.Fill('none'), h.Stroke('#e0ebf2'), h.StrokeWidth('.065'), h.StrokeLinecap('round'), h.Opacity('.55')], []),
      ...[-.5, 0, .5].map(x => h.circle([h.Key(String(x)), h.Cx(String(x)), h.Cy(String(.44 + .12 * (1 - Math.abs(x * 2)))), h.R('.066'), h.Fill('#c2cdd5')], [])),
    ]),
  ])
}

const tower = ({ round, step, language, pick, history, paused }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const spilled = timberDemolished(history)
  const swinging = history[0] === 'spill'
  const pieces = timberFor(history)
  const selected = selectedTimber(history)
  const last = pieces.at(-1)?.id
  const height = timberHeight(pieces)
  const goal = timberGoal(round)
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  return h.div([
    h.Class('early-workshop early-workshop-yard'), h.Attribute('data-spilled', String(spilled)),
    h.Attribute('aria-busy', String(swinging)),
  ], [
    h.div([h.Class('early-workshop-cloud'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-site')], [
      h.div([
        h.Class('early-workshop-yard-floor'), h.Role('group'), h.AriaLabel(t('earlyWorkshopFoundation', language)),
        h.Attribute('data-wreck-floor', ''),
      ], [
        h.div([h.Class('early-workshop-lanes'), h.Attribute('data-stock-selected', String(selected !== undefined))],
          Array.from({ length: yardLanes }, (_, lane) => {
            const attrs = [h.Key(String(lane)), h.Attribute('data-early-drop-pair', String(lane))]
            return selected !== undefined && !spilled ? h.button([
              ...attrs, h.Type('button'), h.AriaLabel(number.format(lane + 1)), h.OnClick(pick(`n${selected}:${lane}`)),
            ], []) : h.i([...attrs, h.AriaHidden(true)], [])
          })),
        h.div([
          h.Class('early-workshop-goal'), h.Style({ '--timber-row': String(goal) }),
          h.Attribute('data-met', String(height >= goal)),
          h.Role('img'), h.AriaLabel(tf('earlyLearningProgress', language, number.format(height), number.format(goal))),
        ], [h.span([h.AriaHidden(true)], [height >= goal ? '⭐' : `⚑ ${number.format(goal)}`])]),
        ...pieces.map(piece => {
          const lane = piece.x + Math.floor((timberWidth(piece) - 1) / 2)
          const position = h.Style({
            '--timber-left': `${piece.x / yardLanes * 100}%`, '--timber-width': `${timberWidth(piece) / yardLanes * 100}%`,
            '--timber-row': String(piece.y),
          })
          const attrs = [h.Class('early-workshop-block early-workshop-timber'), h.Key(String(piece.id)), position,
            h.Attribute('data-color', String(piece.grain)), h.Attribute('data-new', String(piece.id === last))]
          return spilled ? h.i([...attrs, h.AriaHidden(true), h.Attribute('data-wreck-beam', '')], []) : h.button([
            ...attrs, h.Type('button'), h.AriaLabel(t('earlyWorkshopMoveBeam', language)),
            h.Attribute('data-early-drag', `p${piece.id}`), h.Attribute('data-early-drop-pair', String(lane)),
            h.Attribute('data-early-drag-required', ''), h.OnClick(pick(`p${piece.id}:${(lane + 1) % yardLanes}`)),
          ], [])
        }),
      ]),
      crane(),
      wreckingBall(swinging ? paused ? 'paused' : 'swing' : spilled ? 'wrecked' : 'idle',
        spilled ? step - Number(!swinging) : -1,
        swinging && !paused ? pick('wreck-finished') : undefined),
    ]),
    h.div([h.Class('early-workshop-pieces'), h.Role('group'), h.AriaLabel(t('earlyTowerBlock', language))], [
      ...beamWidths.map((width, grain) => h.button([
        h.Class('early-workshop-block early-workshop-cargo'), h.Key(String(grain)), h.Type('button'),
        h.AriaLabel(tf('earlyLearningPictureCount', language, number.format(width), t('earlyTowerBlock', language))),
        h.Style({ '--timber-stock': String(width) }), h.Attribute('data-color', String(grain)),
        h.Attribute('data-early-drag', `n${grain}`), h.AriaPressed(String(selected === String(grain))),
        h.Disabled(spilled), h.OnClick(pick(`stock:${grain}`)),
      ], [])),
      h.button([
        h.Class('early-workshop-tool early-workshop-wreck-control'), h.Type('button'), h.AriaLabel(t('earlyWorkshopKnock', language)),
        h.Attribute('data-ready', String(height >= goal && !spilled)),
        h.Disabled(!pieces.length || spilled), h.OnClick(pick('knock')),
      ], [h.svg([h.ViewBox('0 0 24 24'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.path([h.D('M17 2 12 10'), h.Stroke('#573c39'), h.StrokeWidth('2'), h.StrokeLinecap('round')], []),
        h.circle([h.Cx('9'), h.Cy('15'), h.R('6.3'), h.Fill('#566a82'), h.Stroke('#374054'), h.StrokeWidth('1.4')], []),
        h.path([h.D('M6 13q1-2 3-2'), h.Fill('none'), h.Stroke('#d8e6f1'), h.StrokeWidth('1.5'), h.StrokeLinecap('round')], []),
      ])]),
    ]),
  ])
}

const bridge = ({ round, history, language, label, pick, wrong }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { boards, selected, crossing } = bridgeState(history)
  const { length, widths } = bridgePlan(round)
  const cells = Array.from({ length }, (_, index) => index)
  const occupied = (cell: number) => [...boards].some(([board, start]) => cell >= start && cell < start + widths[board]!)
  const firstGap = cells.find(cell => !occupied(cell)) ?? length
  const crossed = crossing === 'crossed'
  const splash = crossing === 'splash'
  const numeral = new Intl.NumberFormat(normalizeLanguage(language))
  const boardLabel = (width: number) => tf('earlyLearningPictureCount', language,
    numeral.format(width), t('earlyBridgeTile', language))
  return h.div([h.Class('early-workshop early-workshop-river')], [
    h.div([h.Class('early-workshop-bank'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-bank'), h.AriaHidden(true), h.Attribute('data-early-drop', 'cross')], ['🌿']),
    h.button([
      h.Class('early-workshop-turtle'), h.Type('button'), h.AriaLabel(t('earlyWorkshopCross', language)), h.Disabled(crossed),
      h.Attribute('data-splash', String(splash)),
      ...(!crossed ? [h.Attribute('data-early-drag', 'turtle')] : []), h.OnClick(pick('cross')),
      h.Style({ '--turtle-distance': crossed ? '76%' : '0%', '--turtle-first-gap': `${(firstGap + .6) * 76 / length}%` }),
    ], [
      h.svg([h.ViewBox('0 0 90 62'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.ellipse([h.Cx('42'), h.Cy('51'), h.Attribute('rx', '35'), h.Attribute('ry', '5'), h.Fill('#196058'), h.Opacity('.25')], []),
        h.path([h.D('M65 37Q70 18 81 25Q93 34 82 44L68 44M22 39l-7 13h14l4-9m14-1 3 10h13l-4-12M17 39 5 43l12 2'), h.Fill('#9bbd5c')], []),
        h.path([h.D('M14 40C16 6 64 7 71 39Q48 52 14 40Z'), h.Fill('#347968')], []),
        h.path([h.D('M27 31 35 20l15 2 7 12-9 8-16-3zM17 37l10-6m30 3 12 1'), h.Fill('none'), h.Stroke('#a2cf87'), h.StrokeWidth('2.5')], []),
        h.circle([h.Cx('81'), h.Cy('32'), h.R('2.5'), h.Fill('#182a28')], []),
      ]),
    ]),
    h.div([
      h.Class('early-workshop-spans'), h.Role('group'), h.AriaLabel(label({ symbol: '🪵', label: 'earlyBridgeTile' })),
      h.Style({ '--bridge-cells': String(length) }),
    ], [
      ...cells.map(cell => {
        const attrs = [h.Class('early-workshop-plank'), h.Key(`cell-${cell}`), h.Style({ gridColumn: String(cell + 1) }),
          h.Attribute('data-early-drop-pair', String(cell)), h.Attribute('data-early-retry', String(wrong?.endsWith(`:${cell}`) ?? false))]
        return selected !== null && !occupied(cell) && !crossed
          ? h.button([...attrs, h.Type('button'), h.AriaLabel(numeral.format(cell + 1)), h.OnClick(pick(`${selected}:${cell}`))], [])
          : h.span([...attrs, h.AriaHidden(true)], [])
      }),
      ...[...boards].map(([board, cell]) => h.button([
        h.Class('early-workshop-plank'), h.Key(`board-${board}`), h.Type('button'),
        h.AriaLabel(boardLabel(widths[board]!)),
        h.Style({ gridColumn: `${cell + 1} / span ${widths[board]}` }),
        h.Attribute('data-laid', 'true'), h.Disabled(crossed), h.OnClick(pick(`remove:${board}`)),
      ], [h.span([h.AriaHidden(true)], [numeral.format(widths[board]!)])])),
    ]),
    h.div([h.Class('early-workshop-bridge-stock'), h.Role('group'), h.AriaLabel(t('earlyBridgeBoard', language))],
      widths.map((width, board) => h.button([
        h.Class('early-workshop-supply'), h.Key(String(board)), h.Type('button'), h.AriaLabel(boardLabel(width)),
        h.Style({ '--bridge-width': String(width) }), h.AriaPressed(String(selected === board)),
        h.Attribute('data-early-drag', String(board)), h.Disabled(boards.has(board) || crossed), h.OnClick(pick(`select:${board}`)),
      ], [h.span([h.AriaHidden(true)], [numeral.format(width)])]))),
    ...(splash ? [h.span([h.Class('early-workshop-river-splash'), h.AriaHidden(true),
      h.Style({ '--turtle-first-gap': `${(firstGap + .6) * 76 / length}%` }),
    ], ['💦'])] : []),
    h.span([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')],
      [splash ? t('earlyLearningTryAgain', language) : '']),
  ])
}

const travelTime = 1500

const train = ({ trial, won, failed, wrong, history, round, language, label, pick, paused }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const wagons = trainWagons(round)
  const route = trainRoute(round)
  const { wagons: fitted, moving, stop, delivered, misses, selected } = trainState(history)
  const loading = fitted.size < trial.answer.length
  const canDeliver = !moving && stop !== null && !delivered.has(stop) && !failed && !won
  const counts = new Intl.NumberFormat(normalizeLanguage(language))
  const missed = history.at(-1)?.startsWith('miss:') ? history.at(-1)?.slice(5) : undefined
  return h.div([
    h.Class('early-workshop early-workshop-railway'), h.Attribute('data-rolling', String(moving)),
  ], [
    h.div([h.Class('early-workshop-cloud'), h.AriaHidden(true)], []),
    h.div([h.Class('early-workshop-track'), h.AriaHidden(true)], []),
    h.div([
      h.Class('early-workshop-route'), h.Role('img'), h.AriaLabel(tf('earlyLearningProgress', language,
        counts.format(trainMissLimit - misses), counts.format(trainMissLimit))),
    ], Array.from({ length: trainMissLimit }, (_, index) => h.i([
      h.Key(String(index)), h.AriaHidden(true), h.Attribute('data-delivered', String(index < trainMissLimit - misses)),
    ], [index < trainMissLimit - misses ? '♥' : '♡']))),
    ...(!loading ? [h.div([h.Class('early-workshop-stops'), h.Role('group'), h.AriaLabel(t('earlyWorkshopDrive', language))],
      route.map(destination => {
        const arrived = !moving && stop === destination
        const done = delivered.has(destination)
        const style = h.Style({ '--station-roof': ['#a45d63', '#356c83', '#80639d'][destination]! })
        const contents = [h.span([h.AriaHidden(true)], [String(wagons[destination]!.symbol)]),
          h.span([h.AriaHidden(true)], [done ? '✓' : arrived ? '↓' : '▶'])]
        const name = label(wagons[destination]!)
        return arrived || done
          ? h.div([
            h.Class('early-workshop-station'), h.Key(String(destination)), h.Role('img'), h.AriaLabel(name), style,
            h.Attribute('data-arrived', String(arrived)), h.Attribute('data-delivered', String(done)),
            ...(arrived && canDeliver ? [h.Attribute('data-early-drop-pair', 'station')] : []),
          ], contents)
          : h.button([
            h.Class('early-workshop-station'), h.Key(String(destination)), h.Type('button'), h.AriaLabel(name), style,
            h.Disabled(moving || failed === true), h.OnClick(pick(`depart:${destination}`)),
          ], contents)
      }))] : []),
    h.div([h.Class('early-workshop-train'), h.Role('group'), h.AriaLabel(label(trial.scene[0]!))], [
      h.span([h.Class('early-workshop-engine'), h.AriaHidden(true)], moving ? [h.i([h.Class('early-workshop-steam')], [])] : []),
      ...trial.scene.slice(1).map((picture, index) => {
        const fill = fitted.get(index)
        const current = fill === undefined ? picture : wagons[fill]!
        const gap = current.symbol === ''
        const attrs = [
          h.Class('early-workshop-carriage'), h.Key(String(index)), h.AriaLabel(label(current)),
          h.Attribute('data-color', String(wagons.findIndex(wagon => wagon.symbol === current.symbol))),
          h.Attribute('data-gap', String(gap)), h.Attribute('data-new', String(fill !== undefined && history.at(-1) === `${fill}:${index}`)),
          h.Attribute('data-early-retry', String(wrong?.endsWith(`:${index}`) ?? false)),
          ...(gap ? [h.Attribute('data-early-drop-pair', String(index))] : []),
        ]
        return gap && selected !== null ? h.button([
          ...attrs, h.Type('button'), h.OnClick(pick(`${selected}:${index}`)),
        ], []) : h.span([...attrs, h.Role('img')], [h.span([h.AriaHidden(true)], [String(current.symbol)])])
      }),
    ]),
    h.div([h.Class('early-workshop-wagons')], loading ? wagons.map((picture, index) => h.button([
      h.Class('early-workshop-carriage'), h.Key(String(index)), h.Type('button'), h.AriaLabel(label(picture)),
      h.Attribute('data-color', String(index)), h.Attribute('data-early-drag', String(index)), h.AriaPressed(String(selected === index)),
      h.OnClick(pick(`load:${index}`)),
    ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])) : [
      ...wagons.map((picture, index) => h.button([
        h.Class('early-workshop-parcel'), h.Key(String(index)), h.Type('button'), h.AriaLabel(label(picture)),
        h.Attribute('data-color', String(index)), h.Attribute('data-early-drag', `cargo${index}`),
        h.Attribute('data-early-retry', String(missed === `cargo${index}:station`)),
        h.Disabled(!canDeliver), h.OnClick(pick(`cargo${index}:station`)),
      ], [h.span([h.AriaHidden(true)], [String(picture.symbol)])])),
    ]),
    h.span([h.Class('early-learning-accessible'), h.Role('status'), h.AriaLive('polite')], [missed ? t('earlyLearningTryAgain', language) : '']),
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
