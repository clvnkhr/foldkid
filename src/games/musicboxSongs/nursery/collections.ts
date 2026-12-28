import { animals } from './animals'
import { chants } from './chants'
import { comptines } from './comptines'
import { cradle } from './cradle'
import { fingers } from './fingers'
import { kinderlieder } from './kinderlieder'
import { motherGoose } from './motherGoose'
import { playground } from './playground'
import { singalong } from './singalong'
import { storySongs } from './storySongs'

// Keep published positions stable. New groups go at the end.
export const nurseryGroups = { motherGoose, animals, playground, fingers, cradle, storySongs, chants, singalong, comptines, kinderlieder }
export const rhymes = Object.values(nurseryGroups).flat()

// The picker uses each song's sung title in every locale.
export const rhymeTitles: Record<`musicBoxRhyme_${string}`, string> = Object.fromEntries(
  rhymes.map(({ id, title }) => [`musicBoxRhyme_${id}`, title]),
)
