import type { CarolScore } from './score'

// Traditional melodies with the native-language words, in singable keys.
// The score references below give the particular tune when several exist.
// Harmony, verse lengths, repeats and tempi are for the Music Box ensemble.

const kling = 'C5 A4:0.5 Bb4:0.5 | C5:0.25 D5:0.25 C5:0.25 D5:0.25 C5 | Bb4 G4:0.5 C5:0.5 | A4:2'
const klingText = 'Kling, Glöckchen, klingelingeling, kling, Glöckchen, kling!'
const rose = [
  'C5:2 | C5 C5 D5 C5 | C5:2 A4:2',
  'Bb4:2 A4 G4:2 F4:2 E4 | F4:2',
]
const roseChords = 'F:4 Bb F C:2 Dm:2 Bb:2 F C Dm F C:2 F:2'
const still = [
  'C5 F5 | A4 C5 | F4 F4:0.5 A4:0.5',
  'G4 G4:0.5 Bb4:0.5 | E4 E4:0.5 G4:0.5 | F4:2',
]
const stillMiddle = 'G4 G4:0.5 A4:0.5 | Bb4 G4 | A4 A4:0.5 Bb4:0.5 | C5 A4'
const zion = [
  'D5:2 B4:1.5 C5:0.5 | D5:2 G4:2',
  'A4:0.5 B4:0.5 C5:0.5 D5:0.5 C5 B4 | A4:4',
  'D5:0.5 C5:0.5 D5:0.5 E5:0.5 D5 D5 | G5:2 D5:2',
  'C5 B4 A4 A4 | G4:4',
]
const zionChords = 'G:8 Am:2 C:2 D:4 G:8 C:2 D7:2 G:4'

