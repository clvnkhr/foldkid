import { Effect, Match, Schema as S } from 'effect'
import { Render, type Command } from 'foldkit'
import { html } from 'foldkit/html'
import { m } from 'foldkit/message'
import { normalizeLanguage, t, tf, type StringKey } from '../i18n'
import { speakNow, type SpeechOptions } from '../speech'

const Crop = S.Literals(['sunflower', 'strawberry', 'carrot', 'mushroom'])
type Crop = typeof Crop.Type
const Tool = S.Literals(['plant', 'harvest'])
const Amount = S.Literals([1, 2, 5, 10])
const BED_LIMIT = 999
const BedCount = S.Int.check(S.isGreaterThanOrEqualTo(0), S.isLessThanOrEqualTo(BED_LIMIT))

const crops = {
  sunflower: { icon: '🌻', label: 'growingGardenSunflowers' },
  strawberry: { icon: '🍓', label: 'growingGardenStrawberries' },
  carrot: { icon: '🥕', label: 'growingGardenCarrots' },
  mushroom: { icon: '🍄', label: 'growingGardenMushrooms' },
} as const satisfies Record<Crop, { icon: string; label: StringKey }>

const emptyBeds = { sunflower: 0, strawberry: 0, carrot: 0, mushroom: 0 }
export const GardenModel = S.Struct({
  beds: S.Record(Crop, BedCount),
  tool: Tool,
  amount: Amount,
  latest: S.NullOr(S.Struct({ crop: Crop, before: S.Int, delta: S.Int })),
})
export type GardenModel = typeof GardenModel.Type
export const initialGarden: GardenModel = { beds: emptyBeds, tool: 'plant', amount: 1, latest: null }

export const SetGardenAmount = m('GrowingNumbersSetGardenAmount', { amount: Amount })
export const SetGardenTool = m('GrowingNumbersSetGardenTool', { tool: Tool })
export const TendCrop = m('GrowingNumbersTendCrop', { crop: Crop })
export const ClearGarden = m('GrowingNumbersClearGarden')
export const HearGardenTotal = m('GrowingNumbersHearGardenTotal')
export const SoundPlayed = m('GrowingNumbersSoundPlayed')
export const GardenMessage = S.Union([SetGardenAmount, SetGardenTool, TendCrop, ClearGarden, HearGardenTotal])
type GardenMessage = typeof GardenMessage.Type
type GardenCommand = Command.Command<ReturnType<typeof SoundPlayed>>

export const gardenTotal = ({ beds }: GardenModel): number =>
  Crop.literals.reduce((total, crop) => total + beds[crop], 0)

export const bedGrid = (count: number) => {
  const columns = Math.min(Math.max(1, count), Math.max(1, Math.ceil(Math.sqrt(count * 2.2))))
  const rows = Math.ceil(count / columns)
  return { columns, rows, tail: count % columns }
}

const numberIn = (language: string): Intl.NumberFormat => new Intl.NumberFormat(normalizeLanguage(language))

const announceTotal = (total: number, language: string, speech: SpeechOptions): GardenCommand => ({
  name: 'GrowingNumbersSpeakGardenTotal',
  effect: Effect.gen(function* () {
    yield* Render.afterCommit
    if (globalThis.document?.querySelector(`[data-garden-feedback="${total}"]`)) {
      speakNow(numberIn(language).format(total), { ...speech, lang: language })
    }
    return SoundPlayed()
  }).pipe(Effect.catchCause(() => Effect.succeed(SoundPlayed()))),
})

export const updateGarden = (
  model: GardenModel, message: GardenMessage, language: string, muted: boolean, speech: SpeechOptions,
): readonly [GardenModel, readonly GardenCommand[]] =>
  Match.value(message).pipe(
    Match.withReturnType<readonly [GardenModel, readonly GardenCommand[]]>(),
    Match.tagsExhaustive({
      GrowingNumbersSetGardenAmount: ({ amount }) =>
        !S.is(Amount)(amount) || amount === model.amount ? [model, []] : [{ ...model, amount }, []],
      GrowingNumbersSetGardenTool: ({ tool }) =>
        !S.is(Tool)(tool) || tool === model.tool ? [model, []] : [{ ...model, tool }, []],
      GrowingNumbersTendCrop: ({ crop }) => {
        if (!S.is(Crop)(crop)) return [model, []]
        const count = model.beds[crop]
        const delta = model.tool === 'plant' ? Math.min(model.amount, BED_LIMIT - count) : -Math.min(model.amount, count)
        if (delta === 0) return [model, []]
        const before = gardenTotal(model)
        return [{ ...model, beds: { ...model.beds, [crop]: count + delta }, latest: { crop, before, delta } },
          muted ? [] : [announceTotal(before + delta, language, speech)]]
      },
      GrowingNumbersClearGarden: () => gardenTotal(model) === 0 ? [model, []] : [
        { ...initialGarden, amount: model.amount }, muted ? [] : [announceTotal(0, language, speech)],
      ],
      GrowingNumbersHearGardenTotal: () => [model, muted ? [] : [announceTotal(gardenTotal(model), language, speech)]],
    }),
  )

