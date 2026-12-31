import { Effect, Match as M, Queue, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { chime, pop } from '../audio'
import { normalizeLanguage, t, tf, type StringKey } from '../i18n'
import { speak, type SpeechOptions } from '../speech'
import { chartAt, charts, follow, pickup } from './dotStars'
import { actionIcon, starView, toolIcon } from './dotStarsArt'
import sceneStyle from '../styles/dotShapes.css?url'
import { BOARD_WIDTH, BOARD_HEIGHT, DOT_COLORS, MAX_DOTS, clampPoint, edgesFor, hasRoomFor, isPolygon, shapeKind, validId, validPoint } from './dotShapesDomain'
import { createDotShapesRuntime } from './dotShapesRuntime'

const Point = S.Struct({ x: S.Number, y: S.Number })
const Trace = S.Struct({ id: S.Int, count: S.Int, point: Point })
const Dot = S.Struct({ id: S.Number, x: S.Number, y: S.Number })
const Contact = S.Struct({ id: S.Number, dotId: S.NullOr(S.Number), point: Point, offset: Point })
export const Model = S.Struct({
  points: S.Array(Dot), contacts: S.Array(Contact), revision: S.Number, nextDotId: S.Number,
  cursor: Point, cursorVisible: S.Boolean,
  stars: S.Boolean, picture: S.Int, lit: S.Int, traces: S.Array(Trace),
})
export type Model = typeof Model.Type
export const ContactStarted = m('DotShapesContactStarted', { id: S.Number, x: S.Number, y: S.Number, dotId: S.NullOr(S.Number), revision: S.Number })
export const ContactMoved = m('DotShapesContactMoved', { id: S.Number, x: S.Number, y: S.Number, revision: S.Number })
export const ContactEnded = m('DotShapesContactEnded', { id: S.Number, x: S.Number, y: S.Number, moved: S.Boolean, revision: S.Number })
export const ContactCancelled = m('DotShapesContactCancelled', { id: S.Number, revision: S.Number })
export const KeyboardPressed = m('DotShapesKeyboardPressed', { key: S.String, dotId: S.NullOr(S.Number), shift: S.Boolean, revision: S.Number })
export const SetStars = m('DotShapesSetStars', { enabled: S.Boolean })
export const ChangedPicture = m('DotShapesChangedPicture', { step: S.Literals([-1, 1]) })
export const HeardPicture = m('DotShapesHeardPicture', { revision: S.Int })
export const Undo = m('DotShapesUndo')
export const Clear = m('DotShapesClear')
export const SoundPlayed = m('DotShapesSoundPlayed')
export const Message = S.Union([ContactStarted, ContactMoved, ContactEnded, ContactCancelled, KeyboardPressed, SetStars, ChangedPicture, HeardPicture, Undo, Clear, SoundPlayed])
export type Message = typeof Message.Type

export const init = (): Model => ({ points: [], contacts: [], stars: false, picture: 0, lit: 0, traces: [], revision: 0, nextDotId: 0, cursor: { x: 500, y: 350 }, cursorVisible: false })
export const interrupt = (model: Model): Model => ({ ...model, revision: model.revision + 1, contacts: [], traces: [], cursorVisible: false })
export const displayPoints = (model: Model) => model.points.map(dot => {
  const contact = model.contacts.find(contact => contact.dotId === dot.id)
  return contact ? { ...dot, ...contact.point } : dot
})
const undo = (model: Model): Model => model.stars
  ? { ...interrupt(model), lit: Math.max(0, model.lit - 1) }
  : { ...interrupt(model), points: model.points.slice(0, -1) }
const sounded = (model: Model, muted: boolean): readonly [Model, ReadonlyArray<Command.Command<Message>>] => [model, muted ? [] : [{
  name: 'DotShapesPlayPop', effect: pop(SoundPlayed()).effect.pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
}]]
const place = (model: Model, point: typeof Point.Type, muted: boolean): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (!validPoint(point) || model.points.length >= MAX_DOTS || !validId(model.nextDotId)) return [model, []]
  const position = clampPoint(point)
  if (!hasRoomFor(displayPoints(model), position)) return [model, []]
  return sounded({ ...model, points: [...model.points, { id: model.nextDotId, ...position }], nextDotId: model.nextDotId + 1 }, muted)
}
const DIRECTIONS: Readonly<Record<string, readonly [number, number]>> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }

type Result = readonly [Model, ReadonlyArray<Command.Command<Message>>]
export const update = (model: Model, message: Message, language: string, muted: boolean, speech: SpeechOptions): Result => {
  const chart = chartAt(model.picture)
  const complete = model.lit === chart.stars.length
  const say = () => speak(t(chart.puzzle.nameKey, language), SoundPlayed(), { ...speech, lang: language })
  const settle = (next: Model, count: number): Result => {
    if (count <= model.lit || count > chart.stars.length) return [next, []]
    const lit = { ...next, lit: count }
    return count === chart.stars.length
      ? [interrupt(lit), muted ? [] : [chime(SoundPlayed()), say()]]
      : sounded(lit, muted)
  }
  return M.value(message).pipe(M.withReturnType<Result>(), M.tagsExhaustive({
    DotShapesSetStars: ({ enabled }) => enabled === model.stars || typeof enabled !== 'boolean' ? [model, []]
      : [{ ...interrupt(model), stars: enabled }, []],
    DotShapesChangedPicture: ({ step }) => model.stars && (step === 1 || step === -1)
      ? [{ ...interrupt(model), picture: (model.picture + charts.length + step) % charts.length, lit: 0 }, []]
      : [model, []],
    DotShapesHeardPicture: ({ revision }) => model.stars && complete && !muted && revision === model.revision
      ? [model, [say()]] : [model, []],
    DotShapesContactStarted: msg => {
      if (model.stars) {
        if (complete || msg.revision !== model.revision || !validId(msg.id) || !validPoint(msg) ||
            model.traces.length >= MAX_DOTS || model.traces.some(t => t.id === msg.id)) return [model, []]
        const point = { x: msg.x, y: msg.y }
        const count = pickup(chart.stars, Math.max(model.lit, ...model.traces.map(t => t.count)), point, msg.dotId)
        if (count === null) return [model, []]
        return [{ ...model, traces: [...model.traces, { id: msg.id, point, count }] }, []]
      }
      if (msg.revision !== model.revision || !validId(msg.id) || !validPoint(msg) || model.contacts.some(contact => contact.id === msg.id) ||
        model.contacts.length >= MAX_DOTS || (msg.dotId === null ? model.points.length >= MAX_DOTS :
          !validId(msg.dotId) || !model.points.some(dot => dot.id === msg.dotId) || model.contacts.some(contact => contact.dotId === msg.dotId))) return [model, []]
      const dot = model.points.find(dot => dot.id === msg.dotId)
      const point = dot ? { x: dot.x, y: dot.y } : clampPoint(msg)
      const offset = dot ? { x: dot.x - msg.x, y: dot.y - msg.y } : { x: 0, y: 0 }
      return [{ ...model, cursorVisible: false, contacts: [...model.contacts, { id: msg.id, dotId: msg.dotId, point, offset }] }, []]
    },
    DotShapesContactMoved: msg => {
      if (model.stars) {
        const trace = model.traces.find(t => t.id === msg.id)
        if (msg.revision !== model.revision || !trace || !validPoint(msg) || complete) return [model, []]
        const count = follow(chart.stars, Math.max(model.lit, trace.count), trace.point, msg)
        const point = { x: msg.x, y: msg.y }
        return [{ ...model, traces: model.traces.map(t => t === trace ? { ...t, point, count } : t) }, []]
      }
      const contact = model.contacts.find(contact => contact.id === msg.id)
      if (msg.revision !== model.revision || !validId(msg.id) || !validPoint(msg) || !contact) return [model, []]
      const point = clampPoint({ x: msg.x + contact.offset.x, y: msg.y + contact.offset.y })
      if (contact.dotId !== null && !hasRoomFor(displayPoints(model), point, contact.dotId)) return [model, []]
      return [{ ...model, contacts: model.contacts.map(current => current.id === msg.id ? { ...current, point } : current) }, []]
    },
    DotShapesContactEnded: msg => {
      if (model.stars) {
        const trace = model.traces.find(t => t.id === msg.id)
        if (msg.revision !== model.revision || !trace || complete) return [model, []]
        const next = { ...model, traces: model.traces.filter(t => t !== trace) }
        return validPoint(msg) ? settle(next, follow(chart.stars, Math.max(model.lit, trace.count), trace.point, msg)) : [next, []]
      }
      const contact = model.contacts.find(contact => contact.id === msg.id)
      if (msg.revision !== model.revision || !validId(msg.id) || !contact) return [model, []]
      const next = { ...model, contacts: model.contacts.filter(current => current.id !== msg.id) }
      if (!validPoint(msg)) return [next, []]
      if (contact.dotId === null) return msg.moved ? [next, []] : place(next, msg, muted)
      const point = clampPoint({ x: msg.x + contact.offset.x, y: msg.y + contact.offset.y })
      const dot = model.points.find(dot => dot.id === contact.dotId)
      if (!dot || !hasRoomFor(displayPoints(next), point, dot.id) || dot.x === point.x && dot.y === point.y) return [next, []]
      return sounded({ ...next, points: next.points.map(current => current.id === dot.id ? { ...dot, ...point } : current) }, muted)
    },
    DotShapesContactCancelled: msg => {
      if (msg.revision !== model.revision || !validId(msg.id)) return [model, []]
      if (model.stars) return model.traces.some(t => t.id === msg.id)
        ? [{ ...model, traces: model.traces.filter(t => t.id !== msg.id) }, []] : [model, []]
      return model.contacts.some(contact => contact.id === msg.id)
        ? [{ ...model, contacts: model.contacts.filter(contact => contact.id !== msg.id) }, []] : [model, []]
    },
    DotShapesKeyboardPressed: msg => {
      if (model.stars) {
        if (msg.revision !== model.revision || (msg.dotId !== null && msg.dotId !== model.lit)) return [model, []]
        if (msg.key === 'Backspace') return [undo(model), []]
        if (msg.key === 'Escape') return [interrupt(model), []]
        return !complete && !model.traces.length && (msg.key === 'Enter' || msg.key === ' ') ? settle(model, model.lit + 1) : [model, []]
      }
      if (msg.revision !== model.revision || msg.dotId !== null && (!validId(msg.dotId) || !model.points.some(dot => dot.id === msg.dotId))) return [model, []]
      if (msg.key === 'Backspace') return [undo(model), []]
      if (msg.key === 'Escape') return [interrupt(model), []]
      if (msg.key === 'Enter' || msg.key === ' ') return msg.dotId === null ? place({ ...model, cursorVisible: true }, model.cursor, muted) : [model, []]
      const direction = Object.hasOwn(DIRECTIONS, msg.key) ? DIRECTIONS[msg.key] : undefined
      if (!direction) return [model, []]
      const dot = model.points.find(dot => dot.id === msg.dotId)
      if (dot && model.contacts.some(contact => contact.dotId === dot.id)) return [model, []]
      const from = dot ?? model.cursor
      const step = msg.shift ? 100 : 25
      const point = clampPoint({ x: from.x + direction[0] * step, y: from.y + direction[1] * step })
      return dot ? hasRoomFor(displayPoints(model), point, dot.id) ? [{ ...model, points: model.points.map(current => current.id === dot.id ? { ...dot, ...point } : current) }, []] : [model, []]
        : [{ ...model, cursor: point, cursorVisible: true }, []]
    },
    DotShapesUndo: () => [undo(model), []],
    DotShapesClear: () => [model.stars ? { ...interrupt(model), lit: 0 } : { ...interrupt(model), points: [] }, []],
    DotShapesSoundPlayed: () => [model, []],
  }))
}