const german: CarolScore[] = [
  {
    // Sicilian tune, also known as O sanctissima. https://de.wikipedia.org/wiki/O_du_fröhliche
    id: 'oDuFrohliche', title: 'O du fröhliche', emoji: '🌟', key: 'C', meter: 4, bpm: 132,
    melody: [
      'G4:2 A4:2 | G4:1.5 F4:0.5 E4 F4',
      'G4:2 A4:2 | G4:1.5 F4:0.5 E4 F4',
      'G4:2 G4:2 | A4:2 B4 C5 | B4:2 A4:2 | G4:4',
      'D4:1.5 E4:0.5 D4 E4 | F4:1.5 G4:0.5 F4:2',
      'E4:1.5 F4:0.5 E4 F4 | G4:1.5 A4:0.5 G4:2',
      'C5 B4 A4 G4 | C5 A4 G4 F4 | E4:2 D4:2 | C4:4',
    ],
    chords: 'C:2 F:2 C:3 G7 | C:2 F:2 C:3 G7 | C:4 F:2 G C G:2 D7:2 G:4 | G7:8 C:8 | C:2 Am G F:2 G7:2 C:2 G7:2 C:4',
    verses: [
      ['O du fröhliche,', 'o du selige,', 'gnadenbringende Weihnachtszeit!',
        'Welt ging verloren,', 'Christ ist geboren.', 'Freue, freue dich, o Christenheit!'],
      ['O du fröhliche,', 'o du selige,', 'gnadenbringende Weihnachtszeit!',
        'Christ ist erschienen,', 'uns zu versühnen.', 'Freue, freue dich, o Christenheit!'],
      ['O du fröhliche,', 'o du selige,', 'gnadenbringende Weihnachtszeit!',
        'Himmlische Heere', 'jauchzen dir Ehre.', 'Freue, freue dich, o Christenheit!'],
    ],
  },
  {
    // J. A. P. Schulz. https://de.wikipedia.org/wiki/Ihr_Kinderlein_kommet
    id: 'ihrKinderleinKommet', title: 'Ihr Kinderlein, kommet', emoji: '👣', key: 'D', meter: 2, pickup: 0.5, bpm: 90,
    melody: [
      'A4:0.5 | A4 F#4:0.5 A4:0.5 | A4 F#4:0.5 A4:0.5 | G4 E4:0.5 G4:0.5 | F#4 -:0.5',
      'A4:0.5 | A4 F#4:0.5 A4:0.5 | A4 F#4:0.5 A4:0.5 | G4 E4:0.5 G4:0.5 | F#4 -:0.5',
      'F#4:0.5 | E4 E4:0.5 E4:0.5 | G4 G4:0.5 G4:0.5 | F#4 F#4:0.5 F#4:0.5 | B4 -:0.5',
      'B4:0.5 | A4 A4:0.5 A4:0.5 | D5 A4:0.5 F#4:0.5 | G4 E4:0.5 C#4:0.5 | D4:1.5',
    ],
    chords: '-:0.5 D:4 A7:2 D:2 D:4 A7:2 D:2 | A:2 A7:2 D:2 G:2 | D:4 A7:2 D:1.5',
    verses: [
      ['Ihr Kinderlein, kommet, o kommet doch all!', 'Zur Krippe her kommet in Bethlehems Stall',
        'und seht, was in dieser hochheiligen Nacht', 'der Vater im Himmel für Freude uns macht.'],
      ['O seht in der Krippe, im nächtlichen Stall,', 'seht hier bei des Lichtleins hellglänzendem Strahl',
        'in reinlichen Windeln das himmlische Kind,', 'viel schöner und holder, als Engelein sind.'],
      ['Da liegt es, das Kindlein, auf Heu und auf Stroh,', 'Maria und Josef betrachten es froh.',
        'Die redlichen Hirten knien betend davor,', 'hoch oben schwebt jubelnd der Engelein Chor.'],
    ],
  },
  {
    // The B natural in the second half leads into C. https://de.wikipedia.org/wiki/Kling,_Glöckchen,_klingelingeling
    id: 'klingGlockchen', title: 'Kling, Glöckchen, klingelingeling', emoji: '🔔', key: 'F', meter: 2, bpm: 80,
    melody: [
      kling,
      'G4:0.5 G4:0.5 A4:0.5 F4:0.5 | A4 G4 | Bb4:0.5 Bb4:0.5 C5:0.5 G4:0.5 | Bb4 A4',
      'G4:0.5 G4:0.5 A4:0.5 B4:0.5 | C5 G4 | A4:0.5 D5:0.5 C5:0.5 B4:0.5 | D5 C5',
      kling,
    ],
    chords: 'F:4 C7:2 F:2 | C F:2 C C7:3 F | G7:2 C:2 Dm G7:2 C | F:4 C7:2 F:2',
    verses: [
      [klingText, 'Lasst mich ein, ihr Kinder, ist so kalt der Winter.',
        'Öffnet mir die Türen, lasst mich nicht erfrieren!', klingText],
      [klingText, 'Mädchen, hört, und Bübchen, macht mir auf das Stübchen!',
        'Bring euch viele Gaben, sollt euch dran erlaben.', klingText],
      [klingText, 'Hell erglühn die Kerzen, öffnet mir die Herzen!',
        'Will drin wohnen fröhlich, frommes Kind, wie selig!', klingText],
    ],
  },
  {
    // Eduard Ebel. https://de.wikipedia.org/wiki/Leise_rieselt_der_Schnee
    id: 'leiseRieselt', title: 'Leise rieselt der Schnee', emoji: '❄️', key: 'G', meter: 6, bpm: 84,
    melody: [
      'B4 B4:0.5 A4:0.5 B4:0.5 A4:0.5 | G4:2.5 -:0.5',
      'G4 E4:0.5 G4:0.5 F#4:0.5 E4:0.5 | D4:2.5 -:0.5',
      'A4:0.5 G#4:0.5 A4:0.5 C5:0.5 B4:0.5 A4:0.5 | G4:2.5 -:0.5',
      'A4:0.75 E4:0.25 E4:0.5 F#4:0.5 E4:0.5 F#4:0.5 | G4:2.5 -:0.5',
    ],
    chords: 'G:1.5 D7:1.5 G:3 C:3 G:3 | Am:1.5 D7:1.5 G:3 Am:1.5 D7:1.5 G:3',
    verses: [
      ['Leise rieselt der Schnee,', 'still und starr ruht der See,', 'weihnachtlich glänzet der Wald.', 'Freue dich, Christkind kommt bald!'],
      ['In den Herzen ist’s warm,', 'still schweigt Kummer und Harm,', 'Sorge des Lebens verhallt.', 'Freue dich, Christkind kommt bald!'],
      ['Bald ist heilige Nacht,', 'Chor der Engel erwacht.', 'Hört nur, wie lieblich es schallt!', 'Freue dich, Christkind kommt bald!'],
    ],
  },
  {
    // Speyer carol book melody, Praetorius setting. https://de.wikipedia.org/wiki/Es_ist_ein_Ros_entsprungen
    id: 'esIstEinRos', title: 'Es ist ein Ros entsprungen', emoji: '🌹', key: 'F', meter: 4, pickup: 2, bpm: 105,
    melody: [
      ...rose, ...rose,
      '- A4 | G4 E4 F4 D4 | C4:2 -',
      'C5 | C5 C5 D5 C5 | C5:2 A4:2',
      rose[1]!,
    ],
    chords: `${roseChords} ${roseChords} | F:2 Gm C F G7 C:3 | F:3 Bb F C:2 Dm:2 Bb:2 F C Dm F C:2 F:2`,
    verses: [
      ['Es ist ein Ros entsprungen', 'aus einer Wurzel zart,', 'wie uns die Alten sungen,', 'von Jesse kam die Art,',
        'und hat ein Blümlein bracht', 'mitten im kalten Winter', 'wohl zu der halben Nacht.'],
      ['Das Röslein, das ich meine,', 'davon Jesaja sagt,', 'hat uns gebracht alleine', 'Marie, die reine Magd.',
        'Aus Gottes ew’gem Rat', 'hat sie ein Kind geboren', 'wohl zu der halben Nacht.'],
    ],
  },
  {
    // Traditional 6/8 with a repeated answering phrase. https://de.wikipedia.org/wiki/Süßer_die_Glocken_nie_klingen
    id: 'susserDieGlocken', title: 'Süßer die Glocken nie klingen', emoji: '🎐', key: 'F', meter: 6, bpm: 90,
    melody: [
      'A4:0.75 A4:0.25 A4:0.5 A4:0.5 G4:0.5 A4:0.5 | C5 Bb4:0.5 G4:1.5',
      'G4:0.75 G4:0.25 G4:0.5 G4:0.5 F4:0.5 G4:0.5 | A4:2.5 -:0.5',
      'C5:0.75 C5:0.25 C5:0.5 C5:0.5 A4:0.5 F4:0.5 | F5 D5:0.5 D5:1.5',
      'C5:0.75 D5:0.25 C5:0.5 C5:0.5 Bb4:0.5 G4:0.5 | F4:2.5 -:0.5',
      'G4:0.75 G4:0.25 Bb4:0.5 A4:0.5 A4:0.5 C5:0.5 | C5:0.75 Bb4:0.25 A4:0.5 G4:1.5',
      'G4:0.75 G4:0.25 Bb4:0.5 A4:0.5 A4:0.5 C5:0.5 | C5:0.75 Bb4:0.25 A4:0.5 G4:1.5',
      'C5:0.75 Bb4:0.25 A4:0.5 A4:0.5 G4:0.5 F4:0.5 | F5:1.5 D5:1.5',
      'C5:0.75 D5:0.25 C5:0.5 C5:0.5 Bb4:0.5 G4:0.5 | F4:2.5 -:0.5',
    ],
    chords: 'F:3 C7:6 F:6 Bb:3 F:1.5 C7:1.5 F:3 | C7:1.5 F:3 C:1.5 C7:1.5 F:3 C:1.5 | F:3 Bb:3 F:1.5 C7:1.5 F:3',
    verses: [
      ['Süßer die Glocken nie klingen', 'als zu der Weihnachtszeit.', '’s ist, als ob Engelein singen', 'wieder von Frieden und Freud,',
        'wie sie gesungen in seliger Nacht,', 'wie sie gesungen in seliger Nacht.', 'Glocken mit heiligem Klang,', 'klinget die Erde entlang!'],
      ['O, wenn die Glocken erklingen,', 'schnell sie das Christkindlein hört.', 'Tut sich vom Himmel dann schwingen,', 'eilet hernieder zur Erd,',
        'segnet den Vater, die Mutter, das Kind,', 'segnet den Vater, die Mutter, das Kind.', 'Glocken mit heiligem Klang,', 'klinget die Erde entlang!'],
    ],
  },
  {
    // https://de.wikipedia.org/wiki/Schneeflöckchen,_Weißröckchen
    id: 'schneeflockchen', title: 'Schneeflöckchen, Weißröckchen', emoji: '☃️', key: 'C', meter: 3, pickup: 1, bpm: 116,
    melody: [
      'E4:0.5 F4:0.5 | G4 G4 A4 | D4 D4',
      'D4:0.5 E4:0.5 | F4 F4 G4 | E4:2',
      'E4:0.5 F4:0.5 | G4 G4 C5 | B4 A4',
      'G4:0.5 F4:0.5 | E4 F4 D4 | C4:2',
    ],
    chords: '- C:3 G7:6 C:6 G7:3 C G7:2 C:2',
    verses: [
      ['Schneeflöckchen, Weißröckchen,', 'wann kommst du geschneit?', 'Du wohnst in den Wolken,', 'dein Weg ist so weit.'],
      ['Komm, setz dich ans Fenster,', 'du lieblicher Stern,', 'malst Blumen und Blätter,', 'wir haben dich gern.'],
      ['Schneeflöckchen, du deckst uns', 'die Blümelein zu,', 'dann schlafen sie sicher', 'in himmlischer Ruh.'],
      ['Schneeflöckchen, Weißröckchen,', 'komm zu uns ins Tal.', 'Dann bau’n wir den Schneemann', 'und werfen den Ball.'],
    ],
  },
  {
    // Austrian lullaby. https://de.wikipedia.org/wiki/Still,_still,_still
    id: 'stillStillStill', title: 'Still, still, still', emoji: '🌙', key: 'F', meter: 2, bpm: 84,
    melody: [...still, `- F4 | ${stillMiddle}`, stillMiddle, ...still],
    chords: 'F:6 C7:4 F:4 | C7:4 F:4 C7:4 F:4 | F:6 C7:4 F:2',
    verses: [
      ['Still, still, still,', 'weil’s Kindlein schlafen will!', 'Die Englein tun schön musizieren,', 'bei dem Kindlein jubilieren.',
        'Still, still, still,', 'weil’s Kindlein schlafen will!'],
      ['Schlaf, schlaf, schlaf,', 'mein liebes Kindlein, schlaf!', 'Maria tut dich niedersingen', 'und ihr treues Herz dir bringen.',
        'Schlaf, schlaf, schlaf,', 'mein liebes Kindlein, schlaf!'],
    ],
  },
  {
    // https://de.wikipedia.org/wiki/Alle_Jahre_wieder
    id: 'alleJahre', title: 'Alle Jahre wieder', emoji: '🗓️', key: 'D', meter: 4, bpm: 109,
    melody: [
      'A4:1.5 B4:0.5 A4 G4 | F#4:2 E4:2',
      'D4 E4:0.5 F#4:0.5 G4 F#4 | E4:3 -',
      'F#4 A4 B4 A4 | D5:2 C#5 B4',
      'A4 G4:0.5 F#4:0.5 G4 A4 | F#4:3 -',
    ],
    chords: 'D:3 G D:2 A7:2 | D:2 G D A:4 | D:2 G D G:2 A:2 | D:2 A7:2 D:4',
    verses: [
      ['Alle Jahre wieder', 'kommt das Christuskind', 'auf die Erde nieder,', 'wo wir Menschen sind.'],
      ['Kehrt mit seinem Segen', 'ein in jedes Haus,', 'geht auf allen Wegen', 'mit uns ein und aus.'],
      ['Steht auch mir zur Seite', 'still und unerkannt,', 'dass es treu mich leite', 'an der lieben Hand.'],
    ],
  },
  {
    // Bohemian carol Nesem vám noviny. https://de.wikipedia.org/wiki/Kommet,_ihr_Hirten
    id: 'kommetIhrHirten', title: 'Kommet, ihr Hirten', emoji: '🐏', key: 'F', meter: 3, bpm: 126,
    melody: [
      'C5 C5:0.5 A4:0.5 D5:0.5 Bb4:0.5 | C5 C5:0.5 A4:0.5 D5:0.5 Bb4:0.5 | C5 A4:0.5 C5:0.5 G4:0.5 A4:0.5 | F4:3',
      'C5 C5:0.5 A4:0.5 D5:0.5 Bb4:0.5 | C5 C5:0.5 A4:0.5 D5:0.5 Bb4:0.5 | C5 A4:0.5 C5:0.5 G4:0.5 A4:0.5 | F4:3',
      'F4 A4:0.5 F4:0.5 A4:0.5 C5:0.5 | F4 A4:0.5 F4:0.5 G4:0.5 C4:0.5',
      'F4 A4:0.5 F4:0.5 A4:0.5 C5:0.5 | F4 A4:0.5 F4:0.5 G4:0.5 C4:0.5',
      'C5 A4:0.5 C5:0.5 G4:0.5 A4:0.5 | F4:2 -',
    ],
    chords: 'F:2 Bb F:2 Bb F:2 C7 F:3 | F:2 Bb F:2 Bb F:2 C7 F:3 | F:3 Dm:2 C7 F:3 Dm:2 C7 | F:2 C7 F:3',
    verses: [
      ['Kommet, ihr Hirten, ihr Männer und Frau’n,', 'kommet, das liebliche Kindlein zu schau’n!',
        'Christus, der Herr, ist heute geboren,', 'den Gott zum Heiland euch hat erkoren.', 'Fürchtet euch nicht!'],
      ['Lasset uns sehen in Bethlehems Stall,', 'was uns verheißen der himmlische Schall!',
        'Was wir dort finden, lasset uns künden,', 'lasset uns preisen in frommen Weisen.', 'Halleluja!'],
      ['Wahrlich, die Engel verkündigen heut', 'Bethlehems Hirtenvolk gar große Freud.',
        'Nun soll es werden Friede auf Erden,', 'den Menschen allen ein Wohlgefallen.', 'Ehre sei Gott!'],
    ],
  },
  {
    // https://de.wikipedia.org/wiki/Lasst_uns_froh_und_munter_sein
    id: 'lasstUnsFroh', title: 'Lasst uns froh und munter sein', emoji: '🎅', key: 'C', meter: 4, bpm: 134,
    melody: [
      'G4 G4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 | E4 E4 E4 -',
      'F4 F4 F4:0.5 G4:0.5 F4:0.5 E4:0.5 | D4 D4 D4 -',
      'C4 D4 E4 F4 | G4:0.5 A4:0.5 G4:0.5 A4:0.5 G4 -',
      'C5 G4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 | E4 D4 G4 -',
      'C5 G4 G4:0.5 A4:0.5 G4:0.5 F4:0.5 | E4 D4 C4 -',
    ],
    chords: 'C:8 F:4 G7:4 C:3 F C:4 | C:5 G:3 C:5 G7 C:2',
    verses: [
      ['Lasst uns froh und munter sein', 'und uns recht von Herzen freu’n!', 'Lustig, lustig, tralalalala!',
        'Bald ist Nikolausabend da,', 'bald ist Nikolausabend da!'],
      ['Dann stell ich den Teller auf,', 'Nik’laus legt gewiss was drauf.', 'Lustig, lustig, tralalalala!',
        'Bald ist Nikolausabend da,', 'bald ist Nikolausabend da!'],
      ['Wenn ich schlaf, dann träume ich,', 'jetzt bringt Nik’laus was für mich.', 'Lustig, lustig, tralalalala!',
        'Bald ist Nikolausabend da,', 'bald ist Nikolausabend da!'],
      ['Wenn ich aufgestanden bin,', 'lauf ich schnell zum Teller hin.', 'Lustig, lustig, tralalalala!',
        'Bald ist Nikolausabend da,', 'bald ist Nikolausabend da!'],
    ],
  },
  {
    // Handel’s chorus from Joshua. https://de.wikipedia.org/wiki/Tochter_Zion,_freue_dich
    id: 'tochterZion', title: 'Tochter Zion, freue dich', emoji: '🎺', key: 'G', meter: 4, bpm: 126,
    melody: [
      ...zion,
      'B4:0.5 A4:0.5 B4:0.5 C5:0.5 B4 B4 | A4:2 G4:2',
      'C5 B4 A4 G4 | F#4:4',
      'G4:0.5 F#4:0.5 G4:0.5 A4:0.5 G4 G4 | E5:2 C#5:2',
      'D5 E5:0.5 D5:0.5 C#5:1.5 D5:0.5 | D5:4',
      ...zion,
    ],
    chords: `${zionChords} | G:4 D:2 G:2 C:2 Am:2 D:4 G:4 A7:4 D:2 A7:2 D:4 | ${zionChords}`,
    verses: [
      ['Tochter Zion,', 'freue dich!', 'Jauchze laut,', 'Jerusalem!',
        'Sieh, dein König', 'kommt zu dir,', 'ja, er kommt,', 'der Friedefürst.',
        'Tochter Zion,', 'freue dich!', 'Jauchze laut,', 'Jerusalem!'],
      ['Hosianna,', 'Davids Sohn,', 'sei gesegnet', 'deinem Volk!',
        'Gründe nun', 'dein ewig Reich,', 'Hosianna', 'in der Höh!',
        'Hosianna,', 'Davids Sohn,', 'sei gesegnet', 'deinem Volk!'],
    ],
  },
]

