import { Effect, Match as M, Schema as S, Stream } from 'effect'
import { Command, Render } from 'foldkit'
import { html, type Html } from 'foldkit/html'
import { m } from 'foldkit/message'

import { cancelGameSpeech } from '../audio'
import { t, tf, type Language, type StringKey } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import { Book, STORIES, type Story } from './storybookCatalogue'
import { storybookEndingArt } from './storybookEndingArt'

export const Model = S.Struct({ book: S.NullOr(Book), shelfBook: S.NullOr(Book), page: S.Int, revision: S.Int })
export type Model = typeof Model.Type
export const init: Model = { book: null, shelfBook: null, page: 0, revision: 0 }

const revision = { revision: S.Int }
export const Opened = m('StorybookOpened', { ...revision, book: Book })
export const Closed = m('StorybookClosed', revision)
export const Turned = m('StorybookTurned', {
  ...revision,
  direction: S.Literals(['previous', 'next', 'restart']),
})
export const ReadAgain = m('StorybookReadAgain', revision)
export const SpeechHandled = m('StorybookSpeechHandled')
export const Message = S.Union([Opened, Closed, Turned, ReadAgain, SpeechHandled])
export type Message = typeof Message.Type

// Navigation and mute already interrupt speech through the app's feedback scope.
// A late page turn or shelf close must never replace another game's voice.
const narration = (revision: number, action: () => void, name = 'StorybookNarratePage'): Command.Command<Message> => ({
  name,
  effect: Render.afterCommit.pipe(
    Effect.andThen(Effect.sync(() => {
      if (globalThis.document?.querySelector(`[data-storybook-revision="${revision}"]`)) action()
    })),
    Effect.as(SpeechHandled()),
    Effect.catchCause(() => Effect.succeed(SpeechHandled())),
  ),
})

type UpdateResult = readonly [Model, ReadonlyArray<Command.Command<Message>>]

const pageKey = (story: Story, page: number): StringKey | undefined =>
  page === story.pages.length ? 'storyBookEnd' : story.pages[page]

export const update = (
  model: Model, message: Message, language: Language, muted: boolean, speech: SpeechOptions,
): UpdateResult => {
  if (message._tag === 'StorybookSpeechHandled' || message.revision !== model.revision) return [model, []]

  const read = (next: Model, title?: StringKey): UpdateResult => {
    const text = next.book && pageKey(STORIES[next.book], next.page)
    if (muted || !text) return [next, []]
    const pageText = t(text, language)
    const words = title ? tf('storyBookOpening', language, t(title, language), pageText) : pageText
    return [next, [narration(next.revision, () => speakNow(words, { ...speech, lang: language }))]]
  }

  return M.value(message).pipe(
    M.withReturnType<UpdateResult>(),
    M.tagsExhaustive({
      StorybookOpened: ({ book }) => model.book === null && Book.literals.includes(book)
        ? read({ ...init, book, revision: model.revision + 1 }, STORIES[book].title)
        : [model, []],
      StorybookClosed: () => {
        if (model.book === null) return [model, []]
        const next = { ...init, shelfBook: model.book, revision: model.revision + 1 }
        return [next, muted ? [] : [narration(next.revision, cancelGameSpeech, 'StorybookStopNarration')]]
      },
      StorybookTurned: ({ direction }) => {
        if (model.book === null) return [model, []]
        const ending = STORIES[model.book].pages.length
        const page = direction === 'next' ? model.page + 1
          : direction === 'previous' ? model.page - 1
            : direction === 'restart' && model.page === ending ? 0 : model.page
        if (page < 0 || page > ending || page === model.page) return [model, []]
        return read({ ...model, page, revision: model.revision + 1 })
      },
      StorybookReadAgain: () => read(model),
    }),
  )
}

const icons = {
  shelf: 'M12 5C9 3 5 3 2.5 4.5v14C5 17 9 17 12 19c3-2 7-2 9.5-.5v-14C19 3 15 3 12 5Zm0 0v14',
  previous: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  read: 'M4 9h4l5-4v14l-5-4H4Zm12 0a4 4 0 0 1 0 6m2-8a7 7 0 0 1 0 10',
  restart: 'M4 11a8 8 0 1 1 2 7M4 5v6h6',
}

const focusStory = (block: ScrollLogicalPosition) => (element: Element): Stream.Stream<never> =>
  Stream.drain(Stream.fromEffect(Render.afterCommit.pipe(
    Effect.andThen(Effect.sync(() => {
      if (!(element instanceof HTMLElement) || !element.isConnected) return
      element.focus({ preventScroll: true })
      element.scrollIntoView({ block, behavior: 'instant' })
    })),
    Effect.ignore,
  )))

