import type { SongScore } from '../score'

// Original Music Box melodies for traditional spoken rhymes. The counting
// rests give the child room to answer or point. See SOURCES.md for texts.
export const chants: SongScore[] = [
  {
    id: 'chantBuckle', title: 'One, Two, Buckle My Shoe', emoji: '👟', key: 'C', meter: 2, bpm: 112,
    melody: [
      'C4 E4 | G4:0.5 G4:0.5 E4 | C4 -',
      'D4 F4 | A4 G4 | F4 -',
      'E4 G4 | C5 A4 | G4 -',
      'A4:0.5 B4:0.5 C5 | B4 A4 | G4 -',
      'G4 E4 | D4 G4 | C4:2',
    ],
    chords: 'C:6 Dm:4 F:2 C:6 F:2 G7:4 C:2 G7:2 C:2',
    verses: [
      ['One, two, buckle my shoe.', 'Three, four, shut the door.', 'Five, six, pick up sticks.',
        'Seven, eight, lay them straight.', 'Nine, ten, a big fat hen!'],
    ],
  },
  {
    id: 'chantPiggy', title: 'This Little Piggy', emoji: '🐷', key: 'G', meter: 4, bpm: 106,
    melody: [
      'B4:0.5 B4:0.5 A4:0.5 G4:0.5 B4 D5 | C5:0.5 B4:0.5 A4:2 -',
      'A4:0.5 A4:0.5 G4:0.5 F#4:0.5 A4 C5 | B4:3 -',
      'D5:0.5 D5:0.5 C5:0.5 B4:0.5 A4 B4 | G4 E4:2 -',
      'E4:0.5 G4:0.5 A4:0.5 B4:0.5 A4 G4 | F#4:3 -',
      'G4:0.5 A4:0.5 B4:0.5 C5:0.5 B4 D5 | E5:2 D5 C5',
      'B4 A4 G4 F#4 | G4:4',
    ],
    chords: 'G:4 D7:8 G:8 Em:4 Am:4 D7:4 G:4 C:4 D7:4 G:4',
    verses: [[
      'This little piggy went to market,', 'This little piggy stayed home,',
      'This little piggy had roast beef,', 'This little piggy had none,',
      'And this little piggy went wee, wee, wee!', 'All the way back home.',
    ]],
  },
  {
    id: 'chantMarket', title: 'To Market, to Market', emoji: '🧺', key: 'D', meter: 6, bpm: 126,
    melody: [
      'A4:0.5 D5 C#5:0.5 B4 | A4:0.5 F#4:0.5 D4:0.5 E4:0.5 F#4',
      'G4:0.5 B4 E4:0.5 A4 | F#4:0.5 E4:0.5 C#4:0.5 D4:1.5',
    ],
    chords: 'D:6 G:1.5 A:1.5 A7:1.5 D:1.5',
    verses: [
      ['To market, to market, to buy a fat pig,', 'Home again, home again, jiggety-jig!'],
      ['To market, to market, to buy a fat hog,', 'Home again, home again, jiggety-jog!'],
      ['To market, to market, to buy a plum bun,', 'Home again, home again, market is done!'],
    ],
  },
  {
    id: 'chantTub', title: 'Rub-a-Dub-Dub', emoji: '🛁', key: 'F', meter: 2, bpm: 104,
    melody: [
      'C5:0.5 A4:0.5 F4 | C5 -',
      'C5 A4 | G4:0.5 A4:0.5 F4',
      'G4:0.5 A4:0.5 Bb4 | C5:0.5 Bb4:0.5 A4 | G4:2',
      'F4:0.5 G4:0.5 A4 | F4:0.5 G4:0.5 A4',
      'G4:0.5 A4:0.5 Bb4:0.5 A4:0.5 | G4 E4',
      'C4:0.5 F4:0.5 A4 | C5:0.5 Bb4:0.5 G4 | F4:2',
    ],
    chords: 'F:8 Bb:4 C:2 F:4 Bb:2 C7:2 F:2 C7:2 F:2',
    verses: [[
      'Rub-a-dub-dub,', 'Three friends in a tub,', 'And who do you think they be?',
      'The butcher, the baker,', 'The candlestick maker,', 'All sailing out to sea!',
    ]],
  },
  {
    id: 'chantHubbard', title: 'Old Mother Hubbard', emoji: '🐩', key: 'F', meter: 3, bpm: 120,
    melody: [
      'F4 A4:0.5 G4:0.5 A4 | C5:2 -',
      'F4 A4:0.5 G4:0.5 A4 | D5:2 -',
      'Bb4:0.5 A4:0.5 G4 F4 | E4:0.5 G4:0.5 C5:2',
      'D5 C5 Bb4 | A4:2 G4',
      'F4 E4 D4 | G4:2 -',
      'A4:0.5 Bb4:0.5 C5 G4 | A4:0.5 G4:0.5 F4:2',
    ],
    chords: 'F:6 Dm:6 Gm:3 C:3 Bb:3 F:3 Dm:3 C:3 C7:3 F:3',
    verses: [
      ['Old Mother Hubbard', 'Went to the cupboard', 'To get her little dog a bone.',
        'But when she got there,', 'The cupboard was bare,', 'And so the little dog had none.'],
      ['She went down the street', 'To find him a treat,', 'A biscuit baked in the shape of a bone.',
        'When she got back,', 'She heard a click-clack.', 'Her dog was dancing all alone!'],
    ],
  },
  {
    id: 'chantSprat', title: 'Jack Sprat', emoji: '🍽️', key: 'D', meter: 4, bpm: 96,
    melody: [
      'D4:1.5 F#4:0.5 A4:0.5 B4:0.5 A4 | D5:2 -:2',
      'C#5:1.5 B4:0.5 A4 G4 | F#4:2 -:2',
      'B4:0.5 A4:0.5 G4 D4:0.5 E4:0.5 F#4 | G4 A4 B4:2',
      'A4:1.5 F#4:0.5 E4 C#4 | D4:4',
    ],
    chords: 'D:8 A7:4 D:4 G:4 Em:4 A7:4 D:4',
    verses: [['Jack Sprat could eat no fat,', 'His wife could eat no lean.',
      'And so between the two of them,', 'They licked the platter clean.']],
  },
  {
    id: 'chantTarts', title: 'The Queen of Hearts', emoji: '♥️', key: 'G', meter: 4, bpm: 110,
    melody: [
      'D4 G4 B4 A4 | G4:0.5 A4:0.5 B4 D5:2',
      'C5 A4:0.5 B4:0.5 C5 D5 | B4:2 -:2',
      'E4 G4 B4 D5 | C5:0.5 B4:0.5 A4 C5:2',
      'B4 G4:0.5 E4:0.5 F#4 A4 | G4:4',
    ],
    chords: 'G:8 D7:4 G:4 Em:4 Am:4 G:2 D7:2 G:4',
    verses: [
      ['The Queen of Hearts, she made some tarts,', 'All on a summer’s day.',
        'The Knave of Hearts, he stole those tarts,', 'And took them clean away.'],
      ['The King of Hearts called for the tarts,', 'And set the plates for tea.',
        'The Knave of Hearts brought back the tarts,', 'And shared with you and me.'],
    ],
  },
  {
    id: 'chantShoe', title: 'The Old Woman Who Lived in a Shoe', emoji: '🥾', key: 'C', meter: 6, bpm: 108,
    melody: [
      'G4:0.5 E4:0.5 G4:0.5 C5:0.5 B4:0.5 A4:0.5 | G4:0.5 E4:0.5 C4:0.5 D4:0.5 E4',
      'A4:0.5 F4:0.5 A4:0.5 C5:0.5 A4:0.5 F4:0.5 | G4:0.5 A4:0.5 G4:0.5 D4:0.5 G4',
      'C5:0.5 B4:0.5 A4:0.5 G4:0.5 E4:0.5 G4:0.5 | A4:0.5 G4:0.5 F4:0.5 E4:0.5 D4',
      'G4:0.5 E4:0.5 G4:0.5 A4:0.5 F4:0.5 D4:0.5 | E4:0.5 D4:0.5 B3:0.5 C4:1.5',
    ],
    chords: 'C:6 F:3 G:3 Am:1.5 Em:1.5 F:1.5 Dm:1.5 C:1.5 G7:3 C:1.5',
    verses: [[
      'There was an old woman who lived in a shoe.', 'She had so many children she knew what to do.',
      'She gave them some broth and a big slice of bread,', 'Then kissed them all gently and tucked them in bed.',
    ]],
  },
  {
    id: 'chantGotham', title: 'Three Wise Men of Gotham', emoji: '⛵', key: 'Am', meter: 3, bpm: 116,
    melody: [
      'A4 C5 B4 | A4:0.5 G4:0.5 E4:2',
      'F4 A4 G4 | E4:0.5 D4:0.5 C4:2',
      'D4 F4 A4 | B4:0.5 A4:0.5 G#4:2',
      'E4:0.5 G#4:0.5 B4 G#4 | A4:3',
    ],
    chords: 'Am:6 F:3 C:3 Dm:3 E7:6 Am:3',
    verses: [['Three wise men of Gotham', 'Went to sea in a bowl.', 'If the bowl had been stronger,', 'My song had been longer!']],
  },
  {
    id: 'chantRain', title: 'Rain, Rain, Go Away', emoji: '🌦️', key: 'D', meter: 2, bpm: 98,
    melody: [
      'A4 F#4 | D4:0.5 F#4:0.5 A4',
      'B4:0.5 A4:0.5 F#4 | E4:0.5 F#4:0.5 G4',
      'B4:0.5 B4:0.5 A4:0.5 G4:0.5 | F#4:0.5 A4:0.5 D5',
      'A4 F#4 | E4:0.5 C#4:0.5 D4',
    ],
    chords: 'D:4 Bm:2 Em:2 G:2 D:2 D:2 A7 D',
    verses: [
      ['Rain, rain, go away,', 'Come again another day.', 'Little Johnny wants to play.', 'Rain, rain, go away!'],
      ['Rain, rain, tap the pane,', 'Splash along the little lane.', 'Now the sun is out again.', 'Look, a rainbow train!'],
    ],
  },
  {
    id: 'chantMoon', title: 'The Man in the Moon', emoji: '🌜', key: 'Bb', meter: 3, bpm: 96,
    melody: [
      'F4:0.5 Bb4:0.5 A4 Bb4 | D5:2 -',
      'D5:0.5 C5:0.5 A4 G4 | F4:2 -',
      'G4 Bb4 C5 | A4:0.5 G4:0.5 F4:2',
      'D4:0.5 F4:0.5 G4 Bb4 | C5:2 -',
      'Eb5:0.5 D5:0.5 C5 Bb4 | G4:2 -',
      'F4 G4 A4 | Bb4:3',
    ],
    chords: 'Bb:6 F:6 Eb:3 F:3 Gm:3 F:3 Eb:6 F7:3 Bb:3',
    verses: [['The man in the moon', 'Came down too soon', 'To ask his way to Norwich.',
      'He went by the south', 'And burnt his mouth', 'While eating cold plum porridge.']],
  },
  {
    id: 'chantBird', title: 'Once I Saw a Little Bird', emoji: '🪺', key: 'G', meter: 2, bpm: 118,
    melody: [
      'G4:0.5 B4:0.5 D5:0.5 E5:0.5 | D5:0.5 B4:0.5 A4',
      'D5:0.5 -:0.5 D5:0.5 -:0.5 | D5 -',
      'C5:0.5 B4:0.5 A4:0.5 G4:0.5 | A4:0.5 B4:0.5 C5',
      'B4:0.5 -:0.5 A4:0.5 -:0.5 | G4 -',
    ],
    chords: 'G:4 D:4 C:2 Am:2 D7:2 G:2',
    verses: [
      ['Once I saw a little bird', 'Go hop, hop, hop.', 'So I cried, “Little bird,', 'Will you stop, stop, stop?”'],
      ['I was going to the window', 'To say, “How do you do?”', 'But he shook his little tail', 'And away he flew!'],
    ],
  },
  {
    id: 'chantScholar', title: 'A Diller, a Dollar', emoji: '🔔', key: 'F', meter: 6, bpm: 114,
    melody: [
      'C4:0.5 F4:0.5 A4:0.5 C4:0.5 F4:0.5 A4:0.5 | Bb4:0.5 A4:0.5 G4:0.5 C5:0.5 A4',
      'F4:0.5 A4:0.5 C5:0.5 Bb4 A4:0.5 | G4:1.5 -:1.5',
      'G4:0.5 Bb4:0.5 D5:0.5 C5 A4:0.5 | Bb4:0.5 A4:0.5 F4:0.5 E4:1.5',
      'C4:0.5 F4:0.5 A4:0.5 G4 E4:0.5 | F4:3',
    ],
    chords: 'F:3 C7:1.5 F:4.5 C:3 Gm:1.5 F:1.5 Bb:1.5 C:1.5 F:1.5 C7:1.5 F:3',
    verses: [['A diller, a dollar, a ten o’clock scholar,', 'What makes you come so soon?',
      'You used to come at ten o’clock,', 'But now you come at noon!']],
  },
]