const enfant = [
  'Il est né le divin enfant,',
  'jouez hautbois, résonnez musettes !',
  'Il est né le divin enfant,',
  'chantons tous son avènement !',
]
const patapan = [
  'Au son de ces instruments,',
  'Turelurelu, patapatapan,',
  'au son de ces instruments,',
]
const french: CarolScore[] = [
  {
    // https://fr.wikipedia.org/wiki/Il_est_né_le_divin_enfant
    id: 'ilEstNe', title: 'Il est né le divin enfant', emoji: '👶', key: 'G', meter: 4, bpm: 122,
    melody: [
      'B4 C5 D5 C5:0.5 B4:0.5 | C5 E5 D5:2',
      'B4 C5 D5 E5:0.5 D5:0.5 | C5 B4 B4 A4',
      'B4 C5 D5 C5:0.5 B4:0.5 | C5 E5 D5:2',
      'B4 C5 D5 E5:0.5 D5:0.5 | C5 B4 A4:2',
      'D4 G4 G4 B4:0.5 G4:0.5 | D4 G4 G4:2',
      'G4 G4:0.5 A4:0.5 B4 C5:0.5 B4:0.5 | A4 G4 A4:0.5 F#4:0.5 D4',
      'D4 G4 G4 B4:0.5 G4:0.5 | D4 G4 G4:2',
      'G4 A4 B4 C5:0.5 B4:0.5 | A4 D5 G4:2',
    ],
    chords: 'G:4 C:2 G:2 G:4 Am G:2 D | G:4 C:2 G:2 G:4 C:2 D7:2 | G:12 Am:2 D7:2 | G:8 G D G C D7:2 G:2',
    verses: [
      ['Depuis plus de quatre mille ans,', 'nous le promettaient les prophètes,',
        'depuis plus de quatre mille ans,', 'nous attendions cet heureux temps.', ...enfant],
      ['Ah ! qu’il est beau, qu’il est charmant !', 'Ah ! que ses grâces sont parfaites !',
        'Ah ! qu’il est beau, qu’il est charmant !', 'Qu’il est doux, ce divin enfant !', ...enfant],
      ['Une étable est son logement,', 'un peu de paille est sa couchette,',
        'une étable est son logement,', 'pour un Dieu quel abaissement !', ...enfant],
    ],
  },
  {
    // https://fr.wikipedia.org/wiki/Entre_le_bœuf_et_l'âne_gris
    id: 'entreLeBoeuf', title: 'Entre le bœuf et l’âne gris', emoji: '🐂', key: 'Em', meter: 4, bpm: 78,
    melody: [
      'E4 E4:0.5 F#4:0.5 G4 E4 | B4 B4 B4:2',
      'E5:2 B4:2 | B4:0.5 A4:0.5 G4:0.5 A4:0.5 B4:2',
      'E4:0.5 F#4:0.5 G4:0.5 A4:0.5 A4:2',
      'B4:0.5 A4:0.5 G4:0.5 F#4:0.5 E4:2',
      'E4:0.5 F#4:0.5 G4:0.5 A4:0.5 B4:0.75 G4:0.25 A4:0.5 B4:0.5 | G4 F#4 E4:2',
    ],
    chords: 'Em:4 Bm:4 Em:4 G Am B:2 | Em:2 Am:2 G:2 Em:2 | Em:2 G:2 Em B7 Em:2',
    verses: [
      ['Entre le bœuf et l’âne gris', 'dort, dort, dort le petit Fils.',
        'Mille anges divins,', 'mille séraphins', 'volent à l’entour de ce grand Dieu d’amour.'],
      ['Entre les deux bras de Marie', 'dort, dort, dort le petit Fils.',
        'Mille anges divins,', 'mille séraphins', 'volent à l’entour de ce grand Dieu d’amour.'],
      ['Entre les roses et les lys', 'dort, dort, dort le petit Fils.',
        'Mille anges divins,', 'mille séraphins', 'volent à l’entour de ce grand Dieu d’amour.'],
    ],
  },
  {
    // Provençal carol. https://en.wikipedia.org/wiki/Bring_a_Torch,_Jeanette,_Isabella
    id: 'unFlambeau', title: 'Un flambeau, Jeannette, Isabelle', emoji: '🕯️', key: 'G', meter: 3, bpm: 158,
    melody: [
      'D5:2 G4 | G4 F#4 G4 | A4 B4 C5 | B4:2 A4',
      'D5:2 G4 | G4 F#4 G4 | A4 B4 A4 | G4:2 -',
      'D5:2 D5 | D5 C5 B4 | B4 A4 G4 | G4:2 F#4',
      'E4 F#4 G4 | D4:2 D4 | C5:2 C5 | B4:2 A4',
      'G4:2 - | A4:2 - | B4 C5 B4 | A4:2 D5 | B4:2 A4',
      'G4:2 - | A4:2 - | B4 C5 B4 | A4:2 D5 | G4:4 -:2',
    ],
    chords: 'G:6 Am:3 G:2 D | G:6 Am:2 D7 G:3 | G:9 C:2 D7 | C:3 G:3 Am:3 G:2 D | G:3 D:3 G:3 D:3 | G:2 D G:3 D:3 G:3 D7:3 G:6',
    verses: [
      ['Un flambeau, Jeannette, Isabelle !', 'Un flambeau, courons au berceau !', 'C’est Jésus, bonnes gens du hameau,',
        'le Christ est né, Marie appelle.', 'Ah ! Ah ! Que la mère est belle !', 'Ah ! Ah ! Que l’enfant est beau !'],
      ['C’est un tort, quand l’enfant sommeille,', 'c’est un tort de crier si fort.', 'Taisez-vous, l’un et l’autre d’abord !',
        'Au moindre bruit Jésus s’éveille.', 'Chut ! Chut ! Il sommeille à merveille.', 'Chut ! Chut ! Voyez comme il dort !'],
    ],
  },
  {
    // Bernard de La Monnoye’s Burgundian Noël. https://en.wikipedia.org/wiki/Patapan
    id: 'patapan', title: 'Patapan', emoji: '🥁', key: 'Gm', meter: 4, pickup: 2, bpm: 138,
    melody: [
      'G4 G4 | D5 D5 C5 D5 | Bb4',
      'A4:0.5 Bb4:0.5 C5 A4 | D5:2 Bb4:2 | A4:2',
      'A4 Bb4 | A4 F#4 G4 A4 | Bb4:2',
      'G4:0.5 A4:0.5 Bb4:0.5 C5:0.5 | D5:2 C5:0.5 D5:0.5 C5:0.5 Bb4:0.5 | A4:2',
      'A4 Bb4 | A4 F#4 G4 A4 | Bb4',
      'A4:0.5 Bb4:0.5 C5 Bb4:0.5 A4:0.5 | D5:2 A4:2 | G4:2',
    ],
    chords: '-:2 Gm:2 D7:2 Gm D7:3 Gm:2 Eb:2 D:4 | D7:2 Cm D7 Gm:6 D7:6 | D7:2 Cm D7 Gm:2 Cm:2 Gm:2 D7:2 Gm:2',
    verses: [
      ['Guillaume, prends ton tambourin,', 'toi, prends ta flûte, Robin !', ...patapan, 'je dirai Noël gaiement.'],
      ['C’était la mode autrefois', 'de louer le Roi des rois', ...patapan, 'il nous en faut faire autant.'],
      ['Dieu et l’homme sont d’accord', 'comme la flûte et le tambour.', ...patapan, 'chantons, dansons, sautons-en !'],
    ],
  },
]

