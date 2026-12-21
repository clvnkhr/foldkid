import type { CarolScore } from './score'

// Traditional tunes arranged for one singing voice. Keep the refrains in
// the lyric sequence so the words follow the music through every repeat.
const jingleRefrain = [
  'Jingle bells, jingle bells,',
  'Jingle all the way!',
  'Oh, what fun it is to ride',
  'In a one-horse open sleigh, hey!',
  'Jingle bells, jingle bells,',
  'Jingle all the way!',
  'Oh, what fun it is to ride',
  'In a one-horse open sleigh!',
]

// James Lord Pierpont, 1857. The familiar modern folk tune varies from
// Pierpont’s first edition, especially in the refrain.
// https://www.gutenberg.org/ebooks/10535
const jingleBells: CarolScore = {
  id: 'jingleBells', title: 'Jingle Bells', emoji: '🛷', key: 'C', meter: 4, bpm: 164,
  melody: [
    'G3 E4 D4 C4 | G3:3',
    'G3:0.5 G3:0.5 | G3 E4 D4 C4 | A3:4',
    'A3 F4 E4 D4 | B3:4',
    'G4 G4 F4 D4 | E4:4',
    'G3 E4 D4 C4 | G3:4',
    'G3 E4 D4 C4 | A3:3.5',
    'A3:0.5 | A3 F4 E4 D4 | G4 G4 G4',
    'G4 | A4 G4 F4 D4 | C4:2 G4:2',
    'E4 E4 E4:2 | E4 E4 E4:2',
    'E4 G4 C4:1.5 D4:0.5 | E4:4',
    'F4 F4 F4:1.5 F4:0.5 | F4 E4 E4',
    'E4:0.5 E4:0.5 | E4 D4 D4 E4 | D4:2 G4:2',
    'E4 E4 E4:2 | E4 E4 E4:2',
    'E4 G4 C4:1.5 D4:0.5 | E4:4',
    'F4 F4 F4:1.5 F4:0.5 | F4 E4 E4',
    'E4:0.5 E4:0.5 | G4 G4 F4 D4 | C4:3 -',
  ],
  verses: [
    [
      'Dashing through the snow', 'In a one-horse open sleigh,',
      'O’er the fields we go,', 'Laughing all the way.',
      'Bells on bobtail ring,', 'Making spirits bright,',
      'What fun it is to ride and sing', 'A sleighing song tonight! Oh!',
      ...jingleRefrain,
    ],
    [
      'A day or two ago,', 'I thought I’d take a ride,',
      'And soon Miss Fanny Bright', 'Was seated by my side.',
      'The horse was lean and lank,', 'Misfortune seemed his lot,',
      'He got into a drifted bank,', 'And then we got upsot! Oh!',
      ...jingleRefrain,
    ],
    [
      'A day or two ago,', 'The story I must tell,',
      'I went out on the snow,', 'And on my back I fell.',
      'A gent was riding by', 'In a one-horse open sleigh,',
      'He laughed as there I sprawling lay,', 'But quickly drove away! Oh!',
      ...jingleRefrain,
    ],
    [
      'Now the ground is white,', 'Go it while you’re young,',
      'Take the girls tonight', 'And sing this sleighing song.',
      'Just get a bobtailed bay,', 'Two forty as his speed,',
      'Hitch him to an open sleigh', 'And crack! You’ll take the lead! Oh!',
      ...jingleRefrain,
    ],
  ],
  chords: [
    'C:8 C:4 F:4 F:4 G7:8 C:4',
    'C:8 C:4 F:4 F:4 C:4 Dm:2 G7:2 C:2 G7:2',
    'C:8 C:4 C7:4 F:4 C:4 D7:4 G7:4',
    'C:8 C:4 C7:4 F:4 C:4 G7:4 C:4',
  ].join(' '),
}

