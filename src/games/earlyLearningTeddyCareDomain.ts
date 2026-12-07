import type { StringKey } from '../i18n'
import type { LearningChoice, LearningTrial } from './earlyLearningTypes'

export const teddyCareRooms = [
  { id: 'breakfast', symbol: '🍽️', label: 'earlyTeddyBreakfastRoom' },
  { id: 'wash', symbol: '🛁', label: 'earlyTeddyBathRoom' },
  { id: 'sleep', symbol: '🛏️', label: 'earlyTeddyBedRoom' },
] as const satisfies readonly { id: string; symbol: string; label: StringKey }[]

export const teddyBites = [
  { id: 'apple', symbol: '🍎', label: 'picnicBasketApple', stain: 'left' },
  { id: 'strawberry', symbol: '🍓', label: 'picnicBasketStrawberry', stain: 'right' },
  { id: 'waffle', symbol: '🧇', label: 'earlyTeddyWaffle', stain: 'paw' },
] as const satisfies readonly { id: string; symbol: string; label: StringKey; stain: string }[]

export const teddyStains = ['left', 'right', 'paw'] as const
export const teddyStars = ['one', 'two', 'three', 'four', 'five'] as const
type CareRoom = typeof teddyCareRooms[number]['id']
export const teddyMealSize = 2

export const readTeddyCare = (history: readonly string[], turn: number) => {
  const fed = teddyBites.filter(bite => history.includes(`fed:${bite.id}`))
  const startingStain = teddyStains[turn % teddyStains.length]
  const dirty = teddyStains.filter(place => !history.includes(`clean:${place}`) &&
    (place === startingStain || fed.some(bite => bite.stain === place)))
  return {
    room: teddyCareRooms.find(room => room.id === history[0])?.id ?? 'breakfast',
    last: history[1]?.slice(4),
    fed: fed.map(bite => bite.id),
    dirty,
    stars: teddyStars.filter(star => history.includes(`lit:${star}`)),
    tucked: history.includes('tucked'),
    night: history.includes('night'),
    asleep: history.includes('asleep'),
  }
}

export const teddySleepProblem = (state: ReturnType<typeof readTeddyCare>) => {
  if (state.fed.length < teddyMealSize) return 'earlyTeddyStillHungry'
  if (state.dirty.length) return 'earlyTeddyStillDirty'
  if (!state.tucked) return 'earlyTeddyNeedsBlanket'
  if (!state.night) return 'earlyTeddyTooBright'
  return undefined
}

const playCare = (turn: number, history: readonly string[], action: string): readonly string[] => {
  const state = readTeddyCare(history, turn)
  const put = (room: CareRoom, flags: readonly string[]) => [room, `did:${action}`, ...flags]
  const flags = history.slice(2)
  const destination = teddyCareRooms.find(room => room.id === action)?.id
  if (destination) return state.room === destination ? history : put(destination, flags)

  if (state.room === 'breakfast') {
    const bite = teddyBites.find(item => item.id === action)
    return bite && !state.fed.includes(bite.id) && state.fed.length < teddyMealSize
      ? put(state.room, [...flags.filter(part => part !== `clean:${bite.stain}`), `fed:${bite.id}`]) : history
  }

  if (state.room === 'wash') {
    const place = state.dirty.find(stain => action === `soap:${stain}`)
    return place ? put(state.room, [...flags, `clean:${place}`]) : history
  }

  if (action === 'doze') return teddySleepProblem(state) ? history : put(state.room, [...flags, 'asleep'])
  if (action === 'lamp' || action === 'blanket') {
    const attribute = action === 'lamp' ? 'night' : 'tucked'
    return put(state.room, flags.includes(attribute) ? flags.filter(part => part !== attribute) : [...flags, attribute])
  }
  const star = teddyStars.find(id => action === `star:${id}`)
  return star && state.night ? put(state.room, state.stars.includes(star)
    ? flags.filter(part => part !== `lit:${star}`) : [...flags, `lit:${star}`]) : history
}

const choice = (id: string, symbol: string, label: StringKey): LearningChoice => ({ id, picture: { symbol, label } })

export const teddyCareTrial = (turn: number): LearningTrial => ({
  prompt: 'earlyTeddyDayPlay',
  unordered: true,
  remember: true,
  choices: [
    ...teddyCareRooms.map(({ id, symbol, label }) => choice(id, symbol, label)),
    ...teddyBites.map(({ id, symbol, label }) => choice(id, symbol, label)),
    ...teddyStains.map(place => choice(`soap:${place}`, '🫧', 'earlyTeddyWashSpot')),
    ...teddyStars.map(star => choice(`star:${star}`, '✦', 'earlyTeddyLightStar')),
    choice('doze', '🌙', 'earlyTeddyTrySleep'), choice('lamp', '💡', 'earlyTeddyLamp'), choice('blanket', '▧', 'earlyTeddyBlanket'),
  ],
  scene: [],
  answer: [],
  freePlay: (history, action) => playCare(turn, history, action),
  achieved: history => readTeddyCare(history, turn).asleep,
  rejected: (history, action) => {
    const state = readTeddyCare(history, turn)
    return action === 'doze' && state.room === 'sleep' && Boolean(teddySleepProblem(state))
  },
})