export const view = (model: Model, language: Language, muted: boolean): Html => {
  const h = html<Message>()
  const illustration = (art: Html) => h.svg([
    h.Class('storybook-illustration'), h.ViewBox('0 0 640 400'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [art])
  const icon = (name: keyof typeof icons) => h.svg([
    h.ViewBox('0 0 24 24'), h.AriaHidden(true), h.Attribute('focusable', 'false'),
  ], [h.path([
    h.D(icons[name]), h.Fill('none'), h.Stroke('currentColor'), h.StrokeWidth('2.1'),
    h.StrokeLinecap('round'), h.Attribute('stroke-linejoin', 'round'),
  ], [])])
  const button = (name: keyof typeof icons, label: StringKey, message: Message, disabled = false) => h.button([
    h.Class('storybook-control'), h.Attribute('data-icon', name), h.Type('button'),
    h.Attribute('data-multitouch-revision', String(model.revision)),
    h.AriaLabel(t(label, language)), h.OnClick(message), h.Disabled(disabled),
  ], [icon(name)])
  const shelf = () => h.section([h.Class('storybook-shelf'), h.Key('shelf')], [
    h.h1([
      h.Class('storybook-title'), h.Attribute('tabindex', '-1'),
      ...(model.shelfBook === null ? [h.OnMount({ name: 'storybookFocusShelf', f: focusStory('start') })] : []),
    ], [t('storyBookTitle', language)]),
    h.ul([h.Class('storybook-covers')], Book.literals.map(book => {
      const story: Story = STORIES[book]
      return h.li([h.Key(book)], [h.button([
        h.Class('storybook-cover'), h.Attribute('data-book', book), h.Type('button'),
        h.Style({ '--storybook-spine': story.spine }),
        ...(model.shelfBook === book ? [h.OnMount({ name: 'storybookRestoreCover', f: focusStory('nearest') })] : []),
        h.OnClick(Opened({ book, revision: model.revision })),
      ], [illustration(story.art(story.coverPage ?? 0)), h.span([h.Class('storybook-cover-title')], [t(story.title, language)])])])
    })),
  ])
  const reader = (story: Story, page: StringKey) => {
    const payload = { revision: model.revision }
    const number = new Intl.NumberFormat(language)
    const total = story.pages.length + 1
    const progress = tf('storyBookProgress', language, number.format(model.page + 1), number.format(total))
    const last = page === 'storyBookEnd'
    return h.article([h.Class('storybook-reader'), h.Key('reader')], [
      h.header([h.Class('storybook-heading')], [
        button('shelf', 'storyBookShelf', Closed(payload)),
        h.h1([
          h.Class('storybook-title'), h.Attribute('tabindex', '-1'),
          h.OnMount({ name: 'storybookFocusTitle', f: focusStory('start') }),
        ], [t(story.title, language)]),
      ]),
      h.div([h.Class('storybook-spread'), h.Key(String(model.revision))], [
        illustration(last ? storybookEndingArt(story.spine) : story.art(model.page)),
        h.p([h.Class(last ? 'storybook-text storybook-ending-text' : 'storybook-text')], [t(page, language)]),
      ]),
      h.div([h.Class('storybook-navigation')], [
        button('previous', 'storyBookPrevious', Turned({ ...payload, direction: 'previous' }), model.page === 0),
        h.div([h.Class('storybook-listen')], [
          button('read', 'storyBookRead', ReadAgain(payload), muted),
          h.div([h.Class('storybook-progress'), h.Role('status'), h.AriaLive('polite')], [
            h.span([h.Class('storybook-sr-only')], [progress]),
            ...Array.from({ length: total }, (_, index) => h.span([
              h.AriaHidden(true), h.Attribute('data-current', String(index === model.page)),
            ], [])),
          ]),
        ]),
        last ? button('restart', 'storyBookRestart', Turned({ ...payload, direction: 'restart' }))
          : button('next', 'storyBookNext', Turned({ ...payload, direction: 'next' })),
      ]),
    ])
  }

  const story: Story | null = model.book === null ? null : STORIES[model.book]
  const page = story && pageKey(story, model.page)
  return h.main([
    h.Class('page storybook-page'), h.Dir(language === 'fa' ? 'rtl' : 'ltr'),
    h.Attribute('data-storybook-revision', String(model.revision)),
    h.Attribute('data-multitouch-scroll', 'true'),
  ], [story && page ? reader(story, page) : shelf()])
}