const goodTidings = [
  'Good tidings we bring', 'To you and your kin,',
  'We wish you a merry Christmas', 'And a happy New Year!',
]
const wishVerse = (request: string, ending: string) =>
  [request, request, request, ending, ...goodTidings]
const merryChristmas = wishVerse('We wish you a merry Christmas', 'And a happy New Year!')

const weWishYou: CarolScore = {
  id: 'weWishYou', title: 'We Wish You a Merry Christmas', emoji: '🎁', key: 'G', meter: 3, pickup: 1, bpm: 143,
  melody: [
    'D4 | G4 G4:0.5 A4:0.5 G4:0.5 F#4:0.5 | E4 C4',
    'E4 | A4 A4:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4 D4',
    'D4 | B4 B4:0.5 C5:0.5 B4:0.5 A4:0.5 | G4 E4',
    'D4:0.5 D4:0.5 | E4 A4 F#4 | G4:2',
    'D4 | G4 G4 G4 | F#4:2',
    'F#4 | G4 F#4 E4 | D4:2',
    'A4 | B4 A4:0.5 A4:0.5 G4 | D5 D4',
    'D4:0.5 D4:0.5 | E4 A4 F#4 | G4:2',
  ],
  verses: [
    merryChristmas,
    wishVerse('Oh, bring us some figgy pudding', 'And bring it right here!'),
    wishVerse('For we all like figgy pudding', 'So bring it right here!'),
    wishVerse('We won’t go until we get some', 'So bring it right here!'),
    merryChristmas,
  ],
  chords: '- G:3 C:3 A7:3 D:3 B7:3 Em:3 Am:2 D7 G:3 G:3 D:3 A7:3 D7:3 G:3 D:3 Am:2 D7 G:2',
}

const faLa = 'Fa la la la la, la la la la!'
const deckVerse = (...lines: string[]) => lines.flatMap(line => [line, faLa])
const deckCall = 'G4:1.5 F4:0.5 E4 D4 | C4 D4 E4 C4'
const deckResponse = 'D4:0.5 E4:0.5 F4:0.5 D4:0.5 E4:1.5 D4:0.5 | C4 B3 C4:2'

// The Welsh tune Nos Galan. The middle “fa la” climbs to the high C.
// https://abcnotation.com/tunePage?a=trillian.mit.edu%2F~jc%2Fmusic%2Fabc%2Fmirror%2Fgranis.net%2Frlwalker%2Fabc%2Fdeckthehalls%2F0000
const deckTheHalls: CarolScore = {
  id: 'deckTheHalls', title: 'Deck the Halls', emoji: '🍃', key: 'C', meter: 4, bpm: 150,
  melody: [
    deckCall, deckResponse, deckCall, deckResponse,
    'D4:1.5 E4:0.5 F4 D4 | E4:1.5 F4:0.5 G4 D4',
    'E4:0.5 F#4:0.5 G4 A4:0.5 B4:0.5 C5 | B4 A4 G4:2',
    deckCall, 'A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:1.5 F4:0.5 | E4 D4 C4:2',
  ],
  verses: [
    deckVerse('Deck the halls with boughs of holly,', '’Tis the season to be jolly,',
      'Don we now our gay apparel,', 'Troll the ancient Yuletide carol,'),
    deckVerse('See the blazing Yule before us,', 'Strike the harp and join the chorus,',
      'Follow me in merry measure,', 'While I tell of Yuletide treasure,'),
    deckVerse('Fast away the old year passes,', 'Hail the new, ye lads and lasses,',
      'Sing we joyous, all together,', 'Heedless of the wind and weather,'),
  ],
  chords: [
    'C:4 C:4 G7:2 C:2 G7:2 C:2',
    'C:4 C:4 G7:2 C:2 G7:2 C:2',
    'G7:4 C:4 D7:2 Am:2 G:4',
    'C:4 C:4 F:2 C:2 G7:2 C:2',
  ].join(' '),
}