const lulajChorus = [
  'C5 C5 C5 | D5 D5:1.5 C5:0.5 | Bb4 Bb4 D5 | D5 C5 -',
  'A4 A4 A4 | Bb4 Bb4:1.5 A4:0.5 | G4 C5:1.5 Bb4:0.5 | Bb4 A4 -',
]
const lulajWords = ['Lulajże, Jezuniu, lulajże, lulaj!', 'A ty Go, Matulu, w płaczu utulaj.']
const lulajChords = 'F:3 Dm:3 Bb:4 F:2 | F:3 Bb:3 C7:4 F:2'
const rodzi = [
  'Eb4:0.5 Eb5:0.5 Eb5 D5:0.5 C5:0.5 | C5:0.5 C5:0.5 C5 Bb4:0.5 Ab4:0.5',
  'G4:0.5 Bb4:0.5 Eb5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 | G4 F4 -',
]
const rodziAnswer = 'Ab4:1.5 F4:0.5 G4:0.5 Ab4:0.5 | Bb4:0.5 Bb4:0.5 G4 Bb4'
const przybiezeli = 'Eb4:0.5 D4:0.5 Eb4:0.5 F4:0.5 | G4:0.5 F4:0.5 G4:0.5 Ab4:0.5 | Bb4 C5 | Bb4:2'
const przybiezeliChorus = [
  'Eb5 Bb4:0.5 Bb4:0.5 | C5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 | Ab4 Ab4:0.5 Ab4:0.5 | Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5',
  'G4 Ab4 | Bb4:2 | G4 F4 | Eb4:2',
]
const przybiezeliWords = ['Chwała na wysokości, chwała na wysokości,', 'a pokój na ziemi!']
const przybiezeliChords = 'Eb:2 Ab:2 Fm:2 Bb7:2 | Eb Ab Bb:2 Eb Bb7 Eb:2'
const polish: CarolScore[] = [
  {
    // https://pl.wikipedia.org/wiki/Lulajże,_Jezuniu
    id: 'lulajze', title: 'Lulajże, Jezuniu', emoji: '🧸', key: 'F', meter: 3, bpm: 98,
    melody: [
      'A4 A4 A4 | Bb4 Bb4:1.5 A4:0.5 | G4 G4 G4 | Bb4 A4 -',
      'F4 F4 F4 | G4 G4:1.5 F4:0.5 | E4 D4 E4 | G4 F4 -',
      ...lulajChorus, ...lulajChorus,
    ],
    chords: `F:3 Bb:3 C7:4 F:2 | F:3 Gm:3 C7:4 F:2 | ${lulajChords} | ${lulajChords}`,
    verses: [
      ['Lulajże, Jezuniu, moja perełko,', 'lulaj, ulubione me pieścidełko!', ...lulajWords, ...lulajWords],
      ['Zamknijże znużone płaczem powieczki,', 'utulże zemdlone łkaniem usteczki.', ...lulajWords, ...lulajWords],
      ['Lulajże, piękniuchny nasz aniołeczku,', 'lulajże, wdzięczniuchny świata kwiateczku!', ...lulajWords, ...lulajWords],
    ],
  },
  {
    // Polonaise rhythm. https://pl.wikipedia.org/wiki/Bóg_się_rodzi
    id: 'bogSieRodzi', title: 'Bóg się rodzi', emoji: '🌅', key: 'Eb', meter: 3, bpm: 112,
    melody: [
      ...rodzi, ...rodzi, rodziAnswer, rodziAnswer, rodziAnswer,
      'Ab4:1.5 F4:0.5 G4:0.5 Ab4:0.5 | Bb4:0.5 D4:0.5 F4 Eb4',
    ],
    chords: 'Eb:3 Ab:3 Eb:4 Bb:2 | Eb:3 Ab:3 Eb:4 Bb:2 | Bb7:3 Eb:3 Bb7:3 Eb:3 Bb7:3 Eb:3 Bb7:5 Eb',
    verses: [
      ['Bóg się rodzi, moc truchleje,', 'Pan niebiosów obnażony!', 'Ogień krzepnie, blask ciemnieje,', 'ma granice Nieskończony.',
        'Wzgardzony, okryty chwałą,', 'śmiertelny Król nad wiekami!', 'A Słowo Ciałem się stało', 'i mieszkało między nami.'],
      ['Cóż masz, niebo, nad ziemiany?', 'Bóg porzucił szczęście swoje,', 'wszedł między lud ukochany,', 'dzieląc z nim trudy i znoje.',
        'Niemało cierpiał, niemało,', 'żeśmy byli winni sami.', 'A Słowo Ciałem się stało', 'i mieszkało między nami.'],
    ],
  },
  {
    // https://pl.wikipedia.org/wiki/Przybieżeli_do_Betlejem
    id: 'przybiezeli', title: 'Przybieżeli do Betlejem', emoji: '🐑', key: 'Eb', meter: 2, bpm: 112,
    melody: [przybiezeli, przybiezeli, ...przybiezeliChorus, ...przybiezeliChorus],
    chords: `Eb:4 Bb Ab Bb:2 | Eb:4 Bb Ab Bb:2 | ${przybiezeliChords} | ${przybiezeliChords}`,
    verses: [
      ['Przybieżeli do Betlejem pasterze,', 'grając skocznie Dzieciąteczku na lirze.', ...przybiezeliWords, ...przybiezeliWords],
      ['Oddawali swe ukłony w pokorze', 'Tobie z serca ochotnego, o Boże!', ...przybiezeliWords, ...przybiezeliWords],
      ['Anioł Pański sam ogłosił te dziwy,', 'których oni nie słyszeli, jak żywi.', ...przybiezeliWords, ...przybiezeliWords],
    ],
  },
]

