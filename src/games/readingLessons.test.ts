import { Scene, Story } from 'foldkit/test'
import { describe, expect, it } from 'vitest'

import { t } from '../i18n'
import * as Main from '../main'
import { ClickedLanding, ClickedReadingLessons } from '../message'
import { OFFLINE_READING_LESSONS, PracticeRow, practiceKind, practiceRows } from './offlineReading'
import * as ReadingLessons from './readingLessons'
import { READING_LESSONS, READING_LESSONS_SOURCE } from './readingLessonsSource'

describe('Reading Lessons', () => {
  const official: ReadingLessons.Model = { ...ReadingLessons.init, collection: 'official', status: 'loading' }

  it('bundles practice for every lesson with sound, word or sentence work', () => {
    expect(OFFLINE_READING_LESSONS).toHaveLength(120)
    for (const [index, lesson] of OFFLINE_READING_LESSONS.entries()) {
      expect(lesson.patterns.length + lesson.words.length + lesson.lines.length, `Lesson ${index + 1}`).toBeGreaterThan(0)
      expect(practiceRows(index + 1).flat().every(text => text.trim().length > 0)).toBe(true)
    }
  })

  it('uses the specified lesson targets and keeps review lessons independent', () => {
    const spellings = (lesson: number) => practiceRows(lesson)[PracticeRow.patterns]?.map(pattern => pattern.split(/[\s(/]/u)[0])
    expect(spellings(1)).toEqual(expect.arrayContaining(['a', 'm', 'n', 's', 't', 'x']))
    expect(spellings(41)).toEqual(expect.arrayContaining(['nd', 'nt']))
    expect(spellings(82)).toContain('ee')
    expect(spellings(120)).toEqual(expect.arrayContaining(['st', 'ft', 'ch', 'ps', 'y']))
    expect(practiceKind(12)).toBe('words')
    expect(practiceKind(40)).toBe('reading')
    for (const [index, lesson] of OFFLINE_READING_LESSONS.entries()) {
      const rows = practiceRows(index + 1)
      const mixed = rows[PracticeRow.mixed] ?? []
      expect(mixed.every(pattern => (lesson.review ?? lesson.patterns).includes(pattern)), `Lesson ${index + 1}`).toBe(true)
      const blend = rows[PracticeRow.blend] ?? []
      if (blend.length) expect(blend.join('')).toBe(rows[PracticeRow.example]?.[0])
      if (practiceKind(index + 1) !== 'guided') expect(rows[PracticeRow.example]).toEqual([])
    }
  })

  it('provides one distinct official PDF for each of the 120 lesson numbers', () => {
    expect(READING_LESSONS).toHaveLength(120)
    expect(new Set(READING_LESSONS).size).toBe(120)
    for (const url of READING_LESSONS) {
      expect(new URL(url).origin).toBe(new URL(READING_LESSONS_SOURCE).origin)
      expect(url).toMatch(/\/_files\/ugd\/e8cfd4_[\da-f]{32}\.pdf$/)
    }
  })

  it('advances to a chosen lesson, ignores stale loads, and retries failures', () => {
    Story.story(ReadingLessons.update, Story.with(official),
      Story.message(ReadingLessons.Selected({ lesson: 0, revision: 0 })),
      Story.message(ReadingLessons.Selected({ lesson: 121, revision: 0 })),
      Story.model(model => expect(model).toBe(official)),
      Story.message(ReadingLessons.Selected({ lesson: 120, revision: 0 })),
      Story.message(ReadingLessons.Settled({ outcome: 'ready', revision: 0 })),
      Story.model(model => expect(model).toEqual({ ...official, lesson: 120, revision: 1 })),
      Story.message(ReadingLessons.Settled({ outcome: 'failed', revision: 1 })),
      Story.message(ReadingLessons.Settled({ outcome: 'ready', revision: 1 })),
      Story.model(model => expect(model.status).toBe('failed')),
      Story.message(ReadingLessons.Retried({ revision: 1 })),
      Story.model(model => expect(model).toEqual({ ...official, lesson: 120, revision: 2 })),
      Story.message(ReadingLessons.Settled({ outcome: 'ready', revision: 2 })),
      Story.model(model => expect(model.status).toBe('ready')),
      Story.Command.expectNone(),
    )
  })

  it('pairs the official PDF with the same numbered review and clears stale pointing targets', () => {
    Story.story(ReadingLessons.update, Story.with(ReadingLessons.init),
      Story.message(ReadingLessons.Pointed({ row: 1, word: -1, revision: 0 })),
      Story.model(model => expect(model.point).toBeNull()),
      Story.message(ReadingLessons.Pointed({ row: 1, word: 0, revision: 0 })),
      Story.model(model => expect(model.point).toEqual({ row: 1, word: 0 })),
      Story.message(ReadingLessons.Selected({ lesson: 39, revision: 0 })),
      Story.message(ReadingLessons.Pointed({ row: 1, word: 0, revision: 0 })),
      Story.model(model => expect(model.point).toBeNull()),
      Story.message(ReadingLessons.CollectionSelected({ collection: 'official', revision: 1 })),
      Story.model(model => expect(model.lesson).toBe(39)),
      Story.message(ReadingLessons.Selected({ lesson: 60, revision: 2 })),
      Story.message(ReadingLessons.CollectionSelected({ collection: 'offline', revision: 3 })),
      Story.message(ReadingLessons.Settled({ outcome: 'failed', revision: 3 })),
      Story.model(model => expect(model).toEqual({ ...ReadingLessons.init, lesson: 60, revision: 4 })),
      Story.Command.expectNone(),
    )
  })

  it('resumes the current lesson when entering the activity again', () => {
    Story.story(Main.update, Story.with(Main.init()[0]),
      Story.message(ClickedReadingLessons()),
      Story.model(model => expect(model.page._tag).toBe('PageReadingLessons')),
      Story.message(ReadingLessons.Selected({ lesson: 25, revision: 1 })),
      Story.message(ClickedLanding()),
      Story.message(ReadingLessons.Selected({ lesson: 26, revision: 2 })),
      Story.message(ClickedReadingLessons()),
      Story.message(ReadingLessons.Settled({ outcome: 'ready', revision: 2 })),
      Story.model(model => expect(model.readingLessons).toEqual({ ...ReadingLessons.init, lesson: 25, revision: 3 })),
      Story.Command.expectNone(),
    )
  })

  it('renders the offline sheet by default and points to a word without mounting a document', () => {
    const button = (name: string) => Scene.role('button', { name })
    const firstWord = OFFLINE_READING_LESSONS[0]!.words[0]!
    const word = Scene.within(Scene.selector(`[data-reading-row="${PracticeRow.words}"]`), button(firstWord))
    const example = Scene.within(Scene.selector('.reading-practice-model'), button(firstWord))
    const guide = button(t('readingLessonsGuide', 'en'))
    const choose = Scene.role('combobox', { name: 'Choose a lesson' })
    const sections = Scene.all.role('heading', { level: 2 })
    Scene.scene({ update: ReadingLessons.update, view: model => ReadingLessons.view(model, 'en') },
      Scene.with(ReadingLessons.init),
      Scene.expect(button(t('readingLessonsOffline', 'en'))).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(guide).toHaveAttr('aria-expanded', 'false'),
      Scene.click(guide),
      Scene.expect(guide).toHaveAttr('aria-expanded', 'true'),
      Scene.expect(Scene.selector('.reading-practice-guide-notes')).toContainText(t(
        OFFLINE_READING_LESSONS[0]!.lines.length > 0 ? 'readingLessonsGuideRead' : 'readingLessonsGuideBook', 'en',
      )),
      Scene.expect(Scene.selector('.reading-practice-mixed')).toExist(),
      Scene.expect(Scene.selector('.reading-practice-blend-arrow')).toExist(),
      Scene.Mount.expectNone(),
      Scene.click(example),
      Scene.expect(example).toHaveAttr('aria-pressed', 'true'),
      Scene.click(word),
      Scene.expect(word).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(example).toHaveAttr('aria-pressed', 'false'),
      Scene.click(word),
      Scene.expect(word).toHaveAttr('aria-pressed', 'false'),
      Scene.change(choose, '12'),
      Scene.expect(Scene.selector('.reading-practice-model')).not.toExist(),
      Scene.expect(Scene.nth(sections, 1)).toHaveText(t('readingLessonsWords', 'en')),
      Scene.change(choose, '40'),
      Scene.expect(Scene.role('heading', { name: t('readingLessonsRead', 'en') })).toExist(),
      Scene.expect(Scene.selector('.reading-practice-model')).not.toExist(),
      Scene.change(choose, '120'),
      Scene.expect(button('Next lesson')).toBeDisabled(),
      Scene.Mount.expectNone(),
      Scene.Command.expectNone(),
    )
  })

  it('keeps the official documents available with zoom and a source link', () => {
    const mount = { name: 'readingLessonsDocument' }
    const button = (name: string) => Scene.role('button', { name })
    const choose = Scene.role('combobox', { name: 'Choose a lesson' })
    const zoom = button(t('readingLessonsZoom', 'en'))
    Scene.scene({ update: ReadingLessons.update, view: model => ReadingLessons.view(model, 'en') },
      Scene.with(official),
      Scene.expect(button('Previous lesson')).toBeDisabled(),
      Scene.Mount.resolve(mount, ReadingLessons.Settled({ revision: 0, outcome: 'ready' })),
      Scene.click(zoom),
      Scene.expect(zoom).toHaveAttr('aria-pressed', 'true'),
      Scene.change(choose, '120'),
      Scene.expect(button('Next lesson')).toBeDisabled(),
      Scene.expect(Scene.role('link', { name: 'Open original PDF' })).toHaveAttr('href', READING_LESSONS[119]!),
      Scene.Command.expectNone(),
    )
    Scene.scene({ update: ReadingLessons.update, view: model => ReadingLessons.view(model, 'en') },
      Scene.with(official),
      Scene.Mount.resolve(mount, ReadingLessons.Settled({ revision: 0, outcome: 'failed' })),
      Scene.Mount.expectEnded(mount),
      Scene.expect(button('Try again')).toExist(),
      Scene.Command.expectNone(),
    )
  })
})
