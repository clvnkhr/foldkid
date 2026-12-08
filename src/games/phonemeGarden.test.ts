import { readFileSync } from 'node:fs'
import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { describe, expect, it, vi } from 'vitest'
import { tf } from '../i18n'
import * as Speech from '../speech'
import * as PhonemeGarden from './phonemeGarden'

const [firstCard] = PhonemeGarden.PHONEME_CARDS
if (!firstCard) throw new Error('Expected a phoneme card')

describe('Phoneme Garden', () => {
  it('bundles a short local sound recording per flower', () => {
    expect(PhonemeGarden.init().flippedIds).toEqual([])
    expect(PhonemeGarden.PHONEME_CARDS).toHaveLength(9)

    const paths = PhonemeGarden.PHONEME_CARDS.map(card => card.audioSrc)
    expect(new Set(paths).size).toBe(paths.length)
    for (const path of paths) {
      expect(path).toMatch(/\/audio\/phonemes\/[a-z-]+\.wav$/)
      const filename = path.slice(path.lastIndexOf('/') + 1)
      const wav = readFileSync(`public/audio/phonemes/${filename}`)
      expect(wav.toString('ascii', 0, 4)).toBe('RIFF')
      expect(wav.toString('ascii', 8, 12)).toBe('WAVE')
      expect(wav.readUInt16LE(22)).toBe(1)
      expect(wav.readUInt32LE(24)).toBe(24_000)
      expect(wav.length).toBeGreaterThan(7_200)
      expect(wav.length).toBeLessThan(34_000)
    }
  })

  it('blooms once and lets either sound be replayed without switching the buttons', () => {
    const clip = { name: 'PlayAudioFile', args: { src: firstCard.audioSrc } }
    const speech = { name: 'Speak' }
    Story.story(
      PhonemeGarden.update,
      Story.with(PhonemeGarden.init()),
      Story.message(PhonemeGarden.ClickedCard({ id: firstCard.id })),
      Story.model(model => { expect(model.flippedIds).toEqual([firstCard.id]) }),
      Story.Command.resolveAll([clip, PhonemeGarden.SoundPlayed()]),
      Story.message(PhonemeGarden.ClickedExample({ id: firstCard.id })),
      Story.Command.resolveAll([speech, PhonemeGarden.SoundPlayed()]),
      Story.message(PhonemeGarden.ClickedCard({ id: firstCard.id })),
      Story.Command.resolveAll([clip, PhonemeGarden.SoundPlayed()]),
      Story.model(model => { expect(model.flippedIds).toEqual([firstCard.id]) }),
      Story.Command.expectNone(),
    )
  })

  it('speaks the example in English with the supplied voice settings', async () => {
    const speak = vi.spyOn(Speech, 'speakNow').mockImplementation(() => {})
    try {
      const [, [command]] = PhonemeGarden.update(
        PhonemeGarden.init(),
        PhonemeGarden.ClickedExample({ id: firstCard.id }),
        false,
        { rate: 0.8, pitch: 1.2, lang: 'zh' },
      )
      if (!command) throw new Error('Expected the speech command')
      await expect(Effect.runPromise(command.effect)).resolves.toEqual(PhonemeGarden.SoundPlayed())
      expect(speak).toHaveBeenCalledExactlyOnceWith(firstCard.exampleWord, { rate: 0.8, pitch: 1.2, lang: 'en' })
    } finally {
      speak.mockRestore()
    }
  })

  it('keeps the visual bloom while muted and ignores invalid cards', () => {
    const start = PhonemeGarden.init()
    const events = [PhonemeGarden.ClickedCard, PhonemeGarden.ClickedExample]
    for (const clicked of events) {
      const [next, commands] = PhonemeGarden.update(start, clicked({ id: firstCard.id }), true)
      expect(next.flippedIds).toEqual([firstCard.id])
      expect(commands).toEqual([])
      expect(PhonemeGarden.update(start, clicked({ id: 'unknown' }))).toEqual([start, []])
    }
  })

  it('shows accessible sound and picture buttons together on a flower', () => {
    const soundButton = Scene.role('button', {
      name: tf('phonemeGardenHearSound', 'en', firstCard.label, firstCard.exampleWord),
    })
    const pictureButton = Scene.role('button', { name: tf('phonemeGardenHearWord', 'en', firstCard.exampleWord) })
    Scene.scene(
      { update: PhonemeGarden.update, view: PhonemeGarden.view },
      Scene.with(PhonemeGarden.init()),
      Scene.Mount.resolve({ name: 'phonemeGardenAudio' }, PhonemeGarden.SoundPlayed()),
      Scene.expect(soundButton).toBeEnabled(),
      Scene.expect(pictureButton).toBeEnabled(),
      Scene.click(soundButton),
      Scene.Command.resolveAll([{ name: 'PlayAudioFile' }, PhonemeGarden.SoundPlayed()]),
      Scene.expect(Scene.selector('.phoneme-tile--bloomed')).toExist(),
      Scene.click(pictureButton),
      Scene.Command.resolveAll([{ name: 'Speak' }, PhonemeGarden.SoundPlayed()]),
      Scene.expect(soundButton).toBeEnabled(),
      Scene.expect(pictureButton).toBeEnabled(),
      Scene.Command.expectNone(),
    )
  })
})
