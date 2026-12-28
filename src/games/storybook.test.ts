import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { cancelGameSpeech } from '../audio'
import { t, tf, translations } from '../i18n'
import * as Main from '../main'
import { ClickedLanding, ClickedSettings, ClickedStorybook, ToggleMute } from '../message'
import { speakNow } from '../speech'
import * as Storybook from './storybook'
import { Book, STORIES } from './storybookCatalogue'

const update = (model: Storybook.Model, message: Storybook.Message, muted = false) =>
  Storybook.update(model, message, 'en', muted, {})
const handled = Storybook.SpeechHandled()
const narrate = { name: 'StorybookNarratePage', effect: Effect.succeed(handled) }
const stop = { name: 'StorybookStopNarration', effect: Effect.succeed(handled) }
const next = (revision: number) => Storybook.Turned({ revision, direction: 'next' })

const mountedPage = (revision: number) => {
  const element = document.createElement('main')
  element.dataset.storybookRevision = String(revision)
  document.body.append(element)
  return element
}

afterEach(() => {
  document.querySelectorAll('[data-storybook-revision]').forEach(item => item.remove())
  cancelGameSpeech()
  vi.unstubAllGlobals()
})

describe('Stories', () => {
  it('has five distinct pictures and complete narration in every language for all 15 stories', () => {
    expect(Book.literals).toHaveLength(15)
    for (const book of Book.literals) {
      const story = STORIES[book]
      expect(story.pages, book).toHaveLength(5)
      const art = story.pages.map((_, page) => story.art(page))
      expect(art.every(Boolean), book).toBe(true)
      expect(new Set(art.map(scene => JSON.stringify(scene))).size, book).toBe(5)
      for (const language of Object.keys(translations)) {
        const text = [story.title, ...story.pages].map(key => t(key, language))
        expect(text.every(value => value?.trim()), `${book} in ${language}`).toBe(true)
        expect(new Set(text).size, `${book} in ${language}`).toBe(6)
      }
    }
    expect(Object.keys(translations).every(language => t('storyBookEnd', language).trim())).toBe(true)
  })

  it('narrates opening, page turns, replay and restart, then stops at the shelf', () => {
    Story.story(update, Story.with(Storybook.init),
      Story.message(Storybook.Opened({ book: 'lionMouse', revision: 0 })),
      Story.Command.expectExact(narrate),
      Story.Command.resolve(narrate, handled),
      Story.message(Storybook.Turned({ revision: 1, direction: 'previous' })),
      Story.Command.expectNone(),
      Story.message(next(1)),
      Story.Command.resolve(narrate, handled),
      Story.message(next(1)),
      Story.Command.expectNone(),
      Story.message(Storybook.ReadAgain({ revision: 2 })),
      Story.Command.resolve(narrate, handled),
      Story.message(next(2)),
      Story.Command.resolve(narrate, handled),
      Story.message(next(3)),
      Story.Command.resolve(narrate, handled),
      Story.message(next(4)),
      Story.Command.resolve(narrate, handled),
      Story.message(Storybook.Turned({ revision: 5, direction: 'restart' })),
      Story.Command.expectNone(),
      Story.message(next(5)),
      Story.Command.resolve(narrate, handled),
      Story.message(next(6)),
      Story.Command.expectNone(),
      Story.model(model => expect(model.page).toBe(5)),
      Story.message(Storybook.Turned({ revision: 6, direction: 'previous' })),
      Story.Command.resolve(narrate, handled),
      Story.model(model => expect(model.page).toBe(4)),
      Story.message(next(7)),
      Story.Command.resolve(narrate, handled),
      Story.message(Storybook.Turned({ revision: 8, direction: 'restart' })),
      Story.Command.resolve(narrate, handled),
      Story.model(model => expect(model.page).toBe(0)),
      Story.message(Storybook.Closed({ revision: 9 })),
      Story.Command.expectExact(stop),
      Story.Command.resolve(stop, handled),
      Story.model(model => expect(model).toEqual({ ...Storybook.init, shelfBook: 'lionMouse', revision: 10 })),
      Story.Command.expectNone(),
    )
  })

  it('shows every cover and keeps page controls accessible with silent playback', () => {
    const button = (name: string) => Scene.role('button', { name })
    Scene.scene({
      update: (model: Storybook.Model, message: Storybook.Message) => update(model, message, true),
      view: model => Storybook.view(model, 'en', true),
    },
      Scene.with(Storybook.init),
      Scene.Mount.resolve({ name: 'storybookFocusShelf' }, handled),
      ...Book.literals.map(book => Scene.expect(button(t(STORIES[book].title))).toExist()),
      Scene.click(button(t('storyCrowTitle'))),
      Scene.Mount.expectEnded({ name: 'storybookFocusShelf' }),
      Scene.Mount.resolve({ name: 'storybookFocusTitle' }, handled),
      Scene.expect(Scene.text(t('storyCrowPage1'))).toExist(),
      Scene.expect(button(t('storyBookRead'))).toBeDisabled(),
      Scene.expect(button(t('storyBookPrevious'))).toBeDisabled(),
      Scene.click(button(t('storyBookNext'))),
      Scene.expect(Scene.role('status')).toHaveText('Page 2 of 6'),
      Scene.expect(Scene.text(t('storyCrowPage2'))).toExist(),
      Scene.click(button(t('storyBookPrevious'))),
      Scene.expect(Scene.role('status')).toHaveText('Page 1 of 6'),
      ...Array.from({ length: 4 }, () => Scene.click(button(t('storyBookNext')))),
      Scene.expect(Scene.text(t('storyCrowPage5'))).toExist(),
      Scene.expect(Scene.role('status')).toHaveText('Page 5 of 6'),
      Scene.click(button(t('storyBookNext'))),
      Scene.expect(Scene.text(t('storyBookEnd'))).toExist(),
      Scene.expect(Scene.role('status')).toHaveText('Page 6 of 6'),
      Scene.expect(button(t('storyBookRestart'))).toExist(),
      Scene.click(button(t('storyBookPrevious'))),
      Scene.expect(Scene.text(t('storyCrowPage5'))).toExist(),
      Scene.click(button(t('storyBookShelf'))),
      Scene.Mount.expectEnded({ name: 'storybookFocusTitle' }),
      Scene.Mount.resolve({ name: 'storybookRestoreCover' }, handled),
      Scene.expect(button(t('storyCrowTitle'))).toExist(),
      Scene.Command.expectNone(),
    )
  })

  it('starts the last book and returns to its place on the shelf', () => {
    Story.story(update, Story.with(Storybook.init),
      Story.message(Storybook.Opened({ book: 'antGrasshopper', revision: 0 })),
      Story.Command.resolve(narrate, handled),
      Story.message(next(1)),
      Story.Command.resolve(narrate, handled),
      Story.message(Storybook.Closed({ revision: 2 })),
      Story.Command.resolve(stop, handled),
      Story.model(model => expect(model).toEqual({ ...Storybook.init, shelfBook: 'antGrasshopper', revision: 3 })),
      Story.message(Storybook.Opened({ book: 'enormousTurnip', revision: 3 })),
      Story.Command.resolve(narrate, handled),
      Story.model(model => expect(model).toEqual({ ...Storybook.init, book: 'enormousTurnip', revision: 4 })),
      Story.Command.expectNone(),
    )
  })

  it('routes the shelf through the app and invalidates presses on exit or settings changes', () => {
    Story.story(Main.update, Story.with(Main.init()[0]),
      Story.message(Storybook.Opened({ book: 'lionMouse', revision: 0 })),
      Story.model(model => expect(model.storybook).toBe(Storybook.init)),
      Story.message(ClickedStorybook()),
      Story.model(model => expect(model.page._tag).toBe('PageStorybook')),
      Story.message(Storybook.Opened({ book: 'hareTortoise', revision: 0 })),
      Story.Command.resolve(narrate, handled),
      Story.message(ClickedSettings()),
      Story.message(next(2)),
      Story.model(model => expect(model.storybook.page).toBe(0)),
      Story.message(ClickedSettings()),
      Story.message(next(1)),
      Story.Command.expectNone(),
      Story.message(next(2)),
      Story.Command.resolve(narrate, handled),
      Story.message(ClickedLanding()),
      Story.message(ClickedStorybook()),
      Story.message(next(3)),
      Story.model(model => expect(model.storybook.page).toBe(1)),
      Story.message(Storybook.Closed({ revision: 4 })),
      Story.Command.resolve(stop, handled),
      Story.model(model => expect(model.storybook.shelfBook).toBe('hareTortoise')),
      Story.message(ClickedLanding()),
      Story.message(ClickedStorybook()),
      Story.model(model => expect(model.storybook.shelfBook).toBeNull()),
      Story.Command.expectNone(),
    )
  })

  it('forwards the app language, voice settings and mute to the shared narrator', async () => {
    class Utterance { constructor(readonly text: string) {} }
    const synth = { speak: vi.fn(), getVoices: () => [], speaking: true, cancel: vi.fn() }
    vi.stubGlobal('SpeechSynthesisUtterance', Utterance)
    vi.stubGlobal('speechSynthesis', synth)
    const [initial] = Main.init()
    const [shelf] = Main.update({ ...initial, language: 'zh-HK', speechRate: .72, speechPitch: 1.23 }, ClickedStorybook())
    const [opened, [read]] = Main.update(shelf, Storybook.Opened({ book: 'lionMouse', revision: 0 }))
    const page = mountedPage(opened.storybook.revision)
    expect(await Effect.runPromise(read!.effect)).toEqual(handled)
    expect(synth.speak).toHaveBeenCalledWith(expect.objectContaining({
      text: tf('storyBookOpening', 'zh-HK', t('storyLionTitle', 'zh-HK'), t('storyLionPage1', 'zh-HK')),
      lang: 'zh-HK', rate: .72, pitch: 1.23,
    }))
    const onLastStoryPage = { ...opened, storybook: { ...opened.storybook, page: 4 } }
    const [ending, [end]] = Main.update(onLastStoryPage, next(onLastStoryPage.storybook.revision))
    page.dataset.storybookRevision = String(ending.storybook.revision)
    expect(await Effect.runPromise(end!.effect)).toEqual(handled)
    expect(synth.speak).toHaveBeenLastCalledWith(expect.objectContaining({
      text: t('storyBookEnd', 'zh-HK'), lang: 'zh-HK', rate: .72, pitch: 1.23,
    }))
    synth.cancel.mockClear()
    const [closed, [stopCommand]] = Main.update(ending, Storybook.Closed({ revision: ending.storybook.revision }))
    page.dataset.storybookRevision = String(closed.storybook.revision)
    expect(await Effect.runPromise(stopCommand!.effect)).toEqual(handled)
    expect(synth.cancel).toHaveBeenCalledOnce()
    const [muted] = Main.update(opened, ToggleMute())
    expect(Main.update(muted, next(muted.storybook.revision))[1]).toEqual([])
  })

  it('handles missing speech and ignores stale page or shelf commands after leaving', async () => {
    vi.stubGlobal('speechSynthesis', undefined)
    const [opened, [read]] = update(Storybook.init, Storybook.Opened({ book: 'hareTortoise', revision: 0 }))
    const page = mountedPage(opened.revision)
    expect(await Effect.runPromise(read!.effect)).toEqual(handled)

    const synth = { speak: vi.fn(), getVoices: () => [], speaking: true, cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', class {})
    await Effect.runPromise(read!.effect)
    const [, [close]] = update(opened, Storybook.Closed({ revision: opened.revision }))
    page.remove()
    speakNow('Another game')
    synth.cancel.mockClear()
    synth.speak.mockClear()
    expect(await Effect.runPromise(read!.effect)).toEqual(handled)
    expect(await Effect.runPromise(close!.effect)).toEqual(handled)
    expect(synth.cancel).not.toHaveBeenCalled()
    expect(synth.speak).not.toHaveBeenCalled()
  })

  it('keeps the latest story playing when older commands arrive after a quick book change', async () => {
    const synth = { speak: vi.fn(), getVoices: () => [], cancel: vi.fn() }
    vi.stubGlobal('speechSynthesis', synth)
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
    const [first, [olderPage]] = update(Storybook.init, Storybook.Opened({ book: 'lionMouse', revision: 0 }))
    const [shelf, [olderClose]] = update(first, Storybook.Closed({ revision: first.revision }))
    const [latest, [newPage]] = update(shelf, Storybook.Opened({ book: 'hareTortoise', revision: shelf.revision }))
    mountedPage(latest.revision)
    expect(await Effect.runPromise(newPage!.effect)).toEqual(handled)
    expect(synth.speak).toHaveBeenCalledOnce()
    synth.cancel.mockClear()
    expect(await Effect.runPromise(olderPage!.effect)).toEqual(handled)
    expect(await Effect.runPromise(olderClose!.effect)).toEqual(handled)
    expect(synth.speak).toHaveBeenCalledOnce()
    expect(synth.cancel).not.toHaveBeenCalled()
  })
})
