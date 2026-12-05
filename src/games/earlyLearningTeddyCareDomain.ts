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

export const readTeddyCare = (history: readonly string[]) => ({
  room: teddyCareRooms.find(room => room.id === history[0])?.id ?? 'breakfast',
  last: history.find(part => part.startsWith('did:'))?.slice(4),
  fed: teddyBites.filter(bite => history.includes(`fed:${bite.id}`)).map(bite => bite.id),
  clean: teddyStains.filter(place => history.includes(`clean:${place}`)),
  stars: teddyStars.filter(star => history.includes(`lit:${star}`)),
  tucked: history.includes('tucked'),
  night: history.includes('night'),
})

const playCare = (history: readonly string[], action: string): readonly string[] => {
  const state = readTeddyCare(history)
  const put = (room: CareRoom, flags: readonly string[]) => [room, `did:${action}`, ...flags]
  const flags = history.filter(part => part === 'tucked' || part === 'night' || (part.includes(':') && !part.startsWith('did:')))
  const destination = teddyCareRooms.find(room => room.id === action)?.id
  if (destination) return state.room === destination ? history : put(destination, flags)

  if (state.room === 'breakfast') {
    if (action === 'refill') return state.fed.length === teddyBites.length
      ? put(state.room, flags.filter(part => !part.startsWith('fed:'))) : history
    const bite = teddyBites.find(item => item.id === action)
    return bite && !state.fed.includes(bite.id)
      ? put(state.room, [...flags.filter(part => part !== `clean:${bite.stain}`), `fed:${bite.id}`]) : history
  }

  if (state.room === 'wash') {
    const place = teddyStains.find(stain => action === `soap:${stain}`)
    return place && !state.clean.includes(place) ? put(state.room, [...flags, `clean:${place}`]) : history
  }

  if (action === 'lamp' || action === 'blanket') {
    const attribute = action === 'lamp' ? 'night' : 'tucked'
    return put(state.room, flags.includes(attribute) ? flags.filter(part => part !== attribute) : [...flags, attribute])
  }
  const star = teddyStars.find(id => action === `star:${id}`)
  return star && state.night ? put(state.room, state.stars.includes(star)
    ? flags.filter(part => part !== `lit:${star}`) : [...flags, `lit:${star}`]) : history
}

const choice = (id: string, symbol: string, label: StringKey): LearningChoice => ({ id, picture: { symbol, label } })

export const teddyCareTrial = (): LearningTrial => ({
  prompt: 'earlyTeddyDayPlay',
  choices: [
    ...teddyCareRooms.map(({ id, symbol, label }) => choice(id, symbol, label)),
    ...teddyBites.map(({ id, symbol, label }) => choice(id, symbol, label)),
    ...teddyStains.map(place => choice(`soap:${place}`, '🫧', 'earlyTeddyWashSpot')),
    ...teddyStars.map(star => choice(`star:${star}`, '✦', 'earlyTeddyLightStar')),
    choice('refill', '↻', 'earlyTeddyRefill'), choice('lamp', '💡', 'earlyTeddyLamp'), choice('blanket', '▧', 'earlyTeddyBlanket'),
  ],
  scene: [],
  answer: [],
  freePlay: playCare,
})