// Alfonso Maria de’ Liguori’s 6/8 pastorale. https://it.wikipedia.org/wiki/Tu_scendi_dalle_stelle
const tuScendiCall = 'G4:0.5 | F4 G4:0.5 Ab4 G4:0.5 | F4:1.5 C5:1.5'
const tuScendiAnswer = 'Bb4:0.5 C5:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5'
const tuScendi: CarolScore = {
  id: 'tuScendi', title: 'Tu scendi dalle stelle', emoji: '🏔️', key: 'Eb', meter: 6, pickup: 0.5, bpm: 91,
  melody: [
    'Bb4:0.5 | Bb4 C5:0.5 Bb4 Ab4:0.5 | Ab4:0.5 G4:2',
    'F4:0.5 | G4:0.5 Ab4:0.5 Bb4:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 | F4:2.5',
    tuScendiCall, `${tuScendiAnswer} | G4:2.5`,
    tuScendiCall, `${tuScendiAnswer} | Eb4:1.5`,
    'G4:0.5 Ab4:0.5 Bb4:0.5 | Ab4 Ab4:0.5 F4:0.5 G4:0.5 Ab4:0.5 | G4 G4:0.5',
    'G4:0.5 Ab4:0.5 Bb4:0.5 | Ab4 Ab4:0.5 F4:0.5 G4:0.5 Ab4:0.5 | G4:2.5',
    'F4:0.5 | G4:0.5 Ab4:0.5 Bb4:0.5 Bb4:0.5 Ab4:0.5 G4:0.5 | F4:2.5',
    tuScendiCall, `${tuScendiAnswer} | G4:2.5`,
    tuScendiCall, `${tuScendiAnswer} | Eb4:2.5`,
  ],
  chords: '-:0.5 Eb:6 Eb:3 Bb:3 | Bb7:4.5 Ab:1.5 Bb7:3 Eb:3 | Bb7:4.5 Ab:1.5 Bb7:3 Eb:3 | Bb7:3 Eb:3 Bb7:3 Eb:3 Eb:3 Bb:3 | Bb7:4.5 Ab:1.5 Bb7:3 Eb:3 | Bb7:4.5 Ab:1.5 Bb7:3 Eb:2.5',
  verses: [
    ['Tu scendi dalle stelle,', 'o Re del cielo,', 'e vieni in una grotta', 'al freddo e al gelo,', 'e vieni in una grotta', 'al freddo e al gelo.',
      'O Bambino mio divino,', 'io ti vedo qui a tremar,', 'o Dio beato!',
      'Ah, quanto ti costò', 'l’avermi amato!', 'Ah, quanto ti costò', 'l’avermi amato!'],
    ['A te che sei del mondo', 'il Creatore,', 'mancano panni e fuoco,', 'o mio Signore,', 'mancano panni e fuoco,', 'o mio Signore.',
      'Caro eletto pargoletto,', 'quanto questa povertà', 'più m’innamora!',
      'Giacché ti fece amor', 'povero ancora!', 'Giacché ti fece amor', 'povero ancora!'],
  ],
}

