import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { cancelGameSpeech } from '../audio'
import { isLanguage, t, tf, translations } from '../i18n'
import { classics } from '../i18n/storybookCollection'
import * as Main from '../main'
import { ClickedLanding, ClickedSettings, ClickedStorybook, SetLanguage, SettingsPersisted, ToggleMute } from '../message'
import { speakNow } from '../speech'
import * as Storybook from './storybook'
import { Book, pageCount, picture } from './storybookCatalogue'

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
  it('has a distinct picture and complete narration on every page of all 15 stories in every language', () => {
    expect(Book.literals).toHaveLength(15)
    for (const book of Book.literals) {
      const edition = classics[book]
      for (const language of Object.keys(translations).filter(isLanguage)) {
        const label = `${book} in ${language}`
        const length = pageCount(book, language)
        expect(length, label).toBe(language === 'en' ? edition.pages.length : 5)
        const art = Array.from({ length }, (_, page) => picture(book, language, page))
        expect(new Set(art).size, label).toBe(length)
        for (const path of [picture(book, language), ...art]) {
          expect(path, label).toMatch(new RegExp(`/stories/${book}/[0-9]+[.]webp$`))
        }
        const title = tf('storyBookName', language, book)
        const pages = Array.from({ length }, (_, page) => tf('storyBookPage', language, book, page))
        expect([title, ...pages].every(value => value.trim()), label).toBe(true)
        expect(new Set([title, ...pages]).size, label).toBe(length + 1)
        expect(tf('storyBookEdition', language, book), label).toBe(language === 'en' ? edition.source : '')
        if (language === 'en') {
          expect(title).toBe(edition.title)
          expect(pages).toEqual(edition.pages)
        }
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
      Story.Command.resolve(narrate, handled),
      Story.message(next(7)),
      Story.Command.expectNone(),
      Story.model(model => expect(model.page).toBe(6)),
      Story.message(Storybook.Turned({ revision: 7, direction: 'previous' })),
      Story.Command.resolve(narrate, handled),
      Story.model(model => expect(model.page).toBe(5)),
      Story.message(next(8)),
      Story.Command.resolve(narrate, handled),
      Story.message(Storybook.Turned({ revision: 9, direction: 'restart' })),
      Story.Command.resolve(narrate, handled),
      Story.model(model => expect(model.page).toBe(0)),
      Story.message(Storybook.Closed({ revision: 10 })),
      Story.Command.expectExact(stop),
      Story.Command.resolve(stop, handled),
      Story.model(model => expect(model).toEqual({ ...Storybook.init, shelfBook: 'lionMouse', revision: 11 })),
      Story.Command.expectNone(),
    )
  })

  it('shows every cover and keeps page controls accessible with silent playback', () => {
    const button = (name: string) => Scene.role('button', { name })
    const crow = classics.crowPitcher
    const image = Scene.selector('.storybook-spread img')
    Scene.scene({
      update: (model: Storybook.Model, message: Storybook.Message) => update(model, message, true),
      view: model => Storybook.view(model, 'en', true),
    },
      Scene.with(Storybook.init),
      Scene.Mount.resolve({ name: 'storybookFocusShelf' }, handled),
      ...Book.literals.map(book => Scene.expect(button(classics[book].title)).toExist()),
      Scene.click(button(crow.title)),
      Scene.Mount.expectEnded({ name: 'storybookFocusShelf' }),
      Scene.Mount.resolve({ name: 'storybookFocusTitle' }, handled),
      Scene.expect(Scene.text(crow.pages[0]!)).toExist(),
      Scene.expect(image).toHaveAttr('src', picture('crowPitcher', 'en', 0)),
      Scene.expect(image).toHaveAttr('aria-hidden', 'true'),
      Scene.expect(Scene.role('status')).toHaveAttr('aria-live', 'polite'),
      Scene.expect(button(t('storyBookRead'))).toBeDisabled(),
      Scene.expect(button(t('storyBookPrevious'))).toBeDisabled(),
      Scene.click(button(t('storyBookNext'))),
      Scene.expect(Scene.role('status')).toHaveText('Page 2 of 7'),
      Scene.expect(Scene.text(crow.pages[1]!)).toExist(),
      Scene.click(button(t('storyBookPrevious'))),
      Scene.expect(Scene.role('status')).toHaveText('Page 1 of 7'),
      ...Array.from({ length: 5 }, () => Scene.click(button(t('storyBookNext')))),
      Scene.expect(Scene.text(crow.pages[5]!)).toExist(),
      Scene.expect(Scene.text(crow.source)).toBeAbsent(),
      Scene.expect(Scene.role('status')).toHaveText('Page 6 of 7'),
      Scene.click(button(t('storyBookNext'))),
      Scene.expect(Scene.text(t('storyBookEnd'))).toExist(),
      Scene.expect(Scene.text(crow.source)).toExist(),
      Scene.expect(Scene.role('status')).toHaveText('Page 7 of 7'),
      Scene.expect(button(t('storyBookRestart'))).toExist(),
      Scene.click(button(t('storyBookPrevious'))),
      Scene.expect(Scene.text(crow.pages[5]!)).toExist(),
      Scene.expect(Scene.text(crow.source)).toBeAbsent(),
      Scene.click(button(t('storyBookShelf'))),
      Scene.Mount.expectEnded({ name: 'storybookFocusTitle' }),
      Scene.Mount.resolve({ name: 'storybookRestoreCover' }, handled),
      Scene.expect(button(crow.title)).toExist(),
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

  it('uses the translated illustrations and ending without attributing the short version to a classic edition', () => {
    const book = 'threeLittlePigs'
    Scene.scene({
      update: (model: Storybook.Model, message: Storybook.Message) => Storybook.update(model, message, 'fr', true, {}),
      view: model => Storybook.view(model, 'fr', true),
    },
      Scene.with({ ...Storybook.init, book, page: 4 }),
      Scene.Mount.resolve({ name: 'storybookFocusTitle' }, handled),
      Scene.expect(Scene.text(tf('storyBookPage', 'fr', book, 4))).toExist(),
      Scene.expect(Scene.selector('.storybook-spread img')).toHaveAttr('src', picture(book, 'fr', 4)),
      Scene.click(Scene.role('button', { name: t('storyBookNext', 'fr') })),
      Scene.expect(Scene.text(t('storyBookEnd', 'fr'))).toExist(),
      Scene.expect(Scene.role('status')).toHaveText(tf('storyBookProgress', 'fr', '6', '6')),
      Scene.expect(Scene.selector('.storybook-edition')).toBeAbsent(),
      Scene.Command.expectNone(),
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

  it.each([true, false])('restarts only when switching editions, including away from the reader (active %s)', active => {
    const storybook: Storybook.Model = { ...Storybook.init, book: 'threeLittlePigs', page: 11, revision: 12 }
    const persist = [{ name: 'PersistSettings' }, SettingsPersisted()] as const
    Story.story(Main.update, Story.with({ ...Main.init()[0], language: 'en', muted: true, storybook }),
      ...(active ? [Story.message(ClickedStorybook())] : []),
      Story.message(SetLanguage({ value: 'fr' })),
      Story.Command.resolveAll(persist),
      Story.model(model => expect(model.storybook).toEqual({ ...storybook, page: 0, revision: 13 })),
      ...(!active ? [Story.message(ClickedStorybook())] : []),
      Story.message(next(12)),
      Story.model(model => expect(model.storybook.page).toBe(0)),
      Story.message(next(13)),
      Story.model(model => expect(model.storybook.page).toBe(1)),
      Story.message(SetLanguage({ value: 'ja' })),
      Story.Command.resolveAll(persist),
      Story.model(model => expect(model.storybook.page).toBe(1)),
      Story.message(SetLanguage({ value: 'en' })),
      Story.Command.resolveAll(persist),
      Story.model(model => expect(model.storybook).toMatchObject({ book: 'threeLittlePigs', page: 0 })),
      Story.Command.expectNone(),
    )
  })

  it('narrates the complete English Three Little Pigs through the final paragraph and The End', async () => {
    const synth = { speak: vi.fn(), getVoices: () => [], cancel: vi.fn() }
    vi.stubGlobal('SpeechSynthesisUtterance', class { constructor(readonly text: string) {} })
    vi.stubGlobal('speechSynthesis', synth)
    const { title, pages } = classics.threeLittlePigs
    const page = mountedPage(0)
    let model = Storybook.init
    const expected = [tf('storyBookOpening', 'en', title, pages[0]), ...pages.slice(1), t('storyBookEnd')]
    for (const [index, text] of expected.entries()) {
      const message = index === 0 ? Storybook.Opened({ book: 'threeLittlePigs', revision: 0 }) : next(model.revision)
      const [opened, commands] = update(model, message)
      expect(opened.page).toBe(index)
      expect(commands.map(command => command.name)).toEqual([narrate.name])
      page.dataset.storybookRevision = String(opened.revision)
      const result = await Effect.runPromise(commands[0]!.effect)
      expect(result).toEqual(handled)
      expect(synth.speak).toHaveBeenNthCalledWith(index + 1, expect.objectContaining({ text, lang: 'en' }))
      expect(update(opened, result)).toEqual([opened, []])
      model = opened
    }
    expect(synth.speak).toHaveBeenCalledTimes(17)
    expect(update(model, next(model.revision))).toEqual([model, []])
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
      text: tf('storyBookOpening', 'zh-HK', tf('storyBookName', 'zh-HK', 'lionMouse'), tf('storyBookPage', 'zh-HK', 'lionMouse', 0)),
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
