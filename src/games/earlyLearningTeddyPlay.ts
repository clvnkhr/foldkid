import type { StringKey } from '../i18n'
import type { LearningChoice, LearningTrial } from './earlyLearningTypes'
import { teddyCareTrial } from './earlyLearningTeddyCareDomain'

const choice = (id: string, symbol: string, label: StringKey): LearningChoice => ({ id, picture: { symbol, label } })

export const wardrobeClothes = [
  choice('hat', '🧢', 'earlyWeatherHat'), choice('sunglasses', '🕶️', 'earlyWeatherSunglasses'),
  choice('coat', '🧥', 'earlyWeatherCoat'), choice('dress', '👗', 'earlyTeddyPartyDress'),
  choice('scarf', '🧣', 'earlyWeatherScarf'), choice('umbrella', '☂️', 'earlyWeatherUmbrella'),
]

export const weatherOptions = [
  choice('sun', '☀️', 'earlyWeatherSun'), choice('rain', '🌧️', 'earlyWeatherRain'), choice('snow', '❄️', 'earlyWeatherSnow'),
]

export const teddyWeather = (history: readonly string[], turn: number) =>
  weatherOptions.find(weather => weather.id === history[0]) ?? weatherOptions[turn % weatherOptions.length]!

export const teddyWeatherProblem = (history: readonly string[], turn: number) => {
  switch (teddyWeather(history, turn).id) {
    case 'rain': return history.includes('umbrella') ? undefined : 'earlyTeddyWet'
    case 'snow': return history.includes('coat') && history.includes('scarf') ? undefined : 'earlyTeddyCold'
    default:
      if (history.includes('coat')) return 'earlyTeddyHot'
      return history.includes('sunglasses') || history.includes('hat') ? undefined : 'earlyTeddyBright'
  }
}

const wardrobeState = (turn: number, history: readonly string[], selection: string): readonly string[] => {
  if (selection === 'weather') {
    const index = weatherOptions.indexOf(teddyWeather(history, turn))
    const next = weatherOptions[(index + 1) % weatherOptions.length]!
    return [next.id, ...history.filter(id => !weatherOptions.some(weather => weather.id === id))]
  }
  if (selection === 'outdoors') return teddyWeatherProblem(history, turn) ? history : [...history, 'outdoors']
  if (history.includes(selection)) return history.filter(id => id !== selection)
  const fitsBody = selection === 'coat' || selection === 'dress'
  return [...history.filter(id => !(fitsBody && (id === 'coat' || id === 'dress'))), selection]
}

export const feelings = [
  choice('happy', '😊', 'earlyFeelingHappy'), choice('sad', '😢', 'earlyFeelingSad'),
  choice('angry', '😠', 'earlyFeelingAngry'), choice('surprised', '😮', 'earlyFeelingSurprised'),
]
const seats = ['seat-0', 'seat-1', 'seat-2'] as const

const guestSets = [
  [0, 1], [3, 2], [2, 0, 3], [1, 3, 2], [3, 2, 0], [2, 1, 0],
] as const

export const teddyGuests = (turn: number) =>
  guestSets[turn % guestSets.length]!.map((mood, index) => ({ seat: seats[index]!, mood: feelings[mood]! }))

export const nextTeddyGuest = (history: readonly string[], turn: number) => {
  const waiting = teddyGuests(turn).filter(guest => !history.includes(guest.seat))
  return waiting.find(guest => guest.seat === selectedItem(history)) ?? waiting[0]
}

const teddyFaceAttempt = (history: readonly string[], turn: number, action: string) => {
  const [mood, seat] = action.split(':')
  if (!feelings.some(face => face.id === mood)) return undefined
  const guest = seat ? teddyGuests(turn).find(guest => guest.seat === seat) : nextTeddyGuest(history, turn)
  return guest && !history.includes(guest.seat) ? { mood, guest } : undefined
}

export const teddyFaceMismatch = (history: readonly string[], turn: number, action: string) => {
  const attempt = teddyFaceAttempt(history, turn, action)
  return attempt && attempt.mood !== attempt.guest.mood.id ? attempt.guest.seat : undefined
}

const playFaces = (turn: number, history: readonly string[], action: string): readonly string[] => {
  const placements = history.filter(id => !id.startsWith('selected:'))
  const selected = teddyGuests(turn).find(guest => action === guest.seat && !placements.includes(guest.seat))
  if (selected) return [...placements, `selected:${selected.seat}`]
  const attempt = teddyFaceAttempt(history, turn, action)
  return attempt && attempt.mood === attempt.guest.mood.id ? [...placements, attempt.guest.seat] : history
}