const belen = [
  'A4:0.5 | C5 -:0.5 C5:0.5 | D5:0.5 C5:0.5 Bb4:0.5 D5:0.5 | C5 -:0.5',
  'C5:0.5 | D5:0.5 C5:0.5 D5:0.5 E5:0.5 | F5:0.5 C5:0.5',
  'A4:0.5 D5:0.5 | C5:0.5 Bb4:0.5 A4:0.5 G4:0.5 | F4 -',
]
const belenWords = ['Belén, campanas de Belén,', 'que los ángeles tocan,', '¿qué nuevas me traéis?']
const belenChords = 'F:2 Bb:2 F:2 C7:2 F Dm C7:2 F:2'
const campana = 'F4 F4:0.5 F4:0.5 | F4 E4:0.5 F4:0.5 | G4:1.5 E4:0.5 | C4:2'
const pastor = 'A4:1.5 Bb4:0.5 | A4:0.5 G4:0.5 F4 | C5:1.5 D5:0.5 | C5:0.5 Bb4:0.5 A4'
const pastorReply = 'C5:1.5 C5:0.5 | B4:1.5 G4:0.5 | C5:1.5 Bb4:0.5 | A4:0.5 G4:0.5'

const peces = 'C5 C5:0.5 C5:0.5 | C5 B4:0.5 A4:0.5 | B4:0.5 A4:0.5 B4:0.5 G#4:0.5 | E4 -'
const pecesReply = 'D5 D5:0.5 D5:0.5 | D5 C5:0.5 B4:0.5 | C5:0.5 B4:0.5 C5:0.5 B4:0.5 | A4'
const pecesWords = [
  'Pero mira cómo beben los peces en el río,',
  'pero mira cómo beben por ver a Dios nacido.',
  'Beben y beben y vuelven a beber,',
  'los peces en el río por ver a Dios nacer.',
]
const spanish: CarolScore[] = [
  {
    // Andalusian villancico. https://thefingeringchart.com/es/flauta-dulce/villancicos/campana-sobre-campana/
    id: 'campanaSobreCampana', title: 'Campana sobre campana', emoji: '🔔', key: 'F', meter: 2, bpm: 119,
    melody: [
      campana,
      'G4 G4:0.5 A4:0.5 | Bb4 A4:0.5 G4:0.5 | A4:1.5 G4:0.5 | F4:2',
      campana,
      'G4 G4:0.5 A4:0.5 | Bb4 A4:0.5 G4:0.5 | F4 -:0.5',
      ...belen,
      pastor, `${pastorReply} F4`,
      pastor, `${pastorReply} F4:0.5`,
      ...belen,
    ],
    chords: `F:4 C:4 C7:4 F:4 F:4 C:4 C7:4 F:2 | ${belenChords} | F:10 G7:2 C7:2 F:2 F:10 G7:2 C7:2 F:2 | ${belenChords}`,
    verses: [
      ['Campana sobre campana,', 'y sobre campana una,', 'asómate a la ventana,', 'verás al Niño en la cuna.',
        ...belenWords, 'Recogido tu rebaño,', '¿a dónde vas, pastorcillo?', 'Voy a llevar al portal', 'requesón, manteca y vino.', ...belenWords],
      ['Campana sobre campana,', 'y sobre campana dos,', 'asómate a esa ventana,', 'porque está naciendo Dios.',
        ...belenWords, 'Caminando a medianoche,', '¿dónde caminas, pastor?', 'Le llevo al Niño que nace,', 'como Dios, mi corazón.', ...belenWords],
    ],
  },
  {
    // https://www.flutetunes.com/tunes.php?id=321
    // https://thefingeringchart.com/es/flauta-dulce/villancicos/los-peces-en-el-rio/
    id: 'losPecesEnElRio', title: 'Los peces en el río', emoji: '🐟', key: 'Am', meter: 2, bpm: 100,
    melody: [
      peces, `${pecesReply} -`, peces, `${pecesReply} -:0.5`,
      'A4:0.25 B4:0.25 | C5:0.5 C5:0.5 C5:0.5 C5:0.5 | C5 C5:0.5 C5:0.5 | D5:0.5 C5:0.5 D5:0.5 C5:0.5 | B4:0.5 B4:0.5 -:0.5',
      'B4:0.25 C5:0.25 | D5:0.5 C5:0.5 D5:0.5 C5:0.5 | B4 B4:0.5 A4:0.5 | G#4:0.5 A4:0.5 B4:0.5 C5:0.5 | A4:0.5 A4:0.5 -',
      'C5 C5:0.5 C5:0.5 | C5 C5:0.5 C5:0.5 | D5:0.5 C5:0.5 D5:0.5 C5:0.5 | B4 -:0.5',
      'B4:0.25 C5:0.25 | D5:0.5 C5:0.5 D5:0.5 C5:0.5 | B4 B4:0.5 A4:0.5 | G#4:0.5 A4:0.5 B4:0.5 C5:0.5 | A4:2',
    ],
    chords: 'Am:4 E7:8 Am:4 Am:4 E7:8 Am:4 | Am:4 Dm:2 E7:7 Am:3 Am:4 Dm:2 E7:7 Am:3',
    verses: [
      ['La Virgen se está peinando', 'entre cortina y cortina.', 'Los cabellos son de oro', 'y el peine de plata fina.', ...pecesWords],
      ['La Virgen está lavando', 'y tendiendo en el romero.', 'Los pajarillos cantando', 'y el romero floreciendo.', ...pecesWords],
      ['La Virgen se está lavando', 'con un poco de jabón.', 'Se le han picado las manos,', 'manos de mi corazón.', ...pecesWords],
    ],
  },
]

export const world: CarolScore[] = [...spanish, ...german, ...french, tuScendi, ...polish]
