import { Match as M, Schema as S, Stream } from 'effect'
import type { Command } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'

import { t, tf, type Language, type StringKey } from '../i18n'
import { OFFLINE_READING_LESSONS, practiceRows } from './offlineReading'
import { viewOfflineReading } from './offlineReadingSheet'
import { mountReadingLesson } from './readingLessonsRuntime'
import { READING_LESSONS, READING_LESSONS_SOURCE } from './readingLessonsSource'

const Status = S.Literals(['loading', 'ready', 'failed'])
const Collection = S.Literals(['offline', 'official'])
type Collection = typeof Collection.Type
const Point = S.Struct({ row: S.Int, word: S.Int })

export const Model = S.Struct({
  collection: Collection, lesson: S.Int, revision: S.Int,
  status: Status, zoomed: S.Boolean, point: S.NullOr(Point), guideOpen: S.Boolean,
})
export type Model = typeof Model.Type
export const init: Model = {
  collection: 'offline', lesson: 1, revision: 0, status: 'ready', zoomed: false, point: null, guideOpen: false,
}

export const Selected = m('ReadingLessonsSelected', { lesson: S.Int, revision: S.Int })
export const CollectionSelected = m('ReadingLessonsCollectionSelected', { collection: Collection, revision: S.Int })
export const Pointed = m('ReadingLessonsPointed', { row: S.Int, word: S.Int, revision: S.Int })
export const Retried = m('ReadingLessonsRetried', { revision: S.Int })
export const ZoomToggled = m('ReadingLessonsZoomToggled')
export const GuideToggled = m('ReadingLessonsGuideToggled', { revision: S.Int })
export const Settled = m('ReadingLessonsSettled', { revision: S.Int, outcome: S.Literals(['ready', 'failed']) })
export const Message = S.Union([Selected, CollectionSelected, Pointed, Retried, ZoomToggled, GuideToggled, Settled])
export type Message = typeof Message.Type

const lessonCount = (collection: Collection): number =>
  collection === 'offline' ? OFFLINE_READING_LESSONS.length : READING_LESSONS.length

export const enter = (model: Model): Model => ({
  ...model, status: model.collection === 'offline' ? 'ready' : 'loading', revision: model.revision + 1, point: null,
})

export const update = (model: Model, message: Message): readonly [Model, ReadonlyArray<Command.Command<Message>>] => {
  if ('revision' in message && message.revision !== model.revision) return [model, []]
  return [M.value(message).pipe(
    M.withReturnType<Model>(),
    M.tagsExhaustive({
      ReadingLessonsSelected: ({ lesson }) => {
        if (!Number.isSafeInteger(lesson) || lesson < 1 || lesson > lessonCount(model.collection) || lesson === model.lesson) return model
        return enter({ ...model, lesson })
      },
      ReadingLessonsCollectionSelected: ({ collection }) => Collection.literals.includes(collection) && collection !== model.collection
        ? enter({ ...model, collection }) : model,
      ReadingLessonsPointed: ({ row, word }) => {
        if (model.collection !== 'offline' || !Number.isSafeInteger(row) || !Number.isSafeInteger(word) || !practiceRows(model.lesson)[row]?.[word]) return model
        return { ...model, point: model.point?.row === row && model.point.word === word ? null : { row, word } }
      },
      ReadingLessonsRetried: () => model.collection === 'official' && model.status === 'failed' ? enter(model) : model,
      ReadingLessonsZoomToggled: () => ({ ...model, zoomed: !model.zoomed }),
      ReadingLessonsGuideToggled: () => model.collection === 'offline' ? { ...model, guideOpen: !model.guideOpen } : model,
      ReadingLessonsSettled: ({ outcome }) => model.collection === 'official' && model.status === 'loading' && (outcome === 'ready' || outcome === 'failed')
        ? { ...model, status: outcome } : model,
    }),
  ), []]
}

const LESSONS_PER_GROUP = 10
const lessonGroups = (total: number) => Array.from({ length: Math.ceil(total / LESSONS_PER_GROUP) }, (_, group) => {
  const first = group * LESSONS_PER_GROUP + 1
  const last = Math.min(first + LESSONS_PER_GROUP - 1, total)
  return { first, last, lessons: Array.from({ length: last - first + 1 }, (_, index) => first + index) }
})

const paths = {
  previous: 'm14.5 5-7 7 7 7',
  next: 'm9.5 5 7 7-7 7',
  zoomIn: 'M11 8v6m-3-3h6m2.3 5.3 4.2 4.2M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  zoomOut: 'M8 11h6m2.3 5.3 4.2 4.2M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z',
  external: 'M13 4h7v7m0-7-9 9m8 0v6a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h6',
}

