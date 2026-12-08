import { Effect, Match as M, Schema as S, Stream } from 'effect'
import { Command } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { t, tf } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'
import { createPhonemePlayer } from './phonemeGardenAudio'

export type PhonemeCard = Readonly<{
  id: string
  label: string
  ipa: string
  exampleWord: string
  exampleImage: string
  audioSrc: string
}>

const card = (
  id: string, label: string, ipa: string, exampleWord: string, exampleImage: string, clip: string,
): PhonemeCard => ({
  id, label, ipa, exampleWord, exampleImage,
  audioSrc: `${import.meta.env.BASE_URL}audio/phonemes/${clip}.wav`,
})

export const PHONEME_CARDS: ReadonlyArray<PhonemeCard> = [
  card('oo', 'oo', 'u', 'moon', '🌙', 'close-back-rounded-vowel'),
  card('ee', 'ee', 'i', 'bee', '🐝', 'close-front-unrounded-vowel'),
  card('a', 'ah', 'a', 'ah', '😮', 'open-front-unrounded-vowel'),
  card('aw', 'aw', 'ɔ', 'ball', '⚽', 'open-mid-back-rounded-vowel'),
  card('voiced-th', 'th', 'ð', 'this', '👆', 'voiced-dental-fricative'),
  card('sh', 'sh', 'ʃ', 'ship', '🚢', 'voiceless-postalveolar-fricative'),
  card('ng', 'ng', 'ŋ', 'ring', '💍', 'velar-nasal'),
  card('f', 'f', 'f', 'fish', '🐟', 'voiceless-labiodental-fricative'),
  card('z', 'z', 'z', 'zebra', '🦓', 'voiced-alveolar-sibilant'),
]

const PHONEME_IDS = new Set(PHONEME_CARDS.map(card => card.id))

export const Model = S.Struct({
  flippedIds: S.Array(S.String),
})
export type Model = typeof Model.Type

export const ClickedCard = m('PhonemeGardenClickedCard', { id: S.String })
export const ClickedExample = m('PhonemeGardenClickedExample', { id: S.String })
export const SoundPlayed = m('PhonemeGardenSoundPlayed')

export const Message = S.Union([ClickedCard, ClickedExample, SoundPlayed])
export type Message = typeof Message.Type

export const init = (): Model => ({ flippedIds: [] })
export const isValidCardId = (id: string): boolean => PHONEME_IDS.has(id)

let garden: { player: ReturnType<typeof createPhonemePlayer>; element: Element } | undefined

const mountPlayback = (element: Element): Stream.Stream<Message> => Stream.callback(() => Effect.gen(function* () {
  yield* Effect.acquireRelease(Effect.sync(() => {
    garden?.player.dispose()
    const player = createPhonemePlayer()
    const mounted = { player, element }
    garden = mounted
    player.preload(PHONEME_CARDS.map(card => card.audioSrc))
    const observer = new MutationObserver(() => {
      if (element.getAttribute('data-phoneme-muted') === 'true') player.stop()
    })
    observer.observe(element, { attributes: true, attributeFilter: ['data-phoneme-muted'] })
    return () => {
      observer.disconnect()
      player.dispose()
      if (garden === mounted) garden = undefined
    }
  }), cleanup => Effect.sync(cleanup))
  yield* Effect.never
}))

const playPhoneme = (src: string): Command.Command<Message> => ({
  name: 'PlayAudioFile',
  args: { src },
  effect: Effect.promise(signal => {
    const active = garden
    return active && active.element.getAttribute('data-phoneme-muted') !== 'true'
      ? active.player.play(src, signal) : Promise.resolve()
  }).pipe(Effect.timeout('2 seconds'), Effect.as(SoundPlayed()), Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
})

const playExample = (word: string, speech: SpeechOptions): Command.Command<Message> => ({
  name: 'Speak',
  effect: Effect.sync(() => {
    garden?.player.stop()
    if (garden?.element.getAttribute('data-phoneme-muted') !== 'true') {
      speakNow(word, { ...speech, lang: 'en' })
    }
    return SoundPlayed()
  }).pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
})

const bloom = (model: Model, id: string): Model => model.flippedIds.includes(id)
  ? model : { ...model, flippedIds: [...model.flippedIds, id] }

export const update = (
  model: Model,
  message: Message,
  muted: boolean = false,
  speech: SpeechOptions = {},
): readonly [Model, ReadonlyArray<Command.Command<Message>>] =>
  M.value(message).pipe(
    M.withReturnType<readonly [Model, ReadonlyArray<Command.Command<Message>>]>(),
    M.tagsExhaustive({
      PhonemeGardenClickedCard: ({ id }) => {
        const selected = PHONEME_CARDS.find(card => card.id === id)
        if (!selected) return [model, []]
        return [bloom(model, id), muted ? [] : [playPhoneme(selected.audioSrc)]]
      },
      PhonemeGardenClickedExample: ({ id }) => {
        const selected = PHONEME_CARDS.find(card => card.id === id)
        if (!selected) return [model, []]
        return [bloom(model, id), muted ? [] : [playExample(selected.exampleWord, speech)]]
      },
      PhonemeGardenSoundPlayed: () => [model, []],
    }),
  )

export const view = (model: Model, language: string = 'en', muted: boolean = false) => {
  const h = html<Message>()

  return h.div([h.Class('page phoneme-page')], [
    h.div([
      h.Class('card phoneme-card'),
      h.Attribute('data-phoneme-muted', String(muted)),
      h.OnMount({ name: 'phonemeGardenAudio', f: mountPlayback }),
    ], [
      h.h1([h.Class('title')], [t('phonemeGardenTitle', language)]),
      h.div([h.Class('phoneme-grid'), h.Attribute('aria-label', t('phonemeGardenSounds', language)), h.Attribute('role', 'group')], [
        ...PHONEME_CARDS.map(card => h.div([
          h.Key(card.id),
          h.Class(model.flippedIds.includes(card.id) ? 'phoneme-tile phoneme-tile--bloomed' : 'phoneme-tile'),
        ], [
          h.button([
            h.Class('phoneme-sound'),
            h.Attribute('type', 'button'),
            h.Attribute('aria-label', tf('phonemeGardenHearSound', language, card.label, card.exampleWord)),
            h.OnClick(ClickedCard({ id: card.id })),
          ], [
            h.span([h.Class('phoneme-petals'), h.AriaHidden(true)], []),
            h.span([h.Class('phoneme-label'), h.AriaHidden(true), h.Attribute('dir', 'ltr')], [card.label]),
          ]),
          h.button([
            h.Class('phoneme-example'),
            h.Attribute('type', 'button'),
            h.Attribute('aria-label', tf('phonemeGardenHearWord', language, card.exampleWord)),
            h.OnClick(ClickedExample({ id: card.id })),
          ], [h.span([h.Class('phoneme-picture'), h.AriaHidden(true)], [card.exampleImage])]),
        ])),
      ]),
    ]),
  ])
}
