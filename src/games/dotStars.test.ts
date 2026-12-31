import { Effect } from 'effect'
import { Scene, Story } from 'foldkit/test'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { t } from '../i18n'
import * as Game from './dotShapes'
import { atStar, chartAt, charts, follow, pickup, toSky } from './dotStars'
import { validPoint } from './dotShapesDomain'

const play = (model: Game.Model, message: Game.Message) => Game.update(model, message, 'en', true, {})
const start = (picture = 0) => ({ ...Game.init(), stars: true, picture })
const key = (revision: number, key = 'Enter') => Game.KeyboardPressed({ key, dotId: null, shift: false, revision })
const first = chartAt(0).stars.map(atStar)
const draw = (id: number, from: number, revision = 0) => Game.ContactStarted({ id, revision, ...first[from]!, dotId: from })
const end = (id: number, to: number, revision = 0) => Game.ContactEnded({ id, revision, ...first[to]!, moved: true })
const mounted = [{ name: 'dotShapesInput' }, Game.ContactCancelled({ id: 999, revision: 0 })] as const
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals() })

describe('Connect the stars', () => {
  it('lets every picture be drawn continuously, star by star and with a keyboard', () => {
    expect(charts.length).toBe(36)
    expect(new Set(charts.map(c => c.puzzle.id)).size).toBe(charts.length)
    for (const [picture, chart] of charts.entries()) {
      let pressed = start(picture)
      let taps = pressed
      let traced = pressed
      const points = chart.stars.map(atStar)
      for (const [i, point] of points.entries()) {
        expect(validPoint(point)).toBe(true)
        const [x,y] = toSky(point)
        expect(x).toBeCloseTo(chart.stars[i]![0])
        expect(y).toBeCloseTo(chart.stars[i]![1])
        const down = Game.ContactStarted({ ...point, id: 0, revision: 0, dotId: null })
        taps = play(play(taps, down)[0], Game.ContactEnded({ ...point, id: 0, revision: 0, moved: false }))[0]
        pressed = play(pressed, key(0, i % 2 ? ' ' : 'Enter'))[0]
        traced = play(traced, i ? Game.ContactMoved({ ...point, id: 0, revision: 0 }) : down)[0]
        expect(taps.lit, chart.puzzle.id).toBe(i+1)
        expect(pressed.lit).toBe(i+1)
        expect(traced.traces[0]?.count, chart.puzzle.id).toBe(i+1)
        expect(traced.lit).toBe(0)
      }
      const done = play(traced, Game.ContactEnded({ ...points.at(-1)!, id: 0, revision: 0, moved: true }))[0]
      expect(done).toEqual(pressed)
      expect(done).toEqual(taps)
      expect(done.traces).toEqual([])
      expect(play(done, key(done.revision))).toEqual([done, []])
    }
  })

  it('allows forgiving fast swipes in order but protects corners, cancels and unrelated touches', () => {
    const stars = chartAt(0).stars
    expect(pickup(stars, 0, first[2]!, null)).toBeNull()
    expect(pickup(stars, 0, first[0]!, 1)).toBeNull()
    expect(follow([[0,0],[40,0],[80,0]], 1, atStar([0,0]), atStar([120,6]))).toBe(3)
    expect(follow([[0,0],[80,0],[40,0]], 1, atStar([0,0]), atStar([120,0]))).toBe(2)
    const initial = start()
    const [touch] = play(initial, draw(3, 0))
    expect(play(touch, draw(3, 1))).toEqual([touch, []])
    expect(play(touch, end(2, 1))).toEqual([touch, []])
    expect(play(touch, end(3, 2))[0].lit).toBe(1)
    const [moved] = play(touch, Game.ContactMoved({ ...first[1]!, id: 3, revision: 0 }))
    expect(moved.traces[0]?.count).toBe(2)
    expect(play(moved, Game.ContactCancelled({ revision: 0, id: 3 }))).toEqual([initial, []])
    const [next] = play(moved, Game.ChangedPicture({ step: -1 }))
    expect(next.picture).toBe(charts.length-1)
    expect(play(next, end(3, 1))).toEqual([next, []])
    expect(play(next, Game.ChangedPicture({ step: 1 }))[0].picture).toBe(0)
    expect(play(next, key(0))).toEqual([next, []])
  })

  it('keeps free artwork separate, resumes partial pictures and clears just the active mode', () => {
    Story.story(play, Story.with(Game.init()), Story.message(key(0)),
      Story.message(Game.SetStars({ enabled: true })),
      Story.message(key(1)), Story.message(key(1)), Story.message(Game.Undo()),
      Story.model(m => expect(m.lit).toBe(1)),
      Story.message(Game.SetStars({ enabled: false })),
      Story.model(m => expect(m.points).toHaveLength(1)),
      Story.message(Game.SetStars({ enabled: true })),
      Story.model(m => expect(m.lit).toBe(1)),
      Story.message(Game.Clear()),
      Story.model(m => { expect(m.points).toHaveLength(1); expect(m.lit).toBe(0) }),
      Story.Command.expectNone())
  })

  it('speaks the completed picture once and repeats on request, respecting mute and voice settings', async () => {
    const speech = vi.fn((utterance: SpeechSynthesisUtterance) => utterance.onend?.call(utterance, new Event('end') as SpeechSynthesisEvent))
    vi.stubGlobal('speechSynthesis', { speak: speech, cancel: vi.fn(), getVoices: () => [] })
    vi.stubGlobal('SpeechSynthesisUtterance', class Utterance {
      text: string
      constructor(text: string) { this.text = text }
    })
    const [tap] = play(start(), draw(7, 0))
    const [part, firstSounds] = Game.update(tap, end(7, 1), 'de', false, {})
    expect(firstSounds.map(c => c.name)).toEqual(['DotShapesPlayPop'])
    const options = { pitch: .83, rate: 1.25 }
    const [held] = play(part, draw(8, 2))
    const [done, commands] = Game.update(held, end(8, 2), 'de', false, options)
    expect(commands.map(c => c.name)).toEqual(['PlayChime', 'Speak'])
    expect(Game.update(done, end(8, 2), 'de', false, options)[1]).toEqual([])
    await Effect.runPromise(commands[1]!.effect)
    expect(speech).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ text: t('shapeTriangle', 'de'), ...options, lang: 'de' }))
    expect(play(held, end(8, 2))).toEqual([done, []])
    const listen = Game.HeardPicture({ revision: done.revision })
    expect(play(done, listen)[1]).toEqual([])
    expect(Game.update(done, listen, 'de', false, options)[1].map(c => c.name)).toEqual(['Speak'])
    expect(Game.update(Game.interrupt(done), listen, 'de', false, options)[1]).toEqual([])
  })

  it('keeps the last touch target mounted until release, including when an iOS touch cancels', () => {
    const [held] = play({ ...start(), lit: 2 }, draw(1, 2))
    expect(held.traces[0]?.count).toBe(3)
    Scene.scene({ update: play, view: (m: Game.Model) => Game.view(m, 'en', false) }, Scene.with(held),
      Scene.Mount.resolveAll(mounted),
      Scene.expect(Scene.role('button', { name: 'Next star 3' })).toHaveAttr('data-dot-shapes-id', '2'),
      Scene.expect(Scene.selector('.dot-stars-art')).not.toExist(), Scene.Command.expectNone())
    const [cancelled] = play(held, Game.ContactCancelled({ id: 1, revision: 0 }))
    expect(cancelled).toEqual({ ...start(), lit: 2 })
  })

  it('keeps the reward visible but hides audio replay when muted', () => {
    Scene.scene({ update: play, view: (m: Game.Model) => Game.view(m, 'en', true) },
      Scene.with({ ...start(), lit: 3 }), Scene.Mount.resolveAll(mounted),
      Scene.expect(Scene.role('status')).toHaveText(t('shapeTriangle')),
      Scene.expect(Scene.selector('.dot-stars-art')).toExist(),
      Scene.expect(Scene.selector('.dot-stars-listen')).not.toExist(),
      Scene.Command.expectNone())
  })

  it('gives the next star a native label and exposes a named stained glass reward', () => {
    const view = (m: Game.Model) => Game.view(m, 'en', false)
    Scene.scene({ update: play, view }, Scene.with(start()), Scene.Mount.resolveAll(mounted),
      Scene.expect(Scene.role('button', { name: t('dotStars') })).toHaveAttr('aria-pressed', 'true'),
      Scene.expect(Scene.role('button', { name: 'Next star 1' })).toBeEnabled(),
      Scene.expect(Scene.role('status')).toHaveText('0 / 3'),
      Scene.click(Scene.role('button', { name: t('dotStarNext') })),
      Scene.expect(Scene.role('status')).toHaveText('0 / 4'),
      Scene.Command.expectNone())
    Scene.scene({ update: play, view }, Scene.with({ ...start(), lit: 3 }), Scene.Mount.resolveAll(mounted),
      Scene.expect(Scene.role('status')).toHaveText(t('shapeTriangle')),
      Scene.expect(Scene.role('button', { name: t('shapeTriangle') })).toBeEnabled(),
      Scene.expectAll(Scene.all.selector('.dot-stars-pane')).toHaveCount(4),
      Scene.expect(Scene.selector('.dot-stars-next')).not.toExist(),
      Scene.Command.expectNone())
  })
})