// O Tannenbaum. English sing-along verses after Ernst Anschütz (1824).
const treeCall = 'G3 | C4:0.75 C4:0.25 C4 D4 | E4:0.75 E4:0.25 E4:1.5'
const treeResponse = 'E4:0.5 | D4:0.5 E4:0.5 F4 B3 | D4 C4'
const treeVerse = (response: string, first: string, second: string) => [
  'O Christmas tree, O Christmas tree,', response,
  'O Christmas tree, O Christmas tree,', response,
  first, second,
  'O Christmas tree, O Christmas tree,', response,
]
const oChristmasTree: CarolScore = {
  id: 'oChristmasTree', title: 'O Christmas Tree', emoji: '🎄', key: 'C', meter: 3, pickup: 1, bpm: 96,
  melody: [
    treeCall, treeResponse, treeCall, treeResponse,
    '-:0.5 G4:0.5 | G4:0.5 E4:0.5 A4:1.5 G4:0.5 | G4:0.5 F4:0.5 F4:1.5',
    'F4:0.5 | F4:0.5 D4:0.5 G4:1.5 F4:0.5 | F4:0.5 E4:0.5 E4',
    treeCall, treeResponse,
  ],
  verses: [
    treeVerse('How green are all your branches!', 'You shine in summer’s golden glow,', 'And stay as green in winter snow.'),
    treeVerse('You fill my heart with gladness!', 'When Christmas comes again each year,', 'Your shining lights bring joy and cheer.'),
    treeVerse('Your branches teach a lesson!', 'In days of sun and days of rain,', 'Our hope and love will still remain.'),
  ],
  chords: '- C:3 C:3 Dm:2 G7 G7 C:2 C:3 C:3 Dm:2 G7 G7 C:2 C F:2 Dm:3 G7:3 C:3 C:3 C:3 Dm:2 G7 G7 C',
}

