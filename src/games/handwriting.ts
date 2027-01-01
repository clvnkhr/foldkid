import { Effect, Match as M, Queue, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'

import { chime } from '../audio'
import { normalizeLanguage, t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import {
  HANDWRITING_LETTERS, HANDWRITING_WORDS, HANDWRITING_NUMBERS, HANDWRITING_TOLERANCE,
  advanceHandwritingStroke, handwritingGuide, handwritingPath, handwritingResumeDistance, type HandwritingPoint, type HandwritingStroke,
} from './handwritingPaths'
import { writingButton } from './handwritingControls'
import { createHandwritingRuntime } from './handwritingRuntime'

export const Mode = S.Literals(['letters', 'words', 'numbers'])
export const LetterCase = S.Literals(['upper', 'lower'])
export const Style = S.Literals(['print', 'cursive'])
const Point = S.Struct({ x: S.Number, y: S.Number })
const Contact = S.Struct({ id: S.Number, stroke: S.Number, point: Point })
const Pen = S.Struct({ stroke: S.Number, point: Point })
export const Model = S.Struct({
  mode: Mode, style: Style, letterCase: LetterCase, letterIndex: S.Number, wordIndex: S.Number, numberIndex: S.Number,
  revision: S.Number, targetPage: S.Number, randomRequest: S.Number, progress: S.Array(S.Number), contacts: S.Array(Contact),
  pen: S.NullOr(Pen), celebrated: S.Boolean,
})
export type Model = typeof Model.Type

export const SetMode = m('HandwritingSetMode', { mode: Mode })
export const SetCase = m('HandwritingSetCase', { letterCase: LetterCase })
export const SetStyle = m('HandwritingSetStyle', { style: Style })
export const SelectedTarget = m('HandwritingSelectedTarget', { index: S.Number })
export const NextTarget = m('HandwritingNextTarget')
export const PreviousTarget = m('HandwritingPreviousTarget')
export const NextTargetPage = m('HandwritingNextTargetPage')
export const RandomTarget = m('HandwritingRandomTarget')
export const RandomTargetSelected = m('HandwritingRandomTargetSelected', { index: S.Number, revision: S.Number, request: S.Number })
export const Restarted = m('HandwritingRestarted')
export const PenStarted = m('HandwritingPenStarted', { id: S.Number, x: S.Number, y: S.Number, revision: S.Number })
export const PenMoved = m('HandwritingPenMoved', { id: S.Number, points: S.Array(Point), revision: S.Number })
export const PenEnded = m('HandwritingPenEnded', { id: S.Number, revision: S.Number })
export const PenCancelled = m('HandwritingPenCancelled', { id: S.Number, revision: S.Number })
export const KeyboardPressed = m('HandwritingKeyboardPressed', { key: S.String, revision: S.Number })
export const KeyboardLifted = m('HandwritingKeyboardLifted', { revision: S.Number })
export const SoundPlayed = m('HandwritingSoundPlayed')
export const TargetSpoken = m('HandwritingTargetSpoken')
export const Message = S.Union([
  SetMode, SetCase, SetStyle, SelectedTarget, NextTarget, PreviousTarget, NextTargetPage, RandomTarget, RandomTargetSelected, Restarted,
  PenStarted, PenMoved, PenEnded, PenCancelled, KeyboardPressed, KeyboardLifted, SoundPlayed, TargetSpoken,
])
export type Message = typeof Message.Type

const targetIndex = (model: Model): number => model.mode === 'letters' ? model.letterIndex : model.mode === 'words' ? model.wordIndex : model.numberIndex
export const HANDWRITING_CHOICES_PER_PAGE = 6
export const currentGuide = (model: Model) => handwritingGuide(model.mode, model.mode === 'words' ? 'lower' : model.letterCase, targetIndex(model), model.style)
export const init = (): Model => ({
  mode: 'letters', style: 'print', letterCase: 'upper', letterIndex: 0, wordIndex: 0, numberIndex: 0, revision: 0, targetPage: 0, randomRequest: 0,
  progress: handwritingGuide('letters', 'upper', 0).strokes.map(() => 0), contacts: [], pen: null, celebrated: false,
})
export const completedStrokes = (model: Model): number => currentGuide(model).strokes.filter((stroke, index) => model.progress[index] === stroke.length).length
export const isComplete = (model: Model): boolean => completedStrokes(model) === currentGuide(model).strokes.length

const reset = (model: Model, patch: Partial<Pick<Model, 'mode' | 'style' | 'letterCase' | 'letterIndex' | 'wordIndex' | 'numberIndex'>> = {}): Model => {
  const next = { ...model, ...patch }
  return { ...next, revision: model.revision + 1, targetPage: Math.floor(targetIndex(next) / HANDWRITING_CHOICES_PER_PAGE), progress: currentGuide(next).strokes.map(() => 0), contacts: [], pen: null, celebrated: false }
}
const resumableProgress = (model: Model, stroke: number): Model['progress'] => {
  const length = currentGuide(model).strokes[stroke]!.length
  if (model.celebrated || model.progress[stroke] !== length) return model.progress
  const progress = [...model.progress]
  progress[stroke] = Math.max(0, length - 1)
  return progress
}
// Keep the colored writing and leave an unreleased final stroke resumable after navigation.
export const interrupt = (model: Model): Model => ({
  ...model, revision: model.revision + 1, contacts: [], pen: null,
  progress: isComplete(model) && !model.celebrated
    ? resumableProgress(model, model.contacts.at(-1)?.stroke ?? model.pen?.stroke ?? currentGuide(model).strokes.length - 1) : model.progress,
})
const targetCount = (model: Model): number => model.mode === 'letters' ? HANDWRITING_LETTERS.length : model.mode === 'words' ? HANDWRITING_WORDS.length : HANDWRITING_NUMBERS.length
const select = (model: Model, index: number): Model => reset(model, model.mode === 'letters' ? { letterIndex: index } : model.mode === 'words' ? { wordIndex: index } : { numberIndex: index })
const validId = (id: number): boolean => Number.isSafeInteger(id) && id >= 0
const validPoint = (point: HandwritingPoint): boolean => [point.x, point.y].every(value => Number.isFinite(value) && Math.abs(value) < 10000)
const KEY_DIRECTIONS: Readonly<Record<string, readonly [number, number]>> = { ArrowLeft: [-6, 0], ArrowRight: [6, 0], ArrowUp: [0, -6], ArrowDown: [0, 6] }

const nextStroke = (model: Model, point?: HandwritingPoint): number => {
  const strokes = currentGuide(model).strokes
  let nearest = -1
  let distance = HANDWRITING_TOLERANCE
  let resumed = -1
  let resumeDistance = HANDWRITING_TOLERANCE
  strokes.forEach((stroke, index) => {
    const next = stroke[model.progress[index]!]
    if (!next || model.contacts.some(contact => contact.stroke === index) || model.pen?.stroke === index) return
    const previous = stroke[Math.max(0, model.progress[index]! - 1)]!
    const gap = point ? Math.min(Math.hypot(point.x - next.x, point.y - next.y), Math.hypot(point.x - previous.x, point.y - previous.y)) : 0
    if (gap < distance || (nearest < 0 && gap <= distance)) { nearest = index; distance = gap }
    const behind = point ? handwritingResumeDistance(stroke, model.progress[index]!, point) : 0
    if (behind < resumeDistance || (resumed < 0 && behind <= resumeDistance)) { resumed = index; resumeDistance = behind }
  })
  return nearest >= 0 ? nearest : resumed
}

const continueStroke = (
  strokes: ReadonlyArray<HandwritingStroke>, progress: ReadonlyArray<number>, occupied: ReadonlySet<number>,
  from: HandwritingPoint, to: HandwritingPoint,
): { index: number; progress: number } | undefined => {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const distanceSquared = dx * dx + dy * dy
  if (distanceSquared === 0) return undefined
  let closest = HANDWRITING_TOLERANCE
  let result: { index: number; progress: number } | undefined
  strokes.forEach((stroke, index) => {
    const written = progress[index]!
    if (written >= stroke.length || occupied.has(index)) return
    const start = stroke[Math.max(0, written - 1)]!
    const fraction = Math.max(0, Math.min(1, ((start.x - from.x) * dx + (start.y - from.y) * dy) / distanceSquared))
    const entry = { x: from.x + fraction * dx, y: from.y + fraction * dy }
    const gap = Math.hypot(entry.x - start.x, entry.y - start.y)
    if (gap > closest) return
    // Passing a start while returning to another stroke should not grab a crossbar.
    const ahead = stroke[Math.min(written + 2, stroke.length - 1)]!
    const along = dx * (ahead.x - start.x) + dy * (ahead.y - start.y)
    if (stroke.length > 2 && along <= .6 * Math.sqrt(distanceSquared) * Math.hypot(ahead.x - start.x, ahead.y - start.y)) return
    const advanced = advanceHandwritingStroke(stroke, written, entry, to)
    if (advanced <= written) return
    closest = gap
    result = { index, progress: advanced }
  })
  return result
}

const celebrate = (model: Model, muted: boolean, speech: SpeechOptions): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if (!isComplete(model) || model.celebrated) return [model, []]
  return [{ ...model, celebrated: true }, muted ? [] : [{
    name: 'HandwritingPlayChime', effect: chime(SoundPlayed()).effect.pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
  }, {
    name: 'HandwritingSpeakTarget', effect: Effect.sync(() => {
      const text = currentGuide(model).text
      speakNow(model.mode === 'letters' ? tf('handwritingSpokenLetter', 'en', text, model.letterCase) : text, { ...speech, lang: 'en' })
      return TargetSpoken()
    }).pipe(Effect.catchCause(() => Effect.succeed(TargetSpoken()))),
  }]]
}

export const update = (model: Model, message: Message, muted: boolean, speech: SpeechOptions = {}): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(), M.tagsExhaustive({
    HandwritingSetMode: msg => (msg.mode === 'letters' || msg.mode === 'words' || msg.mode === 'numbers') && msg.mode !== model.mode ? [reset(model, { mode: msg.mode }), []] : [model, []],
    HandwritingSetCase: msg => model.mode === 'letters' && (msg.letterCase === 'upper' || msg.letterCase === 'lower') && msg.letterCase !== model.letterCase
      ? [reset(model, { letterCase: msg.letterCase }), []] : [model, []],
    HandwritingSetStyle: msg => model.mode !== 'numbers' && (msg.style === 'print' || msg.style === 'cursive') && msg.style !== model.style
      ? [reset(model, { style: msg.style }), []] : [model, []],
    HandwritingSelectedTarget: msg => Number.isSafeInteger(msg.index) && msg.index >= 0 && msg.index < targetCount(model) &&
      msg.index !== targetIndex(model) ? [select(model, msg.index), []] : [model, []],
    HandwritingNextTarget: () => [select(model, (targetIndex(model) + 1) % targetCount(model)), []],
    HandwritingPreviousTarget: () => [select(model, (targetIndex(model) + targetCount(model) - 1) % targetCount(model)), []],
    HandwritingNextTargetPage: () => [{ ...model, targetPage: (model.targetPage + 1) % Math.ceil(targetCount(model) / HANDWRITING_CHOICES_PER_PAGE) }, []],
    HandwritingRandomTarget: () => {
      const request = model.randomRequest + 1
      const count = targetCount(model)
      const selected = targetIndex(model)
      const result = (index: number) => RandomTargetSelected({ index, revision: model.revision, request })
      return [{ ...model, randomRequest: request }, [{ name: 'HandwritingChooseRandomTarget', effect: Effect.sync(() => {
        const offset = Math.floor(Math.random() * (count - 1))
        return result(offset >= selected ? offset + 1 : offset)
      }).pipe(Effect.catchCause(() => Effect.succeed(result((selected + 1) % count)))) }]]
    },
    HandwritingRandomTargetSelected: msg => msg.revision === model.revision && Number.isSafeInteger(msg.request) && msg.request > 0 && msg.request === model.randomRequest &&
      Number.isSafeInteger(msg.index) && msg.index >= 0 && msg.index < targetCount(model) && msg.index !== targetIndex(model) ? [select(model, msg.index), []] : [model, []],
    HandwritingRestarted: () => [reset(model), []],
    HandwritingPenStarted: msg => {
      if (msg.revision !== model.revision || !validId(msg.id) || !validPoint(msg) || isComplete(model) || model.contacts.some(contact => contact.id === msg.id)) return [model, []]
      const stroke = nextStroke(model, msg)
      if (stroke < 0) return [model, []]
      const point = { x: msg.x, y: msg.y }
      const progress = [...model.progress]
      progress[stroke] = advanceHandwritingStroke(currentGuide(model).strokes[stroke]!, progress[stroke]!, point, point)
      return [{ ...model, progress, contacts: [...model.contacts, { id: msg.id, stroke, point }] }, []]
    },
    HandwritingPenMoved: msg => {
      const contact = model.contacts.find(candidate => candidate.id === msg.id)
      if (msg.revision !== model.revision || !validId(msg.id) || !contact || isComplete(model) || msg.points.length === 0 || msg.points.length > 256 || !msg.points.every(validPoint)) return [model, []]
      const progress = [...model.progress]
      const strokes = currentGuide(model).strokes
      const occupied = new Set(model.contacts.filter(candidate => candidate.id !== msg.id).map(candidate => candidate.stroke))
      if (model.pen) occupied.add(model.pen.stroke)
      let stroke = contact.stroke
      let point = contact.point
      for (const next of msg.points) {
        const samples = strokes[stroke]!
        if (progress[stroke]! < samples.length) {
          progress[stroke] = advanceHandwritingStroke(samples, progress[stroke]!, point, next)
        } else {
          const continuation = continueStroke(strokes, progress, occupied, point, next)
          if (continuation) {
            stroke = continuation.index
            progress[stroke] = continuation.progress
          }
        }
        point = next
      }
      return [{ ...model, progress, contacts: model.contacts.map(candidate => candidate.id === msg.id ? { ...contact, stroke, point } : candidate) }, []]
    },
    HandwritingPenEnded: msg => {
      if (msg.revision !== model.revision || !validId(msg.id) || !model.contacts.some(contact => contact.id === msg.id)) return [model, []]
      return celebrate({ ...model, contacts: model.contacts.filter(contact => contact.id !== msg.id) }, muted, speech)
    },
    HandwritingPenCancelled: msg => {
      const contact = model.contacts.find(contact => contact.id === msg.id)
      return msg.revision === model.revision && validId(msg.id) && contact
        ? [{ ...model, progress: resumableProgress(model, contact.stroke), contacts: model.contacts.filter(contact => contact.id !== msg.id) }, []] : [model, []]
    },
    HandwritingKeyboardLifted: msg => msg.revision === model.revision && model.pen ? [{ ...model, pen: null }, []] : [model, []],
    HandwritingKeyboardPressed: msg => {
      if (msg.revision !== model.revision) return [model, []]
      if (msg.key === 'Enter' || msg.key === ' ') return celebrate({ ...model, pen: null }, muted, speech)
      const direction = Object.hasOwn(KEY_DIRECTIONS, msg.key) ? KEY_DIRECTIONS[msg.key] : undefined
      if (!direction || isComplete(model)) return [model, []]
      const stroke = model.pen?.stroke ?? nextStroke(model)
      if (stroke < 0) return [model, []]
      const samples = currentGuide(model).strokes[stroke]!
      const from = model.pen?.point ?? samples[model.progress[stroke]!]!
      const point = { x: Math.max(0, Math.min(currentGuide(model).width, from.x + direction[0]!)), y: Math.max(0, Math.min(160, from.y + direction[1]!)) }
      const progress = [...model.progress]
      progress[stroke] = advanceHandwritingStroke(samples, progress[stroke]!, from, point)
      return celebrate({ ...model, progress, pen: { stroke, point } }, muted, speech)
    },
    HandwritingSoundPlayed: () => [model, []],
    HandwritingTargetSpoken: () => [model, []],
  }))