export const mountDotShapes = (element: Element): Stream.Stream<Message> => Stream.callback<Message>(queue => Effect.gen(function* () {
  yield* Render.afterCommit
  yield* Effect.acquireRelease(Effect.sync(() => createDotShapesRuntime(element as HTMLElement, {
    started: (id, x, y, dotId, revision) => Queue.offerUnsafe(queue, ContactStarted({ id, x, y, dotId, revision })),
    moved: (id, x, y, revision) => Queue.offerUnsafe(queue, ContactMoved({ id, x, y, revision })),
    ended: (id, x, y, moved, revision) => Queue.offerUnsafe(queue, ContactEnded({ id, x, y, moved, revision })),
    cancelled: (id, revision) => Queue.offerUnsafe(queue, ContactCancelled({ id, revision })),
    keyboard: (key, dotId, shift, revision) => Queue.offerUnsafe(queue, KeyboardPressed({ key, dotId, shift, revision })),
  })), cleanup => Effect.sync(cleanup))
  return yield* Effect.never
}))

const SHAPE_KEYS: Record<Exclude<ReturnType<typeof shapeKind>, 'polygon'>, StringKey> = {
  empty: 'dotShapesEmpty', dot: 'dotShapesDot', line: 'dotShapesLine', triangle: 'dotShapesTriangle', quadrilateral: 'dotShapesQuadrilateral',
  pentagon: 'dotShapesPentagon', hexagon: 'dotShapesHexagon', heptagon: 'dotShapesHeptagon', octagon: 'dotShapesOctagon', nonagon: 'dotShapesNonagon', decagon: 'dotShapesDecagon',
}
export const view = (model: Model, language: string, muted: boolean) => {
  const h = html<Message>()
  const points = displayPoints(model)
  const numbers = new Intl.NumberFormat(normalizeLanguage(language))
  const kind = shapeKind(points)
  const shape = kind === 'polygon' ? tf('dotShapesPolygon', language, numbers.format(points.length)) : t(SHAPE_KEYS[kind], language)
  const { puzzle, stars } = chartAt(model.picture)
  const done = model.lit === stars.length
  const inactive = model.stars ? !model.lit && !model.traces.length : !model.points.length && !model.contacts.length
  const input = [
    h.Attribute('role', 'group'), h.Attribute('tabindex', '0'), h.Attribute('data-multitouch-owned', 'true'),
    h.DataAttribute('dot-shapes-revision', String(model.revision)), h.OnMount({ name: 'dotShapesInput', f: mountDotShapes }),
  ]
  const tool = (enabled: boolean) => {
    const label = t(enabled ? 'dotStars' : 'dotCanvas', language)
    return h.button([h.Title(label), h.AriaLabel(label), h.AriaPressed(String(model.stars === enabled)),
      h.OnClick(SetStars({ enabled }))], [toolIcon(enabled)])
  }
  const icon = (label: string, symbol: '◀' | '▶' | 'undo' | 'clear' | 'restart', message: Message, disabled = false) =>
    h.button([h.AriaLabel(label), h.Title(label), h.OnClick(message), h.Disabled(disabled)],
      [symbol === '◀' || symbol === '▶' ? h.span([h.AriaHidden(true)], [symbol]) : actionIcon(symbol)])
  const night = () => h.div([h.Key('star-canvas'), h.Class('dot-stars-night')], [
    h.div([h.Class('dot-stars-map'), h.AriaLabel(t('dotStarBoard', language)), ...input],
      starView(model, language, numbers)),
    done && !muted ? h.button([h.Class('dot-stars-listen'), h.AriaLabel(t(puzzle.nameKey, language)),
      h.OnClick(HeardPicture({ revision: model.revision }))], [h.span([h.AriaHidden(true)], ['🔊'])]) : null,
  ])
  return h.div([h.Class('page dot-shapes-page')], [
    h.link([h.Rel('stylesheet'), h.Href(sceneStyle)]),
    h.div([h.Class('card dot-shapes-card')], [
    h.div([h.Class('dot-shapes-toolbar')], [
      h.h1([h.Class('title')], [t('dotShapesTitle', language)]),
      h.div([h.Class('dot-shapes-actions'), h.Role('group'), h.AriaLabel(t('dotShapesTitle', language))], [
        tool(false), tool(true),
        icon(t('dotShapesUndo', language), 'undo', Undo(), inactive),
        icon(t('clear', language), model.stars ? 'restart' : 'clear', Clear(), inactive),
      ]),
    ]),
    model.stars ? night() : h.div([
      h.Key('free-canvas'), h.Class('dot-shapes-board'), ...input, h.AriaLabel(t('dotShapesBoard', language)),
      h.Attribute('aria-describedby', 'dot-shapes-keyboard'),
    ], [
      h.svg([h.Class('dot-shapes-lines'), h.ViewBox(`0 0 ${BOARD_WIDTH} ${BOARD_HEIGHT}`), h.Attribute('preserveAspectRatio', 'none'), h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.defs([], [h.linearGradient([h.Id('dot-shapes-fill'), h.Attribute('x1', '0%'), h.Attribute('y1', '0%'), h.Attribute('x2', '100%'), h.Attribute('y2', '100%')],
          [DOT_COLORS[0]!, DOT_COLORS[2]!, DOT_COLORS[4]!].map((color, index) => h.stop([h.Attribute('offset', `${index * 50}%`), h.Attribute('stop-color', color)], [])))]),
        ...(isPolygon(points) ? [h.path([h.Class('dot-shapes-fill'), h.D(`${points.map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`).join(' ')} Z`), h.Fill('url(#dot-shapes-fill)'), h.Attribute('fill-rule', 'evenodd')], [])] : []),
        ...edgesFor(points).map(edge => h.line([h.Class('dot-shapes-edge'), h.Key(`edge-${edge.from.id}-${edge.to.id}`), h.X1(String(edge.from.x)), h.Y1(String(edge.from.y)), h.X2(String(edge.to.x)), h.Y2(String(edge.to.y)), h.Stroke(edge.color), h.Attribute('vector-effect', 'non-scaling-stroke')], [])),
      ]),
      ...points.map((dot, index) => h.button([
        h.Class(model.contacts.some(contact => contact.dotId === dot.id) ? 'dot-shapes-point dot-shapes-point--dragging' : 'dot-shapes-point'), h.Key(`dot-${dot.id}`), h.Attribute('type', 'button'),
        h.Attribute('data-dot-shapes-id', String(dot.id)), h.Attribute('aria-label', tf('dotShapesDotLabel', language, numbers.format(index + 1))),
        h.Attribute('aria-describedby', 'dot-shapes-keyboard'), h.Style({ left: `${dot.x / 10}%`, top: `${dot.y / 7}%`, '--dot-shapes-color': DOT_COLORS[index % DOT_COLORS.length]! }),
      ], [h.span([h.Class('dot-shapes-dot-core'), h.AriaHidden(true)], [])])),
      ...(model.cursorVisible ? [h.span([h.Class('dot-shapes-cursor'), h.AriaHidden(true), h.Style({ left: `${model.cursor.x / 10}%`, top: `${model.cursor.y / 7}%` })], [])] : []),
    ]),
    model.stars ? h.div([h.Class('dot-stars-nav'), h.Dir('ltr')], [
      icon(t('dotStarBack', language), '◀', ChangedPicture({ step: -1 })),
      h.p([h.Class('dot-shapes-status'), h.Role('status'), h.Attribute('aria-live', 'polite'), h.Dir('auto')], [
        done ? t(puzzle.nameKey, language) : numbers.format(model.lit) + ' / ' + numbers.format(stars.length),
      ]),
      icon(t('dotStarNext', language), '▶', ChangedPicture({ step: 1 })),
    ]) : null,
    !model.stars ? h.p([h.Id('dot-shapes-keyboard'), h.Class('dot-shapes-keyboard-hint')], [t('dotShapesKeyboard', language)]) : null,
    !model.stars ? h.p([h.Class('dot-shapes-status'), h.Role('status'), h.Attribute('aria-live', 'polite'), h.Attribute('aria-atomic', 'true')],
      [tf('dotShapesStatus', language, shape, numbers.format(points.length))]) : null,
  ])])
}
