import { html, type Html } from 'foldkit/html'

import { t, type Language, type StringKey } from '../i18n'
import { PracticeRow, practiceKind, practiceRows } from './offlineReading'

export interface ReadingPoint { readonly row: number; readonly word: number }

interface OfflineReadingViewState {
  readonly lesson: number
  readonly zoomed: boolean
  readonly point: ReadingPoint | null
  readonly guideOpen: boolean
}

export const viewOfflineReading = <Message>(
  { lesson, zoomed, point, guideOpen }: OfflineReadingViewState, language: Language,
  pointed: (point: ReadingPoint) => Message, toggleGuide: Message,
): Html => {
  const h = html<Message>()
  const rows = practiceRows(lesson)
  const kind = practiceKind(lesson)

  const progress = h.svg([
    h.Class('reading-practice-book'), h.ViewBox('0 0 108 52'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [
    h.path([h.D('M14 11Q36 3 54 14Q72 3 94 11V43Q73 36 54 46Q35 36 14 43Z'), h.Fill('#b4d8c5')], []),
    h.path([h.D('M18 8Q38 1 54 13Q70 1 90 8V38Q71 32 54 42Q37 32 18 38Z'), h.Fill('#fffaf0'), h.Stroke('#47716a'), h.StrokeWidth('2')], []),
    h.path([h.D('M54 14v27M24 16q10-2 23 3m-23 4q10-2 23 3m14-7q12-5 23-3m-23 10q12-5 23-3'), h.Fill('none'), h.Stroke('#719d8a'), h.StrokeWidth('2'), h.StrokeLinecap('round')], []),
    h.path([h.D('m96 4 1.5 4.5L102 10l-4.5 1.5L96 16l-1.5-4.5L90 10l4.5-1.5Z'), h.Fill('#dba557')], []),
  ])
  const token = (text: string, row: number, word: number) => {
    const selected = point?.row === row && point.word === word
    return h.button([
      h.Key(String(word)), h.Type('button'), h.Class('reading-practice-token'), h.Lang('en'),
      h.AriaPressed(String(selected)), h.OnClick(pointed({ row, word })),
    ], [text, selected ? h.svg([
      h.Class('reading-practice-mark'), h.ViewBox('0 0 40 6'), h.AriaHidden(true),
      h.Attribute('focusable', 'false'), h.Attribute('preserveAspectRatio', 'none'),
    ], [h.path([h.D('M2 4Q20 0 38 4'), h.Stroke('currentColor'), h.StrokeWidth('1.75'), h.Fill('none'), h.StrokeLinecap('round')], [])]) : null])
  }
  const row = (index: number) => h.div([
    h.Class('reading-practice-row'), h.Key(String(index)), h.Attribute('data-reading-row', String(index)),
  ], (rows[index] ?? []).map((text, word) => token(text, index, word)))
  const label = (key: StringKey) =>
    h.h2([h.Class('reading-practice-label')], [t(key, language)])

  const arrow = h.svg([
    h.Class('reading-practice-blend-arrow'), h.ViewBox('0 0 28 18'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [h.path([h.D('M3 9h21m-6-6 6 6-6 6'), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2'), h.StrokeLinecap('round'), h.StrokeLinejoin('round')], [])])

  const hasTrickyWords = Boolean(rows[PracticeRow.tricky]?.length)
  const hasSounds = Boolean(rows[PracticeRow.patterns]?.length)
  const hasReview = Boolean(rows[PracticeRow.mixed]?.length)
  const hasWords = Boolean(rows[PracticeRow.words]?.length)
  const hasLines = rows.length > PracticeRow.firstLine
  const guideId = 'reading-practice-guide-notes'
  const guide = h.div([h.Class('reading-practice-guide')], [
    h.button([
      h.Class('reading-practice-guide-toggle'), h.Type('button'), h.AriaExpanded(guideOpen),
      h.AriaControls(guideId), h.OnClick(toggleGuide),
    ], [t('readingLessonsGuide', language), h.svg([
      h.ViewBox('0 0 16 16'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
    ], [h.path([h.D('m4 6 4 4 4-4'), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('1.8'), h.StrokeLinecap('round'), h.StrokeLinejoin('round')], [])])]),
    h.ol([h.Id(guideId), h.Class('reading-practice-guide-notes'), h.Hidden(!guideOpen)], [
      hasSounds || hasReview ? h.li([], [t('readingLessonsGuideModel', language)]) : null,
      hasWords ? h.li([], [t('readingLessonsGuideBlend', language)]) : null,
      hasTrickyWords ? h.li([], [t('readingLessonsGuideTricky', language)]) : null,
      h.li([], [t(hasLines ? 'readingLessonsGuideRead' : 'readingLessonsGuideBook', language)]),
    ]),
  ])

  const sounds = hasSounds || hasReview ? h.section([h.Class('reading-practice-sounds')], [
    h.div([h.Class('reading-practice-sounds-body')], [
      label(kind === 'guided' && hasSounds ? 'readingLessonsSounds' : 'readingLessonsReview'),
      row(hasSounds ? PracticeRow.patterns : PracticeRow.mixed),
    ]),
    progress,
    hasSounds && hasReview ? h.div([h.Class('reading-practice-mixed')], [
      label('readingLessonsReview'), row(PracticeRow.mixed),
    ]) : null,
  ]) : null

  const words = hasWords ? h.section([h.Class('reading-practice-words')], [
    kind === 'guided' ? h.div([h.Class('reading-practice-model')], [
      label('readingLessonsModelWord'),
      h.div([h.Class('reading-practice-blend')], [
        ...(rows[PracticeRow.blend]?.length ? [row(PracticeRow.blend), arrow] : []),
        row(PracticeRow.example),
      ]),
    ]) : null,
    label('readingLessonsWords'),
    row(PracticeRow.words),
  ]) : null
  const tricky = hasTrickyWords ? h.section([h.Class('reading-practice-heart')], [
    label('readingLessonsHeartWords'), row(PracticeRow.tricky),
  ]) : null
  const reading = hasLines ? h.section([h.Class('reading-practice-lines')], [
    label('readingLessonsRead'),
    ...rows.slice(PracticeRow.firstLine).map((_, index) => row(index + PracticeRow.firstLine)),
  ]) : null

  return h.article([
    h.Class('reading-practice-sheet'), h.Attribute('data-zoomed', String(zoomed)), h.Dir('ltr'),
  ], [
    guide,
    sounds,
    ...(kind === 'reading' ? [tricky, reading, words] : [words, tricky, reading]),
  ])
}
