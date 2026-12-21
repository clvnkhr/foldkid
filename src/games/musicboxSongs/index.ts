import type { StringKey } from '../../i18n'
import type { Song } from '../musicboxDomain'
import { song as birthday } from './birthday'
import { song as duke } from './duke'
import { song as fish } from './fish'
import { song as frere } from './frere'
import { song as happy } from './happy'
import { song as incy } from './incy'
import { song as london } from './london'
import { song as mary } from './mary'
import { song as oldMac } from './oldMac'
import { song as row } from './row'
import { song as twinkle } from './twinkle'
import { song as baaBaa } from './baaBaa'
import { song as hickory } from './hickory'
import { song as hotCross } from './hotCross'
import { song as blindMice } from './blindMice'
import { song as polly } from './polly'
import { song as humpty } from './humpty'
import { song as jackJill } from './jackJill'
import { song as heyDiddle } from './heyDiddle'
import { song as thisOldMan } from './thisOldMan'
import { song as boPeep } from './boPeep'
import { carols, carolGroups } from './christmas/collections'
import { catalogueSong } from './christmas/score'

export const NURSERY_SONGS: Song[] = [
  twinkle,
  mary,
  london,
  row,
  oldMac,
  incy,
  fish,
  duke,
  frere,
  happy,
  birthday,
  baaBaa,
  hickory,
  hotCross,
  blindMice,
  polly,
  humpty,
  jackJill,
  heyDiddle,
  thisOldMan,
  boPeep,
]

export const SONGS = [...NURSERY_SONGS, ...carols.map(catalogueSong)]
export const COLLECTIONS = ['all', 'nursery', 'christmas', 'sing', 'favourites', 'classics', 'world', 'instrumental', 'choir', 'traditions', 'old'] as const
export type Collection = typeof COLLECTIONS[number]
const membership = SONGS.map((song): Collection[] => {
  for (const group of Object.keys(carolGroups) as Array<keyof typeof carolGroups>) {
    if (carolGroups[group].some(score => score.id === song.key)) {
      return ['all', 'christmas', song.instrumental ? 'instrumental' : 'sing', group]
    }
  }
  return ['all', 'nursery']
})

export const inCollection = (index: number, collection: Collection): boolean =>
  membership[index]?.includes(collection) ?? false

export const collectionCounts = (order: readonly number[], hidden: readonly boolean[]) => {
  const counts = new Map<Collection, number>(COLLECTIONS.map(group => [group, 0]))
  for (const index of order) {
    if (hidden[index]) continue
    for (const group of membership[index] ?? []) counts.set(group, counts.get(group)! + 1)
  }
  return counts
}

export const SONG_TKEYS: Record<string, StringKey> = {
  ...Object.fromEntries(carols.map(({ id }) => [id, `musicBoxCarol_${id}` as const])),
  twinkle: 'musicBoxTwinkle',
  mary: 'musicBoxMary',
  london: 'musicBoxLondon',
  row: 'musicBoxRow',
  oldMac: 'musicBoxOldMac',
  incy: 'musicBoxIncy',
  fish: 'musicBoxFish',
  duke: 'musicBoxDuke',
  frere: 'musicBoxFrere',
  happy: 'musicBoxHappy',
  birthday: 'musicBoxHappyBirthday',
  baaBaa: 'musicBoxBaaBaa',
  hickory: 'musicBoxHickory',
  hotCross: 'musicBoxHotCross',
  blindMice: 'musicBoxBlindMice',
  polly: 'musicBoxPolly',
  humpty: 'musicBoxHumpty',
  jackJill: 'musicBoxJackJill',
  heyDiddle: 'musicBoxHeyDiddle',
  thisOldMan: 'musicBoxThisOldMan',
  boPeep: 'musicBoxBoPeep',
}