export const mountHandwriting = (element: Element): Stream.Stream<Message> => Stream.callback<Message>(queue => Effect.gen(function* () {
  yield* Render.afterCommit
  yield* Effect.acquireRelease(Effect.sync(() => createHandwritingRuntime(element as SVGSVGElement, {
    started: (id, x, y, revision) => Queue.offerUnsafe(queue, PenStarted({ id, x, y, revision })),
    moved: (id, points, revision) => Queue.offerUnsafe(queue, PenMoved({ id, points, revision })),
    ended: (id, revision) => Queue.offerUnsafe(queue, PenEnded({ id, revision })),
    cancelled: (id, revision) => Queue.offerUnsafe(queue, PenCancelled({ id, revision })),
  })), cleanup => Effect.sync(cleanup))
  return yield* Effect.never
}))

const COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#06b6d4', '#6366f1', '#a855f7'] as const
const strokeCues = (model: Model) => {
  const guide = currentGuide(model)
  const labels: HandwritingPoint[] = []
  return guide.strokes.map((stroke, strokeIndex) => {
    if (model.progress[strokeIndex] !== 0) return undefined
    const start = stroke[0]!
    const ahead = Math.min(3, stroke.length - 1)
    const tip = stroke[ahead]!
    const before = stroke[Math.max(0, ahead - 1)]!
    const after = stroke[Math.min(stroke.length - 1, ahead + 1)]!
    const length = Math.hypot(after.x - before.x, after.y - before.y) || 1
    const dx = (after.x - before.x) / length
    const dy = (after.y - before.y) / length
    const candidates = [0, -8, 8].flatMap(along => [1, -1].map(side => ({
      x: start.x + dx * along - dy * 13 * side, y: start.y + dy * along + dx * 13 * side,
    })))
    const clearance = (candidate: HandwritingPoint) => {
      let score = Math.min(candidate.x - 7, guide.width - candidate.x - 7, candidate.y - 7, guide.height - candidate.y - 7)
      for (const points of guide.strokes) for (const point of points)
        score = Math.min(score, Math.hypot(candidate.x - point.x, candidate.y - point.y) - 6)
      for (const label of labels) score = Math.min(score, Math.hypot(candidate.x - label.x, candidate.y - label.y) - 13)
      return score
    }
    const label = candidates.map(point => ({ point, clearance: clearance(point) }))
      .reduce((best, candidate) => candidate.clearance > best.clearance ? candidate : best).point
    labels.push(label)
    const arrow = stroke.length > 2 ? handwritingPath([
      { x: tip.x - dx * 4.4 - dy * 3, y: tip.y - dy * 4.4 + dx * 3 }, tip,
      { x: tip.x - dx * 4.4 + dy * 3, y: tip.y - dy * 4.4 - dx * 3 },
    ]) : undefined
    return { label, arrow }
  })
}
export const view = (model: Model, language: string) => {
  const h = html<Message>()
  const guide = currentGuide(model)
  const complete = isComplete(model)
  const uppercase = model.mode === 'numbers' || (model.mode === 'letters' && model.letterCase === 'upper')
  const cursive = model.style === 'cursive' && model.mode !== 'numbers'
  const numbers = new Intl.NumberFormat(normalizeLanguage(language))
  const cues = strokeCues(model)
  const index = targetIndex(model)
  const modeLabel = model.mode === 'letters' ? 'handwritingLetters' : model.mode === 'words' ? 'handwritingWords' : 'handwritingNumbers'
  const choices = model.mode === 'letters' ? HANDWRITING_LETTERS.map(letter => ({ text: model.letterCase === 'upper' ? letter.toUpperCase() : letter, emoji: '' }))
    : model.mode === 'words' ? HANDWRITING_WORDS : HANDWRITING_NUMBERS.map(text => ({ text, emoji: '' }))
  return h.div([h.Class('page handwriting-page'), h.Attribute('data-multitouch-scroll', 'true')], [h.div([h.Class('card handwriting-card'), h.Attribute('data-writing-mode', model.mode)], [
    h.h1([h.Class('title')], [t('handwritingTitle', language)]),
    h.div([h.Class('handwriting-toolbar')], [
      h.div([h.Class('handwriting-modes'), h.Attribute('role', 'group'), h.Attribute('aria-label', t('handwritingTitle', language))],
        (['letters', 'words', 'numbers'] as const).map(mode => {
          const label = t(mode === 'letters' ? 'handwritingLetters' : mode === 'words' ? 'handwritingWords' : 'handwritingNumbers', language)
          const example = mode === 'letters' ? handwritingGuide('letters', 'upper', 0).text + handwritingGuide('letters', 'lower', 0).text : mode === 'words'
            ? [HANDWRITING_WORDS[0].emoji, HANDWRITING_WORDS[0].text].join(' ') : numbers.format(123)
          return h.button([
            h.Class('handwriting-mode'), h.Type('button'), h.AriaPressed(String(model.mode === mode)),
            h.AriaLabel(label), h.Title(label), h.OnClick(SetMode({ mode })),
          ], [h.span([h.AriaHidden(true), h.Attribute('dir', 'ltr')], [example]), h.span([], [label])])
        })),
      ...(model.mode !== 'numbers' ? [h.div([h.Class('handwriting-cases'), h.Role('group'), h.AriaLabel(t('handwritingStyle', language))],
        (['print', 'cursive'] as const).map(style => {
          const label = t(style === 'print' ? 'handwritingPrint' : 'handwritingCursive', language)
          const sample = handwritingGuide('letters', 'lower', 0, style)
          return h.button([h.Class('handwriting-mode'), h.Type('button'), h.AriaPressed(String(model.style === style)),
            h.AriaLabel(label), h.Title(label), h.OnClick(SetStyle({ style })),
          ], [h.svg([
            h.ViewBox('0 45 100 100'), h.Width('34'), h.Height('34'), h.Fill('none'), h.Stroke('currentColor'),
            h.StrokeWidth('8'), h.StrokeLinecap('round'), h.Attribute('stroke-linejoin', 'round'),
            h.AriaHidden(true), h.Attribute('focusable', 'false'),
          ], sample.strokes.map(points => h.path([h.D(handwritingPath(points))], []))), h.span([], [label])])
        }))] : []),
      ...(model.mode === 'letters' ? [h.div([h.Class('handwriting-cases'), h.Attribute('role', 'group'), h.Attribute('aria-label', t('handwritingLetters', language))],
        (['upper', 'lower'] as const).map(letterCase => h.button([h.Class('handwriting-case'), h.Attribute('type', 'button'), h.Attribute('aria-pressed', String(model.letterCase === letterCase)), h.Attribute('aria-label', t(letterCase === 'upper' ? 'handwritingUppercaseLabel' : 'handwritingLowercaseLabel', language)), h.OnClick(SetCase({ letterCase }))], [t(letterCase === 'upper' ? 'handwritingUppercase' : 'handwritingLowercase', language)])))] : []),
    ]),
    h.div([h.Class(cursive ? 'handwriting-choices handwriting-cursive' : 'handwriting-choices'), h.Attribute('role', 'group'), h.Attribute('aria-label', t(modeLabel, language))],
      [...choices.slice(model.targetPage * HANDWRITING_CHOICES_PER_PAGE, (model.targetPage + 1) * HANDWRITING_CHOICES_PER_PAGE).map((target, offset) => {
        const targetIndex = model.targetPage * HANDWRITING_CHOICES_PER_PAGE + offset
        return h.button([
          h.Class('handwriting-choice'), h.Key(`${model.mode}-${targetIndex}`), h.Attribute('type', 'button'), h.Attribute('aria-pressed', String(index === targetIndex)), h.OnClick(SelectedTarget({ index: targetIndex })),
        ], [h.span([h.AriaHidden(true)], [target.emoji]), h.span([h.Attribute('dir', 'ltr')], [target.text])])
      }), writingButton<Message>(h, 'skip', t('handwritingMore', language), NextTargetPage(), 'handwriting-more')]),
    h.div([h.Class(cursive ? 'handwriting-target handwriting-cursive' : 'handwriting-target'), h.Attribute('dir', 'ltr')], [h.span([h.AriaHidden(true)], [guide.emoji]), guide.text]),
    h.div([h.Class('handwriting-slate')], [h.svg([
      h.Class('handwriting-board'), h.Key(`handwriting-board-${model.revision}`), h.ViewBox(`0 0 ${guide.width} ${guide.height}`),
      h.Attribute('preserveAspectRatio', 'xMidYMid meet'), h.Attribute('role', 'application'), h.Attribute('tabindex', '0'), h.Attribute('focusable', 'true'),
      h.Attribute('aria-label', tf('handwritingBoard', language, guide.text)), h.Attribute('aria-describedby', 'handwriting-keyboard-hint'),
      h.Attribute('data-handwriting-revision', String(model.revision)), h.Attribute('data-complete', String(complete)),
      h.OnKeyDown(key => KeyboardPressed({ key, revision: model.revision })), h.OnBlur(KeyboardLifted({ revision: model.revision })),
      h.OnMount({ name: 'handwritingInput', f: mountHandwriting }),
    ], [
      h.defs([h.AriaHidden(true)], guide.strokes.map((_stroke, strokeIndex) => h.linearGradient([
        h.Id(`handwriting-gradient-${model.revision}-${strokeIndex}`), h.Attribute('gradientUnits', 'userSpaceOnUse'),
        h.Attribute('x1', '0'), h.Attribute('y1', '20'), h.Attribute('x2', String(guide.width)), h.Attribute('y2', '140'),
      ], [0, 1, 2].map((offset) => h.stop([h.Attribute('offset', `${offset * 50}%`), h.Attribute('stop-color', COLORS[(strokeIndex + offset) % COLORS.length]!)], []))))),
      h.g([h.AriaHidden(true), h.Attribute('focusable', 'false')], [
        h.path([h.Class('handwriting-midline'), h.D(`M 8 ${uppercase ? 72 : 65} H ${guide.width - 8}`)], []),
        h.path([h.Class('handwriting-baseline'), h.D(`M 8 ${uppercase ? 120 : 115} H ${guide.width - 8}`)], []),
        ...guide.strokes.map(stroke => h.path([h.Class('handwriting-guide'), h.D(handwritingPath(stroke))], [])),
        ...guide.strokes.flatMap((stroke, strokeIndex) => {
          const progress = model.progress[strokeIndex]!
          const traced = stroke.slice(0, progress)
          const next = stroke[progress]
          const cue = cues[strokeIndex]
          const color = COLORS[strokeIndex % COLORS.length]!
          const earlierStart = next && guide.strokes.some((earlier, earlierIndex) => {
            const point = earlier[model.progress[earlierIndex]!]
            return earlierIndex < strokeIndex && point && Math.hypot(point.x - next.x, point.y - next.y) < 1
          })
          return [
            ...(traced.length > 1 ? [
              h.path([h.Class('handwriting-ink'), h.D(handwritingPath(traced)), h.Stroke(`url(#handwriting-gradient-${model.revision}-${strokeIndex})`)], []),
              h.path([h.Class('handwriting-ink-highlight'), h.D(handwritingPath(traced))], []),
            ] : []),
            ...(cue ? [
              ...(cue.arrow ? [h.path([h.Class('handwriting-direction'), h.D(cue.arrow), h.Stroke(color)], [])] : []),
              h.circle([h.Class('handwriting-stroke-badge'), h.Cx(String(cue.label.x)), h.Cy(String(cue.label.y)), h.R('5.8'), h.Stroke(color)], []),
              h.text([h.Class('handwriting-stroke-number'), h.Attribute('x', String(cue.label.x)), h.Attribute('y', String(cue.label.y)), h.Fill(color)], [numbers.format(strokeIndex + 1)]),
            ] : []),
            ...(next && !earlierStart ? [h.circle([h.Class('handwriting-start'), h.Cx(String(next.x)), h.Cy(String(next.y)), h.R('4.2'), h.Fill(color)], [])] : []),
          ]
        }),
        ...(model.pen ? [h.circle([h.Class('handwriting-pen'), h.Cx(String(model.pen.point.x)), h.Cy(String(model.pen.point.y)), h.R('3')], [])] : []),
      ]),
    ])]),
    h.p([h.Class('handwriting-keyboard-hint'), h.Id('handwriting-keyboard-hint')], [t('handwritingKeyboardHint', language)]),
    h.p([h.Class('handwriting-feedback'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite'), h.Attribute('aria-atomic', 'true')], [complete
      ? t('handwritingComplete', language) : tf('handwritingProgress', language, numbers.format(completedStrokes(model)), numbers.format(guide.strokes.length))]),
    h.div([h.Class('handwriting-actions')], [
      writingButton<Message>(h, 'previous', t('handwritingPrevious', language), PreviousTarget()),
      writingButton<Message>(h, 'reset', t('handwritingAgain', language), Restarted()),
      writingButton<Message>(h, 'shuffle', t('handwritingRandom', language), RandomTarget()),
      writingButton<Message>(h, 'next', t('handwritingNext', language), NextTarget(), 'btn btn-primary'),
    ]),
  ])])
}