export const floorObjects = [
  { ...choice('sock', '🧦', 'earlyTeddySock'), basket: 'clothes' }, { ...choice('puzzle', '🧩', 'earlyTeddyPuzzle'), basket: 'toys' },
  { ...choice('spoon', '🥄', 'earlyTeddySpoon'), basket: 'dishes' }, { ...choice('mitten', '🧤', 'earlyTeddyMitten'), basket: 'clothes' },
  { ...choice('train', '🚂', 'earlyTeddyTrain'), basket: 'toys' }, { ...choice('cup', '☕', 'earlyTeddyCup'), basket: 'dishes' },
]

export const baskets = [
  choice('clothes', '👕', 'earlyClothesBin'), choice('toys', '🧸', 'earlyToyBin'), choice('dishes', '🍽️', 'earlyDishBin'),
]

export const selectedItem = (history: readonly string[]): string | undefined =>
  history.find(entry => entry.startsWith('selected:'))?.slice('selected:'.length)

export const basketForItem = (history: readonly string[], item: string): string | undefined =>
  history.find(entry => entry.startsWith(`${item}:`))?.slice(item.length + 1)

export const teddyTidyAttempt = (history: readonly string[], selection: string) => {
  const [item, basket] = baskets.some(basket => basket.id === selection) ? [selectedItem(history), selection] : selection.split(':')
  const object = floorObjects.find(object => object.id === item)
  return object && !basketForItem(history, object.id) && baskets.some(option => option.id === basket)
    ? { object, basket } : undefined
}

const cleanState = (history: readonly string[], selection: string): readonly string[] => {
  const selected = selectedItem(history)
  const placements = history.filter(id => !id.startsWith('selected:'))
  const attempt = teddyTidyAttempt(history, selection)
  if (attempt) return attempt.basket === attempt.object.basket
    ? [...placements, `${attempt.object.id}:${attempt.basket}`] : history
  if (!floorObjects.some(object => object.id === selection) || basketForItem(history, selection)) return history
  return selection === selected ? placements : [...placements, `selected:${selection}`]
}

export const teddyPlayTrials = {
  dressWeather: (turn: number): LearningTrial => ({
    prompt: 'earlyTeddyWardrobePlay', scene: [], answer: [], remember: true,
    choices: [...wardrobeClothes, choice('weather', '🌦️', 'earlyTeddyChangeWeather'), choice('outdoors', '🚪', 'earlyTeddyGoOutside')],
    freePlay: (history, action) => wardrobeState(turn, history, action),
    achieved: history => history.includes('outdoors'),
    rejected: (history, action) => action === 'outdoors' && Boolean(teddyWeatherProblem(history, turn)),
  }),
  teddyRoutine: teddyCareTrial,
  feelingsFaces: (turn: number): LearningTrial => ({
    prompt: 'earlyTeddyMirrorPlay', scene: [], answer: [], unordered: true, remember: true,
    choices: [
      ...feelings, ...teddyGuests(turn).map(({ seat, mood }) => ({ id: seat, picture: mood.picture })),
      ...feelings.flatMap(mood => teddyGuests(turn).map(guest => ({ id: `${mood.id}:${guest.seat}`, picture: mood.picture }))),
    ],
    freePlay: (history, action) => playFaces(turn, history, action),
    achieved: history => teddyGuests(turn).every(guest => history.includes(guest.seat)),
    rejected: (history, action) => Boolean(teddyFaceMismatch(history, turn, action)),
  }),
  cleanUpCrew: (): LearningTrial => ({
    prompt: 'earlyTeddyCleanupPlay', scene: [], answer: [], unordered: true, remember: true,
    choices: [
      ...floorObjects, ...baskets,
      ...floorObjects.flatMap(({ id, picture }) => baskets.map(basket => ({ id: `${id}:${basket.id}`, picture }))),
    ],
    freePlay: cleanState,
    achieved: history => floorObjects.every(object => basketForItem(history, object.id) === object.basket),
    rejected: (history, action) => {
      const attempt = teddyTidyAttempt(history, action)
      return Boolean(attempt && attempt.basket !== attempt.object.basket)
    },
  }),
}