// The Twelve Days of Christmas, traditional with the 1909 Frederic Austin
// “gold rings” figure. The counting bars contract to three beats. From day
// five on, even the tunes for gifts two, three and four are different.
// https://www.christmasmusicsongs.com/twelve-days-of-christmas-sheet-music.html
const twelveDays = (): CarolScore => {
  const ordinals = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth',
    'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth']
  const highGifts = [
    'Six geese a-laying,', 'Seven swans a-swimming,', 'Eight maids a-milking,',
    'Nine ladies dancing,', 'Ten lords a-leaping,', 'Eleven pipers piping,', 'Twelve drummers drumming,',
  ]
  const melody: string[] = []
  const lyrics: string[] = []
  const chords: string[] = []
  const meterChanges: [number, 3 | 4][] = []
  let beat = 0
  let meter = 4
  const changeMeter = (next: 3 | 4) => {
    if (next === meter) return
    meter = next
    meterChanges.push([beat, next])
  }
  const line = (words: string, notes: string, harmony: string, beats: number) => {
    melody.push(notes)
    lyrics.push(words)
    chords.push(harmony)
    beat += beats
  }
  for (const [index, ordinal] of ordinals.entries()) {
    const day = index + 1
    const count = day === 11 ? 'C4:0.25 F4:0.5 F4:0.25' : day === 2 || day === 7 ? 'C4:0.5 F4:0.5' : 'C4'
    line(`On the ${ordinal} day of Christmas,`, `C4:0.5 C4:0.5 | ${count} F4:0.5 F4:0.5 F4 E4:0.5`, '- F:3.5', 4.5)
    if (day === 1) {
      line('My true love sent to me', 'F4:0.5 | G4:0.5 A4:0.5 Bb4:0.5 G4:0.5 A4:1.5', 'F:0.5 C7:2 F:1.5', 4)
      line('A partridge in a pear tree.', 'Bb4:0.5 | C5 D5:0.5 Bb4:0.5 A4:0.5 F4:0.5 G4 | F4:3', 'C7:0.5 F:2 F C7 F:3', 7.5)
      continue
    }
    line('My true love sent to me', 'F4:0.5 | G4:0.5 A4:0.5 Bb4:0.5 G4:0.5 A4:2', 'F:0.5 C7:2 F:2', 4.5)
    for (let gift = day; gift >= 6; gift--) {
      changeMeter(3)
      const number = gift === 11 ? 'C5:0.25 C5:0.5 C5:0.25' : gift === 7 ? 'C5:0.5 C5:0.5' : 'C5'
      line(highGifts[gift - 6]!, `${number} G4:0.5 A4:0.5 Bb4:0.5 G4:0.5`, 'C7:3', 3)
    }
    if (day >= 5) {
      changeMeter(4)
      line('Five gold rings!', 'C5:2 D5:0.5 B4:1.5 | C5:4', 'F:2 G7:2 C:4', 8)
      changeMeter(3)
      line('Four calling birds,', 'C5:0.5 Bb4:0.5 A4:0.5 G4:0.5 F4', 'F:3', 3)
      line('Three French hens,', 'Bb4 D4 F4', 'Bb:3', 3)
      changeMeter(4)
      line('Two turtle doves,', 'G4:0.5 F4:0.5 E4:0.5 D4:0.5 C4', 'C7:3', 3)
    } else {
      if (day >= 3) {
        changeMeter(3)
        if (day === 4) line('Four calling birds,', 'C5 G4:0.5 A4:0.5 Bb4', 'C7:3', 3)
        line('Three French hens,', 'C5 G4 Bb4', 'C7:3', 3)
      }
      changeMeter(4)
      line('Two turtle doves,', 'C5 G4:0.5 A4:0.5 Bb4', 'C7:3', 3)
    }
    const final = day === ordinals.length
    line('And a partridge in a pear tree.',
      `A4:0.5 Bb4:0.5 | C5 D5:0.5 Bb4:0.5 A4:0.5 F4:0.5 G4 | F4:${final ? 4 : 3}`,
      `C7 F Bb F C7 F:${final ? 4 : 3}`, final ? 9 : 8)
  }
  return {
    id: 'twelveDays', title: 'The Twelve Days of Christmas', emoji: '🍐', key: 'F',
    meter: 4, pickup: 1, bpm: 142, meterChanges, melody, verses: [lyrics], chords: chords.join(' '),
  }
}

const hoHoHo = [
  'Ho, ho, ho! Who wouldn’t go?', 'Ho, ho, ho! Who wouldn’t go?',
  'Up on the housetop, click, click, click!', 'Down through the chimney with good Saint Nick!',
]
const rooftop = 'G4 G4:0.5 A4:0.5 G4 E4:0.5 D4:0.5 | C4 E4 G4:2'
// Benjamin Hanby, 1864. A beat of silence after the third “click”.
// https://abcnotation.com/tunePage?a=trillian.mit.edu%2F~jc%2Fmusic%2Fabc%2Fmirror%2Ftroseandassociates.com%2Fabc%2FUp_On_The_Housetop%2F0000
const upOnTheHousetop: CarolScore = {
  id: 'upOnTheHousetop', title: 'Up on the Housetop', emoji: '🦌', key: 'C', meter: 4, bpm: 155,
  melody: [
    rooftop,
    'A4 A4 G4 E4 | D4 G4 G4:2',
    rooftop,
    'A4 A4:0.5 A4:0.5 G4:0.5 G4:0.5 E4 | D4 G4 C4:2',
    'F4 F4 A4:2 | G4 G4:0.5 G4:0.5 E4:2',
    'D4 F4 F4:2 | E4 G4:0.5 G4:0.5 C4',
    'E4 | G4 G4:0.5 A4:0.5 G4 E4 | F4 G4 A4 -',
    'G4 G4:0.5 A4:0.5 G4:0.5 G4:0.5 E4 | D4 G4 C4 -',
  ],
  verses: [
    [
      'Up on the housetop, reindeer pause,', 'Out jumps good old Santa Claus.',
      'Down through the chimney with lots of toys,', 'All for the little ones’ Christmas joys!',
      ...hoHoHo,
    ],
    [
      'First comes the stocking of little Nell,', 'Oh, dear Santa, fill it well!',
      'Give her a dolly that laughs and cries,', 'One that will open and shut her eyes!',
      ...hoHoHo,
    ],
    [
      'Next comes the stocking of little Will,', 'Oh, just see what a glorious fill!',
      'Here is a hammer and lots of tacks,', 'Also a ball and a train with tracks!',
      ...hoHoHo,
    ],
  ],
  chords: 'C:8 F:2 C:2 G7:4 C:8 F:2 C:2 G7:2 C:2 F:4 C:4 G7:4 C:4 C:4 F C F:2 C:4 G7:2 C:2',
}

