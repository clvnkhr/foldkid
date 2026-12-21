import { favourites } from './favourites'
import { classics } from './classics'
import { world } from './world'
import { choir, traditions, old } from './songbook'

// Keep this order stable. Music Box preferences refer to catalogue positions.
export const carolGroups = { favourites, classics, world, choir, traditions, old }
export const carols = Object.values(carolGroups).flat()
