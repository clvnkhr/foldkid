import { Schema as S } from 'effect'
import type { Html } from 'foldkit/html'

import type { StringKey } from '../i18n'
import { storyKeys, type AddedStoryId } from '../i18n/storybookCollection'
import { creaturesArt } from './storybookCreaturesArt'
import { crowPitcherArt } from './storybookCrowArt'
import { folktalesArt } from './storybookFolktalesArt'
import { hareTortoiseArt } from './storybookHareArt'
import { lionMouseArt } from './storybookLionArt'
import { meadowArt } from './storybookMeadowArt'

export interface Story {
  readonly title: StringKey
  readonly pages: readonly [StringKey, ...StringKey[]]
  readonly art: (page: number) => Html
  readonly spine: string
  readonly coverPage?: number
}

const illustrations = { ...folktalesArt, ...meadowArt, ...creaturesArt } satisfies Record<AddedStoryId, Story['art']>

const book = (id: AddedStoryId, spine: string, coverPage = 0): Story => {
  const [title, ...pages] = storyKeys(id)
  return { title, pages, art: illustrations[id], spine, coverPage }
}

// Original retellings of classic fables and folk tales. Sources include The Æsop for Children
// (1919, Gutenberg #19994), English Fairy Tales (Jacobs, #7439), and Little Red Hen (1918, #18735).
export const STORIES = {
  lionMouse: {
    title: 'storyLionTitle',
    pages: ['storyLionPage1', 'storyLionPage2', 'storyLionPage3', 'storyLionPage4', 'storyLionPage5'],
    art: lionMouseArt,
    spine: '#ab6b49',
  },
  hareTortoise: {
    title: 'storyHareTitle',
    pages: ['storyHarePage1', 'storyHarePage2', 'storyHarePage3', 'storyHarePage4', 'storyHarePage5'],
    art: hareTortoiseArt,
    spine: '#6d8151',
  },
  crowPitcher: {
    title: 'storyCrowTitle',
    pages: ['storyCrowPage1', 'storyCrowPage2', 'storyCrowPage3', 'storyCrowPage4', 'storyCrowPage5'],
    art: crowPitcherArt,
    spine: '#57798b',
  },
  threeLittlePigs: book('threeLittlePigs', '#ab6a72'),
  goldilocks: book('goldilocks', '#977044'),
  enormousTurnip: book('enormousTurnip', '#77609b', 2),
  littleRedHen: book('littleRedHen', '#ad6554'),
  northWindSun: book('northWindSun', '#688ba0'),
  townCountryMouse: book('townCountryMouse', '#8472a2'),
  foxGrapes: book('foxGrapes', '#9a5e7d'),
  bundleSticks: book('bundleSticks', '#8b7455'),
  foxStork: book('foxStork', '#ad7357'),
  dogReflection: book('dogReflection', '#537f8e'),
  antDove: book('antDove', '#638d70'),
  antGrasshopper: book('antGrasshopper', '#65814d'),
} as const satisfies Record<AddedStoryId | 'lionMouse' | 'hareTortoise' | 'crowPitcher', Story>

export type Book = keyof typeof STORIES
export const Book = S.Literals(Object.keys(STORIES) as Book[])