// Traditional American school song, in circulation by the 1880s.
// https://abcnotation.com/tunePage?a=trillian.mit.edu%2F~jc%2Fmusic%2Fabc%2Fmirror%2Ftroseandassociates.com%2Fabc%2FJolly_Old_Saint_Nicholas%2F0000
const nicholasCall = ['E4 E4 E4 E4 | D4 D4 D4:2', 'C4 C4 C4 C4 | E4:4', 'A3 A3 A3 A3 | G3 G3 C4:2']
const jollyOldSaintNicholas: CarolScore = {
  id: 'jollyOldSaintNicholas', title: 'Jolly Old Saint Nicholas', emoji: '🎅', key: 'C', meter: 4, bpm: 138,
  melody: [
    ...nicholasCall, 'B3 C4 D4 E4 | D4:4',
    ...nicholasCall, 'D4 C4 D4 E4 | C4:4',
  ],
  verses: [
    [
      'Jolly old Saint Nicholas,', 'Lean your ear this way.',
      'Don’t you tell a single soul', 'What I’m going to say.',
      'Christmas Eve is coming soon,', 'Now, you dear old man,',
      'Whisper what you’ll bring to me,', 'Tell me if you can.',
    ],
    [
      'When the clock is striking twelve,', 'When I’m fast asleep,',
      'Down the chimney broad and black,', 'With your pack you’ll creep.',
      'All the stockings you will find', 'Hanging in a row.',
      'Mine will be the shortest one,', 'You’ll be sure to know.',
    ],
    [
      'Johnny wants a pair of skates,', 'Susy wants a sled,',
      'Nellie wants a picture book,', 'Yellow, blue and red.',
      'Now I think I’ll leave to you', 'What to give the rest.',
      'Choose for me, dear Santa Claus,', 'You will know the best.',
    ],
  ],
  chords: 'C:4 G:4 Am:4 C7:4 F:4 C:4 G:2 D7:2 G7:4 C:4 G:4 Am:4 C7:4 F:4 C:4 G7:4 C:4',
}

