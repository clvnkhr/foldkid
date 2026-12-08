import { html } from 'foldkit/html'
import { normalizeLanguage, t, tf } from '../i18n'
import type { Message } from './earlyLearning'
import { pondMisses, pondMissLimit, pondPlaced, pondScaleLocations, type ScaleZone } from './earlyLearningPondDomain'
import { pondLantern } from './earlyLearningPondLantern'
import type { EarlyLearningStageProps } from './earlyLearningStage'

const fireflyPaths = [[24, 30], [73, 26], [50, 47], [17, 59], [83, 56], [38, 72], [65, 72]] as const
const lilyPath = [[15, 68], [37, 40], [62, 65], [84, 39], [84, 83], [13, 25], [57, 17]] as const
const honeyCenters = [[37, 36], [63, 36], [24, 55], [50, 55], [76, 55], [37, 74], [63, 74]] as const

export const pondStage = (props: EarlyLearningStageProps) => {
  const h = html<Message>()
  const { game, round, step, trial, history, won, failed, wrong, language, pick } = props
  const number = new Intl.NumberFormat(normalizeLanguage(language))
  const used = new Set(history)
  const actions = (id: string, name: string, finished = false, key = id) => [
    h.Key(key), h.Attribute('type', 'button'), h.Attribute('aria-label', name),
    h.Attribute('data-multitouch-revision', `${game}-${round}-${trial.unordered ? 'free' : step}`),
    h.Attribute('data-wrong', String(wrong === id || history.at(-1) === `miss:${id}`)),
    h.Disabled(finished || won || failed === true), h.OnClick(pick(id)),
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
  ], [h.svg([h.ViewBox('0 0 42 45'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
    h.path([h.D('M4 18Q3 10 13 10Q21 4 29 10Q39 10 38 22Q31 38 22 43Q12 40 4 24Z'), h.Fill('#df4d67'), h.Stroke('#a72d53'), h.StrokeWidth('2')], []),
    h.path([h.D('M8 13Q10 8 17 8L20 2L24 9Q31 5 35 11L28 16L21 12L14 17Z'), h.Fill('#4d8657')], []),
    h.path([h.D('M12 21l1 2m7-1 1 2m8-4 1 2m-14 7 1 2m8-3 1 2m-5 5 1 2'),
      h.Stroke('#ffd8aa'), h.StrokeWidth('2.7'), h.StrokeLinecap('round')], []),
  ])])
  const trace = (coordinates: readonly (readonly [number, number])[]) => h.svg([
    h.Class('early-pond-trace'), h.ViewBox('0 0 100 100'), h.Attribute('preserveAspectRatio', 'none'),
    h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [h.polyline([
    h.Attribute('points', coordinates.map(([x, y]) => `${x},${y}`).join(' ')),
    h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2'), h.StrokeLinecap('round'),
    h.Attribute('stroke-dasharray', '2 5'), h.Attribute('vector-effect', 'non-scaling-stroke'),
  ], [])])
  const misses = () => h.div([
    h.Class('early-pond-misses'), h.Role('img'),
    h.AriaLabel(tf('earlyLearningProgress', language, number.format(pondMissLimit - pondMisses(history)), number.format(pondMissLimit))),
  ], [h.span([h.AriaHidden(true)], ['♥'.repeat(pondMissLimit - pondMisses(history)) + '♡'.repeat(pondMisses(history))])])
  const check = (id: string) => h.button([
    ...actions(id, t('earlyPondCheck', language)), h.Class('early-pond-check'),
  ], [h.span([h.AriaHidden(true)], ['✓'])])

  const contents = () => {
    switch (game) {
      case 'fireflyCount': {
        const caught = pondPlaced(history)
        const flyChoices = trial.choices.slice(0, (trial.choices.length - 1) / 2)
        return [
          reeds(), count(caught.length, Number(trial.scene[0]?.symbol)),
          h.div([h.Class('early-pond-lantern'), h.AriaHidden(true), h.Attribute('data-pond-lantern', ''),
            h.Attribute('data-pond-limit', String(flyChoices.length)), h.Attribute('data-pond-count', String(caught.length)),
          ], caught.map(id => h.span([h.Key(id)], []))),
          h.button([
            ...actions(`release:${caught.at(-1)}`, t('earlyPondRelease', language), !caught.length), h.Class('early-pond-release'),
          ], [h.span([h.AriaHidden(true)], ['↶'])]),
          check('seal'),
          ...flyChoices.map(({ id, picture }, index) => {
            const [x, y] = fireflyPaths[index]!
            const lit = used.has(id)
            return h.button([
              ...actions(id, props.label(picture), lit), h.Class('early-pond-firefly'),
              h.Style({ '--pond-x': `${round % 2 === 0 ? x : 100 - x}%`, '--pond-y': `${y}%`, '--pond-fly-delay': `${-.36 * index}s` }),
              h.Attribute('aria-pressed', String(lit)), h.Attribute('data-pond-fly', id),
            ], [h.span([h.Class('early-pond-firefly-light'), h.AriaHidden(true)], [])])
          }),
        ]
      }
      case 'snackPlates': {
        const portions = trial.scene[0]?.count ?? 1
        const plateCount = Number(trial.scene[1]?.symbol ?? 2)
        const servedTotal = pondPlaced(history).length
        const basket = plateCount * portions - servedTotal
        return [
          count(servedTotal, plateCount * portions),
          h.div([h.Class('early-pond-basket'), h.AriaHidden(true)],
            Array.from({ length: Math.min(5, basket) }, (_, index) => strawberry(String(servedTotal + index), true))),
          check('serve'),
          h.div([h.Class('early-pond-plates')], trial.choices.slice(0, plateCount).map(({ id, picture }) => {
            const served = history.filter(plate => plate === id).length
            return h.div([h.Class('early-pond-setting'), h.Key(id)], [
              h.button([
                ...actions(id, tf('earlyLearningFilled', language, number.format(served), number.format(portions)), !basket),
                h.Class('early-pond-plate'), h.Attribute('data-early-drop', id), h.Attribute('data-exact', String(served === portions)),
                h.AriaDescription(props.label(picture)),
              ], [
                ...Array.from({ length: Math.max(portions, Math.min(3, served)) }, (_, index) => index < served
                  ? strawberry(String(index))
                  : h.span([h.Key(String(index)), h.Class('early-pond-plate-mark'), h.AriaHidden(true)], ['·'])),
                ...(served > 3 ? [h.b([h.Class('early-pond-extra'), h.AriaHidden(true)], [number.format(served)])] : []),
              ]),
              h.button([
                ...actions(`take:${id}`, t('earlyPondTakeBerry', language), !served), h.Class('early-pond-undo-berry'),
              ], [h.span([h.AriaHidden(true)], ['↶'])]),
            ])
          })),
        ]
      }
      case 'fillFrame': {
        const prefilled = trial.scene[0]?.filled ?? 0
        const cellPoint = (id: string): readonly [number, number] => {
          const [x, y] = honeyCenters[Number(id)]!
          return [x, y + (trial.choices.length === 5 ? 7 : 0)]
        }
        const perch = [83, 17] as const
        const collected = pondPlaced(history)
        const flight = [perch, ...collected.map(cellPoint)]
        const [beeX, beeY] = flight.at(-1)!
        return [
          count(prefilled + collected.length, trial.choices.length), misses(),
          trace(flight),
          h.div([h.Class('early-pond-bee'), h.Role('img'), h.AriaLabel(t('earlyPondBee', language)),
            position(beeX, beeY), h.Attribute('data-early-drag', 'bee')], [
            h.svg([h.ViewBox('0 0 62 55'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
              h.path([h.D('M26 27Q5 18 10 7Q21 1 29 22Q35 1 45 5Q52 16 34 27Z'), h.Fill('#fff7d6'), h.Stroke('#a9836b'), h.StrokeWidth('2')], []),
              h.path([h.D('M5 35L14 32L13 39ZM11 35Q12 22 31 21Q48 20 51 35Q46 50 31 49Q12 49 11 35Z'),
                h.Fill('#f7c056'), h.Stroke('#69463f'), h.StrokeWidth('2')], []),
              h.path([h.D('M21 23Q14 32 21 45M31 22Q23 33 31 48'), h.Fill('none'), h.Stroke('#69463f'), h.StrokeWidth('5')], []),
              h.path([h.D('M44 23L48 15M48 24L54 19'), h.Stroke('#69463f'), h.StrokeWidth('2'), h.StrokeLinecap('round')], []),
              h.circle([h.Cx('44'), h.Cy('32'), h.R('2'), h.Fill('#4e3550')], []),
              h.circle([h.Cx('49'), h.Cy('34'), h.R('1.6'), h.Fill('#4e3550')], []),
            ]),
          ]),
          ...trial.choices.map(({ id, picture }) => {
            const [x, y] = cellPoint(id)
            const filled = !trial.answer.includes(id) || used.has(id)
            return h.button([
              ...actions(id, props.label(picture), used.has(id)), h.Class('early-pond-cell'), position(x, y),
              h.Attribute('aria-pressed', String(filled)), h.Attribute('data-early-drop', id),
            ], [h.span([h.AriaHidden(true)], [])])
          }),
        ]
      }
      case 'lilyPadNumbers': {
        const dock = [11, 86] as const
        const visited = pondPlaced(history)
        const route = [dock, ...visited.map(id => lilyPath[trial.choices.findIndex(choice => choice.id === id)]!)]
        const [frogX, frogY] = route.at(-1)!
        const frogNumber = Number(visited.at(-1) ?? trial.scene[0]?.symbol)
        const destination = Number(trial.scene[1]?.symbol)
        return [
          reeds(), trace(route), count(frogNumber, destination), misses(),
          ...trial.choices.map(({ id, picture }, index) => {
            const [x, y] = lilyPath[index]!
            const visited = used.has(id)
            return h.button([
              ...actions(id, props.label(picture), visited), h.Class('early-pond-pad'), position(x, y),
              h.Attribute('aria-pressed', String(visited)),
              h.Attribute('data-early-drop', id),
              h.Attribute('data-next', String(round < 2 && Number(id) > frogNumber && Number(id) <= frogNumber + 2)),
              h.Attribute('data-goal', String(Number(id) === destination)),
            ], [
              h.span([h.AriaHidden(true)], [number.format(Number(picture.symbol))]),
              ...(id === history.at(-1) || history.at(-1) === `miss:${id}`
                ? [h.span([h.Key(String(step)), h.Class('early-pond-splash'), h.AriaHidden(true)], [])] : []),
            ])
          }),
          h.div([h.Class('early-pond-frog'), h.Role('img'), h.AriaLabel(t('earlyAnimalFrog', language)),
            position(frogX, frogY), h.Attribute('data-early-drag', 'frog')], [
            h.svg([
              h.Class('early-pond-frog-body'), h.Key(String(step)), h.ViewBox('0 0 58 47'),
              h.Attribute('data-hopping', String(step > 0)), h.AriaHidden(true), h.Attribute('focusable', 'false'),
            ], [
              h.path([h.D('M6 38Q1 25 11 21Q8 2 19 3Q25 2 29 18Q33 2 39 3Q50 2 47 21Q58 25 52 38Q29 47 6 38Z'),
                h.Fill('#9acb75'), h.Stroke('#326c54'), h.StrokeWidth('2.5')], []),
              h.path([h.D('M13 33Q29 40 45 33Q40 43 29 43Q18 43 13 33Z'), h.Fill('#e7eea7')], []),
              h.path([h.D('M13 30Q29 39 45 30'), h.Fill('none'), h.Stroke('#35705a'), h.StrokeWidth('2'), h.StrokeLinecap('round')], []),
              ...[18, 40].flatMap(x => [
                h.circle([h.Cx(String(x)), h.Cy('13'), h.R('6'), h.Fill('#fff6cb')], []),
                h.circle([h.Cx(String(x)), h.Cy('14'), h.R('3.2'), h.Fill('#243b3c')], []),
              ]),
            ]),
          ]),
        ]
      }
      case 'sameAmount': {
        const locations = pondScaleLocations(trial, history)
        const idsIn = (zone: ScaleZone) => locations.flatMap((location, id) => location === zone ? [id] : [])
        const left = idsIn('left')
        const right = idsIn('right')
        const balance = Math.max(-12, Math.min(12, (right.length - left.length) * 4))
        const insects = (zone: ScaleZone) => idsIn(zone).map(id => {
          const other = zone === 'tray' ? left.length <= right.length ? 'left' : 'right' : zone === 'left' ? 'right' : 'left'
          return h.button([
            ...actions(`${id}:${other}`, t('earlyPondMoveLadybird', language), false, String(id)),
            h.Class('early-pond-ladybird'), h.Attribute('data-early-drag', String(id)),
          ], [h.svg([h.ViewBox('0 0 41 45'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
            h.path([h.D('M13 14L8 8M28 14L33 8M8 20L2 18M33 20L39 18M6 31L1 35M35 31L40 35'),
              h.Stroke('#4c3346'), h.StrokeWidth('2.6'), h.StrokeLinecap('round')], []),
            h.circle([h.Cx('20.5'), h.Cy('12'), h.R('9'), h.Fill('#49364c')], []),
            h.ellipse([h.Cx('20.5'), h.Cy('27'), h.Attribute('rx', '16'), h.Attribute('ry', '15'),
              h.Fill('#ef7d63'), h.Stroke('#783e4b'), h.StrokeWidth('2')], []),
            h.path([h.D('M20.5 13v27M12 19a3 3 0 1 0 0 6 3 3 0 0 0 0-6M29 19a3 3 0 1 0 0 6 3 3 0 0 0 0-6M14 30a3 3 0 1 0 0 6 3 3 0 0 0 0-6M27 30a3 3 0 1 0 0 6 3 3 0 0 0 0-6'),
              h.Fill('#703547'), h.Stroke('#703547'), h.StrokeWidth('1.5')], []),
          ])])
        })
        const pan = (zone: 'left' | 'right', count: number) => h.div([
          h.Class('early-pond-leaf'), h.Attribute('data-side', zone), h.Attribute('data-early-drop-pair', zone),
          h.Role('group'), h.AriaLabel(tf('earlyLearningPictureCount', language, number.format(count), t('earlyPondLadybird', language))),
        ], [h.span([h.Class('early-pond-leaf-count'), h.AriaHidden(true)], [number.format(count)]), ...insects(zone)])
        return [
          h.div([h.Class('early-pond-balance')], [
            h.div([h.Class('early-pond-scale'), h.Style({ '--pond-lean': `${balance}deg`, '--pond-lean-height': `${balance * 1.3}px` })], [
              pan('left', left.length), pan('right', right.length),
            ]),
            h.div([h.Class('early-pond-scale-tray'), h.Attribute('data-early-drop-pair', 'tray'),
              h.Role('group'), h.AriaLabel(t('earlyPondTray', language))], insects('tray')),
          ]),
        ]
      }
      default:
        return []
    }
  }

  return h.div([
    h.Class('early-pond'), h.Attribute('data-pond-scene', game), h.Attribute('dir', 'ltr'),
    ...(game === 'fireflyCount' ? [h.OnMount({ name: 'pondLantern', f: pondLantern(pick) })] : []),
  ], contents())
}
