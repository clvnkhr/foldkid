import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

import { tf } from '../i18n'
import { classics } from '../i18n/storybookCollection'
import { Book, pageCount, picture } from './storybookCatalogue'

// Original transcriptions with whitespace reflowed, excluding titles, page and section
// numbers, illustrations and their captions. Changing the pagination must preserve these.
const sourceDigests = {
  lionMouse: '45fb9299863fda85adf39475cb65c941da193b2b83b5c3c72696d6b577dfbd7b',
  hareTortoise: 'beadc005840bcdc9f1302ec91d016c63f25b0c381e3e4a2e30a0629cb1f583cc',
  crowPitcher: '45df4f16657bc222cb89e3234cd99f296fb5316f7bb1ea29d6d5ecb4b854e21b',
  northWindSun: '8f3ddd56b12a09a614776a68196462a668cedb46e1124053860aefc247b043f7',
  townCountryMouse: '627193456fb9d7034685a944f52c7ea2c3351edf27ace07391fd8b0ef29f02d0',
  foxGrapes: '4cabb0b059605e3467f83ecb956ed7485dc3b1b2ab133100bf9bb0e7fafe4910',
  bundleSticks: '73daa5f44026f0e02379c1756b56ece2156977bfa8c91d97299b39a66113708f',
  foxStork: 'cc4211494b4fcdd45e0388b1634116e625f91ef412fdec3ef055808de792d7f2',
  dogReflection: 'be4ce2ba686785a7f9ee902f098ac107af26dab3e2eaf10599dbeb30acb2addd',
  antDove: 'c2d4bf5be4c6c321c86a069b66d4fd228b69a4d3d78adca6608ae216f71f091e',
  antGrasshopper: '0ef9c492f4c5b436e57caa82daddabe98a686cc338da53490a99b763785e8113',
  enormousTurnip: 'cc4ce11cc0b30f201a997c134592594c6918735e20f9f63c9ec1a2f8b2b48174',
  goldilocks: '3eaceb12845f088fc381c1280aa6191f50b3be0825bb7485cd3b4cf4def25144',
  littleRedHen: '2b136df1a7e7ef572bb081c173c8dd4c4db9b6f9714476f8e84a0f370c22c837',
  threeLittlePigs: '63cc3ae8dd6e667f2ded35089501944549a5ea581d9879ec590d4cbc9751d6b2',
} satisfies Record<Book, string>

describe('Classic editions', () => {
  it.each(Book.literals)('retains every word and punctuation mark of %s', book => {
    const pages = Array.from({ length: pageCount(book, 'en') }, (_, i) => tf('storyBookPage', 'en', book, i))
    expect(createHash('sha256').update(pages.join(' ')).digest('hex')).toBe(sourceDigests[book])
    expect(tf('storyBookName', 'en', book)).toBe(classics[book].title)
    expect(tf('storyBookEdition', 'en', book)).toMatch(/19[01]\d/)
    expect(classics[book].url).toMatch(/^https:\/\//)
  })

  it('ships each cover, story scene and end page as a local WebP', () => {
    const assets = new Set([`${import.meta.env.BASE_URL}stories/end.webp`])
    for (const book of Book.literals) {
      for (const lang of ['en', 'zh'] as const) {
        assets.add(picture(book, lang))
        for (let i = 0; i < pageCount(book, lang); i++) assets.add(picture(book, lang, i))
      }
    }
    for (const src of assets) {
      const data = readFileSync(join('public', src.slice(import.meta.env.BASE_URL.length)))
      expect(data.toString('ascii', 8, 12), src).toBe('WEBP')
    }
  })
})