export const viewGarden = (model: GardenModel, language: string, muted: boolean) => {
  const h = html<GardenMessage>()
  const fmt = numberIn(language)
  const harvesting = model.tool === 'harvest'
  const sign = harvesting ? '−' : '+'
  const total = gardenTotal(model)
  const latest = model.latest
  const icon = (glyph: string) => h.span([h.AriaHidden(true)], [glyph])
  const totalAttrs = [h.Class('growing-numbers-garden-total'), h.Attribute('dir', 'ltr')]
  const totalContents = [icon('🪴'), h.span([], [fmt.format(total)])]
  return h.div([
    h.Class('growing-numbers-garden'),
    ...(!muted ? [h.DataAttribute('garden-feedback', String(total))] : []),
  ], [
    h.div([h.Class('growing-numbers-garden-summary')], [
      muted ? h.span(totalAttrs, totalContents) : h.button([
        ...totalAttrs, h.Type('button'),
        h.AriaLabel(tf('growingGardenTotal', language, fmt.format(total))),
        h.OnClick(HearGardenTotal()),
      ], totalContents),
      h.div([h.Class('growing-numbers-garden-change'), h.Attribute('dir', 'ltr'), h.Attribute('role', 'status'), h.Attribute('aria-live', 'polite')], [
        latest ? h.span([h.Key(`${latest.crop}-${latest.before}-${latest.delta}`)], [
          icon(crops[latest.crop].icon),
          `${fmt.format(latest.before)} ${latest.delta < 0 ? '−' : '+'} ${fmt.format(Math.abs(latest.delta))} = ${fmt.format(total)}`,
        ]) : null,
      ]),
    ]),
    h.div([h.Class('growing-numbers-garden-settings')], [
      h.div([h.Class('growing-numbers-garden-tools'), h.Attribute('role', 'group'), h.AriaLabel(t('growingGardenTools', language))],
        Tool.literals.map(tool => h.button([
          h.Type('button'), h.AriaLabel(t(tool === 'plant' ? 'growingGardenPlant' : 'growingGardenHarvest', language)),
          h.AriaPressed(String(tool === model.tool)), h.OnClick(SetGardenTool({ tool })),
        ], [icon(tool === 'plant' ? '🌱' : '🧺')]))),
      h.div([h.Class('growing-numbers-garden-amounts'), h.Attribute('role', 'group'), h.AriaLabel(t('growingGardenAmount', language)), h.Attribute('dir', 'ltr')],
        Amount.literals.map(amount => h.button([
          h.Type('button'), h.AriaPressed(String(amount === model.amount)), h.OnClick(SetGardenAmount({ amount })),
        ], [`${sign}${fmt.format(amount)}`]))),
    ]),
    h.div([h.Class('growing-numbers-beds'), h.Attribute('role', 'group'), h.AriaLabel(t('growingGardenBeds', language))],
      Crop.literals.map(crop => {
        const plant = crops[crop]
        const count = model.beds[crop]
        const { columns, rows, tail } = bedGrid(count)
        const pattern = `growing-numbers-bed-${crop}-dots`
        const actionLabel = tf(harvesting ? 'growingGardenHarvestBed' : 'growingGardenPlantBed', language, t(plant.label, language), fmt.format(count))
        const feedback = latest?.crop === crop ? latest : null
        return h.button([
          h.Class('growing-numbers-bed'), h.Key(crop), h.Type('button'), h.DataAttribute('crop', crop),
          h.AriaLabel(actionLabel), h.Disabled(harvesting ? count === 0 : count >= BED_LIMIT), h.OnClick(TendCrop({ crop })),
        ], [
          h.span([h.Class('growing-numbers-bed-header'), h.AriaHidden(true)], [
            h.span([], [count === 0 || count > 48 ? plant.icon : '']),
            h.span([h.Class('growing-numbers-bed-count'), h.Attribute('dir', 'ltr')], [fmt.format(count)]),
          ]),
          h.span([h.Class('growing-numbers-bed-plants'), h.AriaHidden(true),
            h.Style({ '--bed-columns': String(columns), '--bed-rows': String(Math.max(1, rows)) }),
          ], count > 48 ? [h.svg([
            h.ViewBox(`0 0 ${columns} ${rows}`), h.Attribute('focusable', 'false'), h.AriaHidden(true),
          ], [
            h.defs([], [h.pattern([h.Id(pattern), h.Width('1'), h.Height('1'), h.Attribute('patternUnits', 'userSpaceOnUse')], [
              h.circle([h.Cx('.5'), h.Cy('.5'), h.R('.36'), h.Fill('var(--bed-tone)')], []),
            ])]),
            h.rect([h.Width(String(columns)), h.Height(String(rows - Number(tail > 0))), h.Fill(`url(#${pattern})`)], []),
            ...(tail > 0 ? [h.rect([h.Y(String(rows - 1)), h.Width(String(tail)), h.Height('1'), h.Fill(`url(#${pattern})`)], [])] : []),
          ])] : count > 0 ? Array.from({ length: count }, (_, index) => h.span([
            h.Class('growing-numbers-plant'), h.Key(String(index)),
          ], [plant.icon])) : [h.span([h.Class('growing-numbers-empty-seed')], [harvesting ? '•' : '+'])]),
          feedback ? h.span([
            h.Class('growing-numbers-bed-spark'), h.Key(`spark-${feedback.before}-${feedback.delta}`), h.AriaHidden(true),
          ], [feedback.delta > 0 ? '✦' : '🧺']) : null,
        ])
      })),
  ])
}
