import type { StringKey } from '../i18n'
import type { LearningChoice, LearningTrial } from './earlyLearningTypes'

const choice = (id: string, symbol: string, label: StringKey): LearningChoice => ({ id, picture: { symbol, label } })

export const wardrobeClothes = [
  choice('hat', '🧢', 'earlyWeatherHat'), choice('sunglasses', '🕶️', 'earlyWeatherSunglasses'),
  choice('coat', '🧥', 'earlyWeatherCoat'), choice('dress', '👗', 'earlyTeddyPartyDress'),
  choice('scarf', '🧣', 'earlyWeatherScarf'), choice('umbrella', '☂️', 'earlyWeatherUmbrella'),
]

export const weatherOptions = [
  choice('sun', '☀️', 'earlyWeatherSun'), choice('rain', '🌧️', 'earlyWeatherRain'), choice('snow', '❄️', 'earlyWeatherSnow'),
]

const wardrobeState = (history: readonly string[], selection: string): readonly string[] => {
  if (selection === 'weather') {
    const index = weatherOptions.findIndex(weather => weather.id === history[0])
    const next = weatherOptions[index < 0 ? 1 : (index + 1) % weatherOptions.length]!
    return [next.id, ...history.filter(id => !weatherOptions.some(weather => weather.id === id))]
  }
  if (history.includes(selection)) return history.filter(id => id !== selection)
  const fitsBody = selection === 'coat' || selection === 'dress'
  return [...history.filter(id => !(fitsBody && (id === 'coat' || id === 'dress'))), selection]
}

export const pretendProps = [
  choice('breakfast', '🥣', 'earlyRoutineBreakfast'), choice('brush', '🪥', 'earlyRoutineBrush'),
  choice('wash', '🫧', 'earlyRoutineWash'), choice('read', '📖', 'earlyRoutineRead'), choice('sleep', '🛏️', 'earlyRoutineSleep'),
]

export const feelings = [
  choice('happy', '😊', 'earlyFeelingHappy'), choice('sad', '😢', 'earlyFeelingSad'),
  choice('angry', '😠', 'earlyFeelingAngry'), choice('surprised', '😮', 'earlyFeelingSurprised'),
]

export const floorObjects = [
  choice('sock', '🧦', 'earlyTeddySock'), choice('puzzle', '🧩', 'earlyTeddyPuzzle'),
  choice('spoon', '🥄', 'earlyTeddySpoon'), choice('mitten', '🧤', 'earlyTeddyMitten'),
  choice('train', '🚂', 'earlyTeddyTrain'), choice('cup', '☕', 'earlyTeddyCup'),
]

export const baskets = [
  choice('clothes', '👕', 'earlyClothesBin'), choice('toys', '🧸', 'earlyToyBin'), choice('dishes', '🍽️', 'earlyDishBin'),
]

export const selectedItem = (history: readonly string[]): string | undefined =>
  history.find(entry => entry.startsWith('selected:'))?.slice('selected:'.length)

export const basketForItem = (history: readonly string[], item: string): string | undefined =>
  history.find(entry => entry.startsWith(`${item}:`))?.slice(item.length + 1)

const cleanState = (history: readonly string[], selection: string): readonly string[] => {
  const selected = selectedItem(history)
  const placements = history.filter(id => !id.startsWith('selected:'))
  const place = (item: string, basket: string): readonly string[] => {
    if (basketForItem(history, item)) return history
    return [...placements, `${item}:${basket}`]
  }
  if (baskets.some(basket => basket.id === selection)) {
    if (selected) return place(selected, selection)
    const kept = placements.filter(entry => !entry.endsWith(`:${selection}`))
    return kept.length === placements.length ? history : kept
  }
  const [item, basket] = selection.split(':')
  if (!item || !floorObjects.some(object => object.id === item) || basketForItem(history, item)) return history
  if (basket) return baskets.some(option => option.id === basket) ? place(item, basket) : history
  return item === selected ? placements : [...placements, `selected:${item}`]
}

const freePlay = (
  prompt: StringKey, choices: readonly LearningChoice[], play: NonNullable<LearningTrial['freePlay']>,
): LearningTrial => ({ prompt, choices, scene: [], answer: [], freePlay: play })

export const teddyPlayTrials = {
  dressWeather: () => freePlay('earlyTeddyWardrobePlay', [
    ...wardrobeClothes, choice('weather', '🌦️', 'earlyTeddyChangeWeather'),
  ], wardrobeState),
  teddyRoutine: () => freePlay('earlyTeddyDayPlay', pretendProps, (_history, action) => [action]),
  feelingsFaces: () => freePlay('earlyTeddyMirrorPlay', [
    ...feelings, choice('hug', '♥', 'earlyTeddyHug'),
  ], (_history, mood) => [mood]),
  cleanUpCrew: () => freePlay('earlyTeddyCleanupPlay', [
    ...floorObjects, ...baskets,
    ...floorObjects.flatMap(({ id, picture }) => baskets.map(basket => ({ id: `${id}:${basket.id}`, picture }))),
  ], cleanState),
}