// A Yorkshire wassail. The dancing six-eight gives way to a broad
// common-time tune at the close of the verse, before the refrain.
// https://abcnotation.com/tunePage?a=dmc.lizmilner.com%2Fviewabc.vbhtml%3Ffile%3DHere+We+Come+A-Wassailing%2F0002
const wassailVerse = (first: string, second: string, third: string, fourth: string) => [
  first, second, third, fourth,
  'Love and joy come to you,', 'And to you your wassail too!',
  'And God bless you and send you', 'A happy New Year,',
  'And God send you a happy New Year!',
]
const wassailing: CarolScore = {
  id: 'wassailing', title: 'Here We Come A-Wassailing', emoji: '🍎', key: 'D', meter: 6, bpm: 139,
  meterChanges: [[21, 4]],
  melody: [
    'D4 E4:0.5 F#4 E4:0.5 | D4 E4:0.5 F#4',
    'E4:0.5 | D4 A4:0.5 A4 A4:0.5 | A4:3',
    'B4 B4:0.5 A4 F#4:0.5 | A4:1.5 G4 F#4:0.5',
    'E4 D4:0.5 E4 F#4:0.5 | G4:2',
    'F#4 G4 | A4:2 D5 B4 | A4:2',
    'F#4 G4 | A4 A4 D5 B4 | A4:2',
    'F#4 G4 | A4:2 B4 F#4 | G4 E4 D4',
    'C#4 | D4:1.5 E4:0.5 F#4 D4 | G4:2',
    'F#4 G4 | A4:2 B4 F#4 | G4 E4 D4 C#4 | D4:3 -',
  ],
  chords: [
    'D:3 D:3 D:3 A7:3 G:1.5 D:1.5 D:3 Em:3',
    'G:2 D:2 D:2 G:2 D:4 D:2 G:2 D:4 D:2 Bm:2 Em:2 A7:2 D:4 G:2 D:2 D:2 Bm:2 Em:2 A7:2 D:4',
  ].join(' '),
  verses: [
    wassailVerse('Here we come a-wassailing', 'Among the leaves so green,',
      'Here we come a-wandering', 'So fair to be seen.'),
    wassailVerse('We are not daily beggars', 'That beg from door to door,',
      'But we are neighbours’ children', 'Whom you have seen before.'),
    wassailVerse('We have a little purse', 'Of stretching leather skin,',
      'We want a little sixpence', 'To line it well within.'),
    wassailVerse('Bring us out a table', 'And spread it with a cloth,',
      'Bring us out a mouldy cheese', 'And some of your Christmas loaf.'),
    wassailVerse('God bless the master of this house,', 'Likewise the mistress too,',
      'And all the little children', 'That round the table go.'),
  ],
}

// William Sandys, Christmas Carols Ancient and Modern (1833).
// https://abcnotation.com/tunePage?a=www.vwml.org%2Fcomponents%2Fcom_rbdmdtallis%2Fmedia%2Fabctranscriptions%2Fabc%2FJHB-18-9-0%2F0000
const shipsCall = 'D4:0.5 | G4 G4:0.5 A4 B4:0.5 | D5 B4:0.5 A4'
const iSawThreeShips: CarolScore = {
  id: 'iSawThreeShips', title: 'I Saw Three Ships', emoji: '⛵', key: 'G', meter: 6, pickup: 0.5, bpm: 129,
  melody: [
    shipsCall, 'C5:0.5 | B4 G4:0.5 G4 B4:0.5 | A4 F#4:0.5 D4',
    shipsCall, 'C5:0.5 | B4 G4:0.5 G4:0.5 A4:0.5 B4:0.5 | A4:1.5 G4',
  ],
  chords: '-:0.5 G:4.5 D7:1.5 G:3 D:3 G:4.5 D7:1.5 G:3 D7:1.5 G',
  verses: [
    'I saw three ships come sailing in',
    'And what was in those ships all three',
    'Our Saviour Christ and His lady',
    'Pray, whither sailed those ships all three',
    'O, they sailed into Bethlehem',
    'And all the bells on earth shall ring',
    'And all the angels in heaven shall sing',
    'And all the souls on earth shall sing',
    'Then let us all rejoice amain',
  ].map((line, index) => [line, 'On Christmas Day, on Christmas Day,', line,
    index === 1 || index === 3 ? 'On Christmas Day in the morning?' : 'On Christmas Day in the morning!']),
}

