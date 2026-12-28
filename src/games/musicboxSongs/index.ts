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
import { nurseryGroups, rhymes } from './nursery/collections'
import { catalogueSong } from './score'

export const ORIGINAL_SONGS: Song[] = [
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

// Preferences store indices. The original 21 songs and the 160 Christmas
// arrangements retain their places even when browsing the nursery collection.
export const CHRISTMAS_SONGS = carols.map(catalogueSong)
export const NEW_RHYMES = rhymes.map(catalogueSong)
export const SONGS = [...ORIGINAL_SONGS, ...CHRISTMAS_SONGS, ...NEW_RHYMES]

export const NURSERY_COLLECTIONS = [
  'nursery', 'originals', 'motherGoose', 'animals', 'playground', 'fingers',
  'cradle', 'storySongs', 'chants', 'singalong', 'comptines', 'kinderlieder',
] as const
export const CHRISTMAS_COLLECTIONS = [
  'christmas', 'sing', 'favourites', 'classics', 'world', 'instrumental', 'choir', 'traditions', 'old',
] as const
export const COLLECTIONS = ['all', ...NURSERY_COLLECTIONS, ...CHRISTMAS_COLLECTIONS] as const
export type Collection = typeof COLLECTIONS[number]

const membership: Collection[][] = [
  ...ORIGINAL_SONGS.map((): Collection[] => ['all', 'nursery', 'originals']),
  ...CHRISTMAS_SONGS.map((song): Collection[] => ['all', 'christmas', song.instrumental ? 'instrumental' : 'sing']),
  ...NEW_RHYMES.map((): Collection[] => ['all', 'nursery']),
]
const songIndex = new Map(SONGS.map((song, index) => [song.key, index]))
const groups = { ...nurseryGroups, ...carolGroups }
for (const group of Object.keys(groups) as Array<keyof typeof groups>) {
  for (const score of groups[group]) membership[songIndex.get(score.id)!]!.push(group)
}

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
  ...Object.fromEntries(rhymes.map(({ id }) => [id, `musicBoxRhyme_${id}` as const])),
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
