import type { SongScore } from '../score'

// Traditional lullabies. See SOURCES.md for editions and adaptations.
export const cradle: SongScore[] = [
  {
    // PG 61009, hushaby
    id: 'nurseryHushaby', title: 'Rock-a-bye Baby', emoji: '🌳',
    key: 'G', bpm: 72, meter: 6,
    melody: [
      'G4:0.75 A4:0.25 G4:0.5 B4 B4:0.5 A4:0.75 G4:0.25 A4:0.5 G4:1.5',
      'B4:0.75 C5:0.25 B4:0.5 D5',
      'D5:0.5 C5:0.75 B4:0.25 C5:0.5 B4:1.5',
      'G4:0.75 A4:0.25 G4:0.5 B4',
      'B4:0.5 A4:0.75 B4:0.25 A4:0.5 C5:1.5',
      'D5 G4:0.5 C5 B4:0.5 A4:0.75 G4:0.25 F#4:0.5 G4:1.5',
    ],
    chords: 'G:3 D7:1.5 G:4.5 D7:1.5 G:3 Em:1.5 Am:1.5 D7:1.5 G7:1.5 C:1.5 D7:1.5 G:1.5',
    verses: [
      [
        'Hush-a-by Baby on the tree-top,',
        'When the wind blows',
        'The cradle will rock;',
        'When the wind stops,',
        'The cradle stays still,',
        'Sleep, little baby, so cozy and still.',
      ],
    ],
  },
  {
    // PG 55107, 07_dance_a_baby_diddy
    id: 'nurseryDanceABabyDiddy', title: 'Dance a Baby Diddy', emoji: '👶',
    key: 'F', bpm: 120, meter: 6,
    melody: [
      'F4 C5:0.5 C5 A#4:0.5 A4:0.5 C5 C5 -:0.5',
      'F4 C5:0.5 C5:0.5 C5:0.5 A#4:0.5 A4:0.5 C5 C5 -:0.5',
      'A4:0.5 G4:0.5 A4:0.5 F4:1.5',
      'C5:0.5 A#4:0.5 C5:0.5 A4',
      'C5:0.5 D5 C5:0.5 C5 A#4:0.5 A4:0.5 F4 F4',
    ],
    chords: 'F:1.5 C7:1.5 F:4.5 C7:1.5 F:9 A#:1.5 C7:1.5 F:2.5',
    verses: [
      ['Dance a Baby Diddy,', 'What can mammy do wid ’e?', 'Sit in her lap,', 'Give it some pap,', 'And dance a Baby Diddy!'],
    ],
  },
  {
    // PG 55107, 19_dance_to_your_daddy
    id: 'nurseryDanceToYourDaddy', title: 'Dance to Your Daddy', emoji: '🐟',
    key: 'Bb', bpm: 110, meter: 3,
    melody: [
      'A#4 A#4:0.5 G4:0.5 F4:0.5 D4:0.5',
      'C4:0.5 C5:0.5 C5:0.5 A#4:0.5 A4:0.5 F4:0.5',
      'A#4 A#4:0.5 G4:0.5 F4:0.5 D4:0.5',
      'A#3:0.5 A#4:0.5 A#4:0.5 A4:0.5 A#4',
      'A#4:0.5 A4:0.5 G4:0.5 F4:0.5 G4:0.5 A#4:0.5',
      'F4:0.5 C5:0.5 C5:0.5 A#4:0.5 A4:0.5 F4:0.5',
      'A#4:0.5 A4:0.5 G4:0.5 F4:0.5 G4:0.5 A#4:0.5',
      'F4:0.5 A#4:0.5 A#4:0.5 A4:0.5 A#4',
      'D5 D5:0.5 C5:0.5 D5:0.5 F5:0.5',
      'C5 C5:0.5 A#4:0.5 A4:0.5 C5:0.5',
      'D5 D5:0.5 C5:0.5 D5:0.5 F5:0.5',
      'G4:0.5 A#4:0.5 A#4:0.5 A4:0.5 A#4',
    ],
    chords: 'A# D# A# Cm C7 F A# D# A#:2 F7 A#:2 Gm D# F7 C7 F A# Gm D# A# F7 A#:4 F:3 A#:4 F7 A#',
    verses: [
      [
        'Dance to your daddy',
        'My little laddie!',
        'Dance to your daddy',
        'My little lamb!',
        'You shall have a fishy',
        'On a little dishy,',
        'You shall have a fishy',
        'When the boat comes in!',
        'Dance to your daddy',
        'My little babby!',
        'Dance to your daddy',
        'My little lamb!',
      ],
    ],
  },
  {
    // PG 55107, 23_curly_locks
    id: 'nurseryCurlyLocks', title: 'Curly Locks', emoji: '🍓',
    key: 'G', bpm: 120, meter: 6,
    melody: [
      'G4:0.5 G4:0.5 B4:0.5 G4:0.5 G4:0.5 B4:0.5 C5:0.5 C5:0.5 A4:0.5 F#4',
      'D4:0.5 G4:0.5 A4:0.5 B4:0.5 E4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G4',
      'G4:0.5 A4:0.5 A4:0.5 A4:0.5 B4:0.5 B4:0.5 B4:0.5 C5:0.5 C5:0.5 C5:0.5 B4',
      'B4:0.5 A4 A4:0.5 B4:0.5 B4:0.5 B4:0.5 D5:0.5 C5:0.5 B4:0.5 A4:1.5',
      'G4:0.5 G4:0.5 B4:0.5 G4:0.5 G4:0.5 B4:0.5 C5:0.5 C5:0.5 A4:0.5 F#4',
      'D4:0.5 G4:0.5 A4:0.5 B4:0.5 E4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:0.5 F#4:0.5 G4 -:0.5',
    ],
    chords: 'G:3 Am:1.5 D7:1.5 Em:1.5 Am:1.5 D7:1.5 G:1.5 D:1.5 G:1.5 D7:1.5 G:1.5 D:1.5 G:1.5 Em:1.5 D:1.5 G:3 Am:1.5 D7:1.5 Em:1.5 Am:1.5 D7:1.5 G:1.5',
    verses: [
      [
        'Curly Locks, Curly Locks, wilt thou be mine?',
        'Thou shalt not wash dishes, nor feed the swine;',
        'But sit on a cushion and sew up a seam,',
        'And eat fine strawberries, sugar and cream.',
        'Curly Locks, Curly Locks, wilt thou be mine?',
        'Thou shalt not wash dishes, nor feed the swine.',
      ],
    ],
  },
  {
    // PG 55107, 49_lavenders_blue
    id: 'nurseryLavendersBlue', title: 'Lavender’s Blue', emoji: '🪻',
    key: 'G', bpm: 85, meter: 3,
    melody: [
      'G4 D5 D5 D5 C5:0.5 B4:0.5 A4:0.5 G4:0.5',
      'G4 E5 E5 E5:3',
      'G4 D5 D5 D5 C5:0.5 B4:0.5 A4:0.5 G4:0.5',
      'C5 B4 A4 G4:3',
    ],
    chords: 'G Bm D7 G:3 C:6 G Bm D7 G:3 D7 G D7 G:3',
    verses: [
      ['Lavender’s blue, diddle, diddle!', 'Lavender’s green;', 'When I am King diddle, diddle!', 'You shall be Queen.'],
      ['Call up your men, diddle, diddle!', 'Set them to work.', 'Some to the plough, diddle, diddle!', 'Some to the cart'],
      ['Some to make hay, diddle, diddle!', 'Some to cut corn;', 'While you and I, diddle, diddle!', 'Keep ourselves warm'],
    ],
  },
  {
    // PG 55107, 63_sleep_baby_sleep
    id: 'nurserySleepBabySleep', title: 'Sleep, Baby, Sleep', emoji: '💤',
    key: 'G', bpm: 80, meter: 4,
    melody: [
      'B4:2 A4 A4 G4:3',
      'D4 B4 B4 A4 A4 G4:3',
      'D4 A4 A4 F#4 D4 D5 D5 B4',
      'G4 A4 A4 F#4 D4 D5 D5 B4 -',
      'B4:2 A4 A4 G4:3 -',
    ],
    chords: 'G:2 D7:2 G:3 D G:2 D7:2 G:3 D D7:2 D:2 G:4 D7:2 D:2 G:3 - G:2 D7:2 G:3 -',
    verses: [
      [
        'Sleep, baby, sleep!',
        'Our cottage vale is deep;',
        'The little lamb is on the green,',
        'With snowy fleece so soft and clean',
        'Sleep, baby, sleep!',
      ],
      [
        'Sleep, baby, sleep!',
        'Thy rest shall angels keep,',
        'While on the grass the lamb shall feed,',
        'And never suffer want or need.',
        'Sleep, baby, sleep!',
      ],
    ],
  },
  {
    // PG 42612, p. 7
    id: 'nurseryLullaby', title: 'Lullaby', emoji: '🌠',
    key: 'G', bpm: 76, meter: 2,
    melody: [
      'B4:0.5 B4:0.5 D5 B4:0.5 B4:0.5 D5',
      'A4:0.5 A4:0.5 C5:0.5 C5:0.5 B4:1.5 -:0.5',
      'B4:0.5 B4:0.5 D5:0.5 D5:0.5 B4:0.5 B4:0.5 D5 A4 C5 B4:1.5 -:0.5',
      'B4:0.5 B4:0.5 D5:0.5 D5:0.5 B4:0.5 B4:0.5 D5 A4 D5 G4:2',
    ],
    chords: 'G Bm G Bm F#dim Am G:3 Bm G Bm F#dim Am G:3 Bm G Bm F#dim D G:2',
    verses: [
      ['Lullaby, lullaby,', 'Do not wake and weep;', 'Softly in the cradle lie,', 'Sleep O, sleep.'],
      ['Lullaby, lullaby,', 'Hear thy mother’s voice;', 'Softly on her bosom lie,', 'Then she’ll rejoice.'],
    ],
  },
  {
    // PG 42612, p. 10
    id: 'nurserySlumberSweet', title: 'Slumber Sweet', emoji: '💤',
    key: 'A', bpm: 74, meter: 6,
    melody: [
      'A4 A4:0.5 A4:0.5 G#4:0.5 A4:0.5',
      'B4 B4:0.5 B4 C#5:0.5',
      'D5 B4:0.5 C#5 A4:0.5 C#5:1.5 B4 E4:0.5',
      'A4 A4:0.5 A4:0.75 G#4:0.25 A4:0.5',
      'B4 B4:0.5 B4 F#5:0.5 E5:0.75 C#5:0.25 A4:0.5 B4 C#5:0.5',
      'A4:1.5 A5:1.5 E5 C#5:0.5 B4:0.75 A4:0.25 B4:0.5 A4:2.5',
    ],
    chords: 'A:3 E:3 G#dim:1.5 A:3 E:1.5 A:3 E:1.5 E7:1.5 A:1.5 E7:1.5 A:4.5 E:1.5 A:2.5',
    verses: [
      ['Slumber sweet', 'Thine eyelids greet', 'My infant daughter dear:', 'No footstep rude', 'Shall here intrude,', 'Nor stranger shall come near.'],
      ['Slumber sweet', 'Thine eyelids greet', 'Within thy mother’s arms;', 'She little tells', 'How feeling steals', 'O’er all thy rising charms.'],
      [
        'Slumber sweet',
        'Thine eyelids greet',
        'And gentle dreams be thine;',
        'To thee be given',
        'The bliss of heav’n,',
        'Where cherub angels shine.',
      ],
    ],
  },
  {
    // PG 42612, p. 11
    id: 'nurserySoftlyInTheCradleLie', title: 'Softly in the Cradle Lie', emoji: '🛏️',
    key: 'E', bpm: 74, meter: 6,
    melody: [
      'B4 G#4:0.5 E4 B4:0.5 E5:0.5 D#5:0.5 C#5:0.5 B4',
      'G#4:0.5 A4 B4:0.5 C#5 B4:0.5 B4:0.75 A4:0.25 G#4:0.5 F#4 F#4:0.5',
      'B4 G#4:0.5 E4 F#4:0.5 G#4 A#4:0.5 B4 -:0.5',
      'C#5 D#5:0.5 E5:0.5 C#5:0.5 A4:0.5 G#4:1.5 F#4:1.5 E4:1.5 E4:1.5',
    ],
    chords: 'G#m:1.5 E:1.5 C#m:1.5 G#m:1.5 A:3 G#m:1.5 F#m:1.5 G#m:1.5 E:1.5 G#m:1.5 B:1.5 C#m:1.5 A:1.5 G#m:1.5 F#m:1.5 E:3',
    verses: [
      ['Softly in the cradle lie,', 'Thy father’s hope, thy mother’s joy;', 'Sweetly rest in balmy sleep,', 'Do not wake to sigh and weep.'],
      ['Softly in the cradle lie;', 'A mother’s heart thy wants supply;', 'She can rest if thou repose,', 'Sweetly then thine eyelids close.'],
      ['Softly in the cradle lie,', 'Frail bud of immortality;', 'Soon thy blossom may unfold', 'Fragrant mid the harps of gold.'],
    ],
  },
  {
    // PG 22035, babybunting
    id: 'nurseryByeBabyBunting', title: 'Bye, Baby Bunting', emoji: '👶',
    key: 'A', bpm: 165, meter: 4,
    melody: [
      'C#5 C#5 A4 E4 F#4:2 E4 -',
      'D5 D5 B4 F#4 G#4:2 F#4 F#4',
      'E5 E5 C#5 A4 F#5 F#5 E5 C#5',
      'D5 C#5 B4 F#4 B4 A4 A4:2',
    ],
    chords: 'C#m:2 A E F#m:2 E - D:2 Bm F#m G#dim:2 F#m:2 E:2 C#m A F#m:2 E C#m D C#m Bm F#m Bm A:3',
    verses: [
      ['Bye, oh baby bunting,', 'Daddy’s gone a-hunting,', 'To find a blanket soft and blue', 'To wrap our little baby in.'],
    ],
  },
  {
    // PG 22035, williewinkie
    id: 'nurseryWeeWillieWinkie', title: 'Wee Willie Winkie', emoji: '🕰️',
    key: 'G', bpm: 156, meter: 4,
    melody: [
      'G4 G4:0.5 B4:0.5 D5 D5 E5 E5:0.5 F#5:0.5 D5:2',
      'C5 C5:0.5 C5:0.5 B4 D5 A4:0.5 G#4:0.5 A4:0.5 B4:0.5 A4:2',
      'G4:0.5 G4:0.5 G4:0.5 B4:0.5 D5 D5 E5:0.5 D#5:0.5 E5:0.5 F#5:0.5 G5 G5',
      'G5:0.5 D5:0.5 D5:0.5 E5:0.5 D5:0.5 C5:0.5 B4',
      'A4:0.5 G4:0.5 G4:0.5 F#4:0.5 G4:2',
    ],
    chords: 'G:2 D:2 Em:2 D:2 C:2 Bm D:2 Am:3 G:2 D:2 Em:2 G:3 D D7 Bm G:4',
    verses: [
      [
        'Wee Willie Winkie runs thru the town,',
        'Upstairs and downstairs in his nightgown;',
        'Rapping at the window, Crying thru the lock:—',
        'Are all the children in their beds?',
        'Now ’tis eight o’clock.',
      ],
    ],
  },
]