// John Mason Neale's five-verse story, set to Tempus adest floridum
// from Piae Cantiones (1582). The final line has one extra bar.
// https://abcnotation.com/tunePage?a=colinhume.com%2FABC.txt%2F0541
const king = 'F4 F4 F4 G4 | F4 F4 C4:2'
const page = 'D4 C4 D4 E4 | F4:2 F4:2'
const goodKingWenceslas: CarolScore = {
  id: 'goodKingWenceslas', title: 'Good King Wenceslas', emoji: '👑', key: 'F', meter: 4, bpm: 148,
  melody: [
    king, page, king, page,
    'C5 Bb4 A4 G4 | A4 G4 F4:2', page,
    'C4 C4 D4 E4 | F4 F4 G4:2',
    'C5 Bb4 A4 G4 | F4:2 Bb4:2 | F4:4',
  ],
  chords: 'F:4 F:2 C:2 Bb:2 C7:2 F:4 Dm:4 F:2 C:2 Bb:2 C7:2 F:4 F:2 C:2 Dm:2 Bb:2 Bb:2 C7:2 F:4 C:4 Dm:2 C7:2 F:2 C:2 Bb:4 F:4',
  verses: [
    [
      'Good King Wenceslas looked out', 'On the feast of Stephen,',
      'When the snow lay round about,', 'Deep and crisp and even.',
      'Brightly shone the moon that night,', 'Though the frost was cruel,',
      'When a poor man came in sight,', 'Gathering winter fuel.',
    ],
    [
      '“Hither, page, and stand by me,', 'If thou know’st it, telling,',
      'Yonder peasant, who is he?', 'Where and what his dwelling?”',
      '“Sire, he lives a good league hence,', 'Underneath the mountain,',
      'Right against the forest fence,', 'By Saint Agnes’ fountain.”',
    ],
    [
      '“Bring me flesh and bring me wine,', 'Bring me pine logs hither.',
      'Thou and I will see him dine,', 'When we bear them thither.”',
      'Page and monarch, forth they went,', 'Forth they went together,',
      'Through the rude wind’s wild lament', 'And the bitter weather.',
    ],
    [
      '“Sire, the night is darker now,', 'And the wind blows stronger.',
      'Fails my heart, I know not how,', 'I can go no longer.”',
      '“Mark my footsteps, good my page,', 'Tread thou in them boldly.',
      'Thou shalt find the winter’s rage', 'Freeze thy blood less coldly.”',
    ],
    [
      'In his master’s steps he trod,', 'Where the snow lay dinted.',
      'Heat was in the very sod', 'Which the saint had printed.',
      'Therefore, Christian men, be sure,', 'Wealth or rank possessing,',
      'Ye who now will bless the poor', 'Shall yourselves find blessing.',
    ],
  ],
}

// The sixteenth-century Branle de l’Official by Thoinot Arbeau, with
// G. R. Woodward’s text. Each cascade belongs to one sustained “Gloria”.
const bells = [
  'G4 G4 A4:0.5 G4:0.5 F#4:0.5 E4:0.5 | D4:3',
  'D4 | E4 G4 G4 F#4 | G4:2 G4:2',
]
const gloria = [
  [
    'D5:1.5 C5:0.5 B4:0.5 C5:0.5 D5:0.5 B4:0.5',
    'C5:1.5 B4:0.5 A4:0.5 B4:0.5 C5:0.5 A4:0.5',
    'B4:1.5 A4:0.5 G4:0.5 A4:0.5 B4:0.5 G4:0.5',
    'A4:1.5 G4:0.5 F#4:0.5 G4:0.5 A4:0.5 F#4:0.5',
    'G4:1.5 F#4:0.5 E4:0.5 F#4:0.5 G4:0.5 E4:0.5',
    'F#4:1.5 E4:0.5 D4',
  ].join(' | '),
  'D4 | E4 G4 G4 F#4 | G4:2 G4:2',
]
const gloriaHarmony = 'G:4 Am:4 G:4 D:4 C:4 D:4 C:2 D7:2 G:4'
const singGloria = ['Gloria,', 'Hosanna in excelsis!', 'Gloria,', 'Hosanna in excelsis!']
const dingDongMerrily: CarolScore = {
  id: 'dingDongMerrily', title: 'Ding Dong! Merrily on High', emoji: '🔔', key: 'G', meter: 4, bpm: 158,
  melody: [...bells, ...bells, ...gloria, ...gloria],
  chords: `G:2 D7:2 G:4 C:2 D7:2 G:4 G:2 D7:2 G:4 C:2 D7:2 G:4 ${gloriaHarmony} ${gloriaHarmony}`,
  verses: [
    ['Ding dong! Merrily on high,', 'In heaven the bells are ringing!',
      'Ding dong! Verily the sky', 'Is riv’n with angel singing!', ...singGloria],
    ['E’en so here below, below,', 'Let steeple bells be swungen,',
      'And “Io, io, io!”', 'By priest and people sungen!', ...singGloria],
    ['Pray you, dutifully prime', 'Your matin chime, ye ringers!',
      'May you beautifully rhyme', 'Your evetime song, ye singers!', ...singGloria],
  ],
}

