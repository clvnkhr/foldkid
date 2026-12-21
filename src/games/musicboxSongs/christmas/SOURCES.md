# Christmas scores

Music Box synthesizes these arrangements locally. All timing uses quarter notes, including the pickup. Each melody row starts a highlighted line. A score with no verses displays its melody as note names.

## Sing-alongs

- `favourites.ts` contains traditional English sing-alongs. The comments identify the individual editions and tune references. O Christmas Tree has a fresh English adaptation and the final toy in Up on the Housetop was adapted for children.
- `classics.ts` draws on the [Open Hymnal Christmas edition](https://openhymnal.org/OpenHymnalChristmas2026.pdf), [Open Hymnal ABC notation](https://openhymnal.org/OpenHymnal2026.11.abc) and [John Chambers’ Christmas music collection](https://trillian.mit.edu/~jc/music/abc/xmas/). Shchedryk uses the Ukrainian song and a single melodic line adapted from [Mykola Leontovych’s choral setting](https://imslp.org/wiki/Carol_of_the_Bells_(Leontovych,_Mykola)).
- `world.ts` includes Spanish, French, German, Italian and Polish songs. Each entry or group cites the notation used to check its melody. International songs retain their original titles and sung language in the picker.

## Instrumentals

`songbook.ts` contains 113 arrangements drawn from Benjamin Bloomfield’s [A Collection of Christmas Carols](https://acollectionofchristmascarols.com/). See the collection’s [public domain dedication](https://github.com/bbloomf/christmas-carols/blob/67e39a8e9b337b0cb474259e9e33454764c7da65/LICENSE.md), [source notation](https://github.com/bbloomf/christmas-carols/tree/67e39a8e9b337b0cb474259e9e33454764c7da65/ly/unmapped) and [MIDI editions](https://github.com/bbloomf/christmas-carols/tree/fec34eab5440df5bd3b96b4f64c1251fade502ef/downloads).

The leading voice supplies the melody, with answering parts during long rests. The sounding parts and bass inform a chord reduction for Music Box’s chord and arpeggio modes. The arrangements adapt tempo, repeats, cadences and meter for standalone playback. Modal pieces use the nearest major or minor key label. Where a title has several settings, the picker identifies the tune or arranger.

## Catalogue maintenance

Preferences use numeric song positions. Preserve the ordering in `collections.ts` and within each group. Adding scores inside an existing group requires migrating the later positions. Append new groups after the current ones to preserve existing positions.