export const view = (model: Model, language: Language) => {
  const h = html<Message>()
  const number = new Intl.NumberFormat(language, { useGrouping: false })
  const lessonLabel = (lesson: number) => tf('readingLessonsNumber', language, number.format(lesson))
  const { collection, lesson, revision, status, zoomed } = model
  const offline = collection === 'offline'
  const total = lessonCount(collection)
  const url = READING_LESSONS[lesson - 1] ?? READING_LESSONS[0]!
  const icon = (name: keyof typeof paths) => h.svg([
    h.ViewBox('0 0 24 24'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [h.path([
    h.D(paths[name]), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2'),
    h.StrokeLinecap('round'), h.StrokeLinejoin('round'),
  ], [])])
  const choose = (direction: 'previous' | 'next', label: StringKey, n: number) => h.button([
    h.Class('reading-lessons-control'), h.Type('button'), h.AriaLabel(t(label, language)),
    h.Disabled(n < 1 || n > total),
    h.Attribute('data-multitouch-revision', String(revision)),
    h.OnClick(Selected({ lesson: n, revision })),
  ], [icon(direction)])
  const chooseCollection = (target: Collection, label: StringKey) => h.button([
    h.Class('reading-lessons-source'), h.Type('button'), h.AriaPressed(String(target === collection)),
    h.Attribute('data-multitouch-revision', String(revision)),
    h.OnClick(CollectionSelected({ collection: target, revision })),
  ], [t(label, language)])

  return h.main([h.Class('page reading-lessons-page'), h.Attribute('data-multitouch-scroll', '')], [
    h.div([h.Class('reading-lessons-reader')], [
      h.header([h.Class('reading-lessons-heading')], [
        h.div([], [
          h.h1([], [t('readingLessonsTitle', language)]),
          offline ? null : h.a([
            h.Class('reading-lessons-attribution'), h.Href(READING_LESSONS_SOURCE), h.Target('_blank'), h.Rel('noopener noreferrer'),
          ], [t('readingLessonsAuthor', language)]),
        ]),
        h.div([h.Class('reading-lessons-sources'), h.Role('group'), h.AriaLabel(t('readingLessonsSourceGroup', language))], [
          chooseCollection('offline', 'readingLessonsOffline'),
          chooseCollection('official', 'readingLessonsWard'),
        ]),
      ]),
      h.div([
        h.Class('reading-lessons-toolbar'), h.Attribute('data-source', collection),
        h.Role('group'), h.AriaLabel(t('readingLessonsControls', language)),
      ], [
        choose('previous', 'readingLessonsPrevious', lesson - 1),
        h.select([
          h.Class('reading-lessons-select'), h.Value(String(lesson)), h.AriaLabel(t('readingLessonsSelect', language)),
          h.OnChange(value => Selected({ lesson: Number(value), revision })),
        ], lessonGroups(total).map(({ first, last, lessons }) => h.optgroup([
          h.Key(String(first)), h.LabelAttr(tf('readingLessonsRange', language, number.format(first), number.format(last))),
        ], lessons.map(n => h.option([h.Value(String(n)), h.Selected(n === lesson)], [lessonLabel(n)]))))),
        choose('next', 'readingLessonsNext', lesson + 1),
        h.button([
          h.Class('reading-lessons-control'), h.Type('button'), h.AriaLabel(t('readingLessonsZoom', language)),
          h.AriaPressed(String(zoomed)), h.OnClick(ZoomToggled()),
        ], [icon(zoomed ? 'zoomOut' : 'zoomIn')]),
        offline ? null : h.a([
          h.Class('reading-lessons-control'), h.Href(url), h.Target('_blank'), h.Rel('noopener noreferrer'),
          h.AriaLabel(t('readingLessonsOpen', language)), h.Title(t('readingLessonsOpen', language)),
        ], [icon('external')]),
      ]),
      offline ? h.div([h.Class('reading-lessons-content'), h.Key(`practice-${revision}`)], [
        viewOfflineReading<Message>(model, language, ({ row, word }) => Pointed({ row, word, revision }), GuideToggled({ revision })),
      ]) : h.div([h.Class('reading-lessons-content'), h.Key('official')], [
        h.p([h.Class('reading-lessons-status'), h.Attribute('data-state', status), h.Role('status'), h.AriaLive('polite')], [
          t(status === 'loading' ? 'readingLessonsLoading' : status === 'ready' ? 'readingLessonsReady' : 'readingLessonsFailed', language),
        ]),
        status === 'failed' ? h.button([
          h.Class('reading-lessons-retry'), h.Type('button'), h.OnClick(Retried({ revision })),
        ], [t('readingLessonsRetry', language)]) : h.div([
          h.Class('reading-lessons-scroll'), h.Key(String(revision)), h.Dir('ltr'), h.AriaBusy(status === 'loading'),
        ], [h.div([
          h.Class('reading-lessons-pages'), h.Attribute('data-zoomed', String(zoomed)),
          h.OnMount({ name: 'readingLessonsDocument', f: element => mountReadingLesson(element, url).pipe(
            Stream.map(outcome => Settled({ revision, outcome })),
          ) }),
        ], [])]),
      ]),
    ]),
  ])
}