// Traditional English tune collected by Cecil Sharp at Chipping Campden.
const hollyVerse = (...lines: string[]) => [
  ...lines, 'The rising of the sun', 'And the running of the deer,',
  'The playing of the merry organ,', 'Sweet singing in the choir.',
]
const firstHollyVerse = hollyVerse('The holly and the ivy,', 'When they are both full grown,',
  'Of all the trees that are in the wood,', 'The holly bears the crown.')
const hollyHarmony = 'G:2 C G:3 G:2 C D:3 G:3 Em D:2 G:2 D7 G:3'
const hollyAndIvy: CarolScore = {
  id: 'hollyAndIvy', title: 'The Holly and the Ivy', emoji: '🌿', key: 'G', meter: 3, pickup: 1, bpm: 114,
  melody: [
    'G4 | G4:0.5 G4:0.5 G4 E5 | D5 B4:1.5',
    'G4:0.5 | G4:0.5 G4:0.5 G4 E5 | D5:2',
    'D5:0.5 C5:0.5 | B4:0.5 A4:0.5 G4 B4:0.5 B4:0.5 | E4:0.5 E4:0.5 D4',
    'G4:0.5 A4:0.5 | B4:0.5 C5:0.5 B4 A4 | G4:2 -:0.5',
    'G4:0.5 | G4:0.5 G4:0.5 G4 E5 | D5 B4',
    'G4:0.5 G4:0.5 | G4:0.5 G4:0.5 G4 E5 | D5:2',
    'D5:0.5 C5:0.5 | B4:0.5 A4:0.5 G4 B4 | E4:0.5 E4:0.5 D4',
    'G4:0.5 A4:0.5 | B4:0.5 C5:0.5 B4 A4 | G4:2',
  ],
  chords: `- ${hollyHarmony} G:2 C G:3 G:2 C D:3 G:3 Em D:2 G:2 D7 G:2`,
  verses: [
    firstHollyVerse,
    hollyVerse('The holly bears a blossom,', 'As white as lily flower,',
      'And Mary bore sweet Jesus Christ', 'To be our sweet Saviour.'),
    hollyVerse('The holly bears a berry,', 'As red as any blood,',
      'And Mary bore sweet Jesus Christ', 'To do poor sinners good.'),
    hollyVerse('The holly bears a prickle,', 'As sharp as any thorn,',
      'And Mary bore sweet Jesus Christ', 'On Christmas Day in the morn.'),
    hollyVerse('The holly bears a bark,', 'As bitter as any gall,',
      'And Mary bore sweet Jesus Christ', 'For to redeem us all.'),
    firstHollyVerse,
  ],
}

export const favourites: CarolScore[] = [
  jingleBells, weWishYou, deckTheHalls, oChristmasTree, twelveDays(), upOnTheHousetop,
  jollyOldSaintNicholas, wassailing, iSawThreeShips, goodKingWenceslas, dingDongMerrily, hollyAndIvy,
]
