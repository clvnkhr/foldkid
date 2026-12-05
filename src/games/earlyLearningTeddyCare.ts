import { html } from 'foldkit/html'
import { t } from '../i18n'
import type { Message } from './earlyLearning'
import type { EarlyLearningStageProps } from './earlyLearningStage'
import { teddyBear, teddyWindow } from './earlyLearningTeddyArt'
import { readTeddyCare, teddyBites, teddyCareRooms, teddyStains, teddyStars } from './earlyLearningTeddyCareDomain'

const food = (h: ReturnType<typeof html<Message>>, id: string) => h.svg([
  h.ViewBox('0 0 100 100'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
], id === 'apple' ? [
  h.path([h.D('M48 29C17 10 6 47 22 71c8 15 19 17 28 12 9 6 20 4 29-12 15-24 4-61-27-42Z'), h.Fill('#dc665d'), h.Stroke('#a34449'), h.StrokeWidth('3')], []),
  h.path([h.D('M49 31q2-11-4-18m11 13q3-16 20-16-3 14-20 16Z'), h.Fill('#71a36d'), h.Stroke('#537751'), h.StrokeWidth('3'), h.StrokeLinecap('round')], []),
  h.path([h.D('M29 41q-7 4-6 14'), h.Fill('none'), h.Stroke('#ffb299'), h.StrokeWidth('5'), h.StrokeLinecap('round')], []),
] : id === 'strawberry' ? [
  h.path([h.D('M50 28C10 13 7 49 33 78c12 17 21 17 34 0 26-29 23-65-17-50Z'), h.Fill('#e27375'), h.Stroke('#aa4b5f'), h.StrokeWidth('3')], []),
  h.path([h.D('M50 31 28 35l8-10-9-9 17 3 6-13 7 13 17-3-9 9 8 10Z'), h.Fill('#78a973'), h.Stroke('#538159'), h.StrokeWidth('2')], []),
  h.path([h.D('m30 47 2 3m15-7 1 3m17-1-1 3m-24 12 1 3m15-3v3m-8 10 1 3'), h.Fill('none'), h.Stroke('#ffe0b8'), h.StrokeWidth('3'), h.StrokeLinecap('round')], []),
] : [
  h.rect([h.X('13'), h.Y('18'), h.Width('75'), h.Height('69'), h.Attribute('rx', '13'), h.Fill('#e6ab57'), h.Stroke('#a97049'), h.StrokeWidth('3')], []),
  h.path([h.D('M32 23v59m18-59v59m18-59v59M18 37h65M18 55h65M18 73h65'), h.Fill('none'),
    h.Stroke('#a96c46'), h.StrokeWidth('4'), h.StrokeLinecap('round')], []),
  h.rect([h.X('41'), h.Y('39'), h.Width('22'), h.Height('22'), h.Attribute('rx', '3'), h.Attribute('transform', 'rotate(13 52 50)'), h.Fill('#ffe7a0')], []),
])

const starSpots = [[20, 43], [34, 12], [50, 31], [64, 8], [82, 33]] as const

export const teddyCareStage = ({ history, language, pick, step }: EarlyLearningStageProps) => {
  const h = html<Message>()
  const care = readTeddyCare(history)
  const table = care.room === 'breakfast'
  const bath = care.room === 'wash'
  const bed = care.room === 'sleep'
  const eating = table && step > 0 ? teddyBites.find(bite => bite.id === care.last) : undefined
  const lastStain = bath && step > 0 ? teddyStains.find(stain => care.last === `soap:${stain}`) : undefined
  const readyToRefill = care.fed.length === teddyBites.length
  const nextStain = teddyStains.find(stain => !care.clean.includes(stain))
  const button = (id: string, name: string) => [
    h.Key(id), h.Type('button'), h.AriaLabel(name), h.Attribute('data-multitouch-revision', `${care.room}-${step}`),
    h.OnClick(pick(id)),
  ]
  return h.div([
    h.Class('early-teddy-stage early-teddy-care'), h.Attribute('data-care-room', care.room),
    h.Attribute('data-night', String(bed && care.night)), h.Attribute('data-tucked', String(bed && care.tucked)),
  ], [
    h.div([h.Class('early-teddy-floor'), h.AriaHidden(true)], []),
    h.div([h.Class('early-teddy-window'), h.AriaHidden(true)], [teddyWindow(h, bed && care.night ? 'night' : 'sun')]),
    h.div([h.Class('early-teddy-care-scenery'), h.AriaHidden(true)], []),
    h.div([h.Class('early-teddy-care-bear'), h.Role('img'), h.AriaLabel(t('earlyTeddy', language)),
      ...(table || bed ? [h.Attribute('data-early-drop', '')] : []),
    ], [
      teddyBear(h, bed && care.tucked ? 'sleepy' : eating || lastStain ? 'happy' : 'curious', []),
      ...(table ? teddyBites.filter(bite => care.fed.includes(bite.id) && !care.clean.includes(bite.stain))
        .map(bite => h.span([h.Class('early-teddy-care-crumbs'), h.Key(bite.id),
          h.Attribute('data-stain', bite.stain), h.AriaHidden(true)], [])) : []),
      ...(eating ? [h.span([h.Class('early-teddy-care-nibble'), h.Key(String(step)), h.AriaHidden(true)], [
        h.i([h.Class('early-teddy-care-mouth')], []),
        h.i([h.Class('early-teddy-care-bite')], [food(h, eating.id)]),
      ])] : []),
    ]),
    ...(table ? [
      h.div([h.Class('early-teddy-care-table'), h.AriaHidden(true)], []),
      h.div([h.Class('early-teddy-care-plate'), h.Role('group'), h.AriaLabel(t('earlyTeddyBreakfastRoom', language))], [
        ...teddyBites.map(bite => care.fed.includes(bite.id)
          ? h.span([h.Class('early-teddy-care-empty'), h.Key(bite.id), h.AriaHidden(true)], [])
          : h.button([h.Class('early-teddy-care-food'), ...button(bite.id, t(bite.label, language)),
            h.Attribute('data-early-drag', bite.id)], [food(h, bite.id)])),
        ...(readyToRefill ? [h.button([h.Class('early-teddy-care-refill'), ...button('refill', t('earlyTeddyRefill', language))],
          [h.span([h.AriaHidden(true)], ['↻'])])] : []),
      ]),
    ] : []),
    ...(bath ? [
      h.div([h.Class('early-teddy-care-tub'), h.AriaHidden(true)], ['◌', '◌', '◌'].map(mark => h.i([], [mark]))),
      h.div([h.Class('early-teddy-care-wash')], teddyStains.map(stain => care.clean.includes(stain)
        ? h.span([h.Class('early-teddy-care-splash'), h.Key(stain), h.Attribute('data-stain', stain), h.AriaHidden(true),
          h.Attribute('data-splash', String(stain === lastStain))], ['✧', '◌', '✦'].map(mark => h.i([], [mark])))
        : h.button([h.Class('early-teddy-care-stain'), ...button(`soap:${stain}`, t('earlyTeddyWashSpot', language)),
          h.Attribute('data-early-drop-pair', stain), h.Attribute('data-stain', stain)], [h.span([h.AriaHidden(true)], [])]))),
      ...(nextStain ? [h.button([
        h.Class('early-teddy-care-sponge'), ...button(`soap:${nextStain}`, t('earlyTeddySponge', language)),
        h.Attribute('data-early-drag', 'soap'),
      ], [])] : [h.span([h.Class('early-teddy-care-clean'), h.AriaHidden(true)], ['✧', '✦', '✧'])]),
    ] : []),
    ...(bed ? [
      h.button([h.Class('early-teddy-care-lamp'), ...button('lamp', t('earlyTeddyLamp', language)), h.AriaPressed(String(!care.night))],
        [h.span([h.AriaHidden(true)], [])]),
      h.button([h.Class('early-teddy-care-blanket'), ...button('blanket', t('earlyTeddyBlanket', language)),
        h.AriaPressed(String(care.tucked)), h.Attribute('data-early-drag', 'blanket')], [h.span([h.AriaHidden(true)], ['✦'])]),
      ...(care.night ? [h.div([h.Class('early-teddy-care-stars'), h.Role('group'), h.AriaLabel(t('earlyTeddyNightSky', language))], [
        h.svg([h.ViewBox('0 0 100 100'), h.Attribute('preserveAspectRatio', 'none'), h.AriaHidden(true), h.Attribute('focusable', 'false')],
          teddyStars.slice(1).flatMap((id, index) => {
            if (!care.stars.includes(id) || !care.stars.includes(teddyStars[index]!)) return []
            const [x1, y1] = starSpots[index]!
            const [x2, y2] = starSpots[index + 1]!
            return [h.line([h.Key(id), h.Attribute('x1', String(x1)), h.Attribute('y1', String(y1)),
              h.Attribute('x2', String(x2)), h.Attribute('y2', String(y2)), h.Stroke('#ffde95'),
              h.StrokeWidth('1.5'), h.Attribute('vector-effect', 'non-scaling-stroke'), h.Attribute('stroke-dasharray', '3 3')], [])]
          })),
        ...teddyStars.map((id, index) => {
          const [x, y] = starSpots[index]!
          return h.button([h.Class('early-teddy-care-star'), ...button(`star:${id}`, t('earlyTeddyLightStar', language)),
            h.AriaPressed(String(care.stars.includes(id))), h.Attribute('data-star', id),
            h.Style({ '--star-x': `${x}%`, '--star-y': `${y}%` })],
          [h.span([h.AriaHidden(true)], [care.stars.includes(id) ? '✦' : '✧'])])
        }),
      ])] : []),
    ] : []),
    h.div([h.Class('early-teddy-care-doors'), h.Role('group'), h.AriaLabel(t('earlyTeddyRooms', language))],
      teddyCareRooms.map(room => h.button([h.Class('early-teddy-care-door'), ...button(room.id, t(room.label, language)),
        h.AriaPressed(String(care.room === room.id))], [h.span([h.AriaHidden(true)], [room.symbol])]))),
    h.p([h.Class('early-teddy-accessible'), h.Role('status'), h.AriaLive('polite')], [
      eating ? t(eating.label, language) : lastStain ? t('earlyTeddyClean', language) : '',
    ]),
  ])
}
