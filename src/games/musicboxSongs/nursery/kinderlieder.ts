import type { SongScore } from '../score'

// Melody lines from Friederike Merck, Unser Liederbuch, Die beliebtesten
// Kinderlieder, Schott, Mainz (ca. 1900), children's arrangements by Fritz Volbach.
// I  https://archive.org/details/unserliederbuchd01merc
// II https://archive.org/details/unserliederbuchd02merc
// Page numbers refer to the printed pagination. Spelling is modernized.
// Each tune has a new chord chart for Music Box.
export const kinderlieder: SongScore[] = [
  {
    // II p. 18
    id: 'kinderHaenschen', title: 'Hänschen klein', emoji: '🎒', key: 'G', bpm: 94, meter: 2,
    melody: [
      'D5:0.5 B4:0.5 B4 | C5:0.5 A4:0.5 A4',
      'G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5:0.5 D5:0.5 D5',
      'D5:0.5 B4:0.5 B4 | C5:0.5 A4:0.5 A4',
      'G4:0.5 B4:0.5 D5:0.5 D5:0.5 | B4 -',
      'A4:0.5 A4:0.5 A4:0.5 A4:0.5 | A4:0.5 B4:0.5 C5',
      'B4:0.5 B4:0.5 B4:0.5 B4:0.5 | B4:0.5 C5:0.5 D5',
      'D5:0.5 B4:0.5 B4 | C5:0.5 A4:0.5 A4',
      'G4:0.5 B4:0.5 D5:0.5 D5:0.5 | B4 -',
    ],
    chords: 'G:2 D7:2 G:4 | G:2 D7:2 G:4 | D7:4 G:4 | G:2 D7:2 G:4',
    verses: [
      ['Hänschen klein geht allein', 'in die weite Welt hinein.', 'Stock und Hut steht ihm gut,', 'ist ganz wohlgemut.',
        'Aber Mama weinet sehr,', 'hat ja nun kein Hänschen mehr.', '„Wünsch dir Glück“, sagt ihr Blick,', '„kehr nur bald zurück!“'],
      ['Sieben Jahr, trüb und klar,', 'Hänschen in der Fremde war.', 'Da besinnt sich das Kind,', 'eilet heimgeschwind.',
        'Doch nun ist’s kein Hänschen mehr,', 'nein, ein großer Hans ist er.', 'Schwarz gebrannt Stirn und Hand,', 'wird er wohl erkannt?'],
      ['Eins, zwei, drei geh’n vorbei,', 'wissen nicht, wer das wohl sei.', 'Schwester spricht: „Welch Gesicht!“', 'Kennt den Bruder nicht.',
        'Kommt daher die Mutter sein,', 'schaut ihm kaum ins Aug’ hinein,', 'spricht sie schon: „Hans, mein Sohn,', 'grüß dich Gott, mein Sohn!“'],
    ],
  },
  {
    // II p. 31, the three verses about the bee
    id: 'kinderBiene', title: 'Summ, summ, summ', emoji: '🐝', key: 'G', bpm: 92, meter: 2,
    melody: [
      'D5 C5 | B4 -', 'A4:0.5 B4:0.5 C5:0.5 A4:0.5 | G4 -',
      'B4:0.5 C5:0.5 D5:0.5 B4:0.5 | A4:0.5 B4:0.5 C5:0.5 A4:0.5',
      'B4:0.5 C5:0.5 D5:0.5 B4:0.5 | A4:0.5 B4:0.5 C5:0.5 A4:0.5',
      'D5 C5 | B4 -', 'A4:0.5 B4:0.5 C5:0.5 A4:0.5 | G4 -',
    ],
    chords: 'G D7 G:2 | D7:2 G:2 | G:2 D7:2 | G:2 D7:2 | G D7 G:2 | D7:2 G:2',
    verses: [
      ['Summ, summ, summ!', 'Bienchen, summ herum!', 'Ei, wir tun dir nichts zuleide,', 'flieg nur aus in Wald und Heide!',
        'Summ, summ, summ!', 'Bienchen, summ herum!'],
      ['Summ, summ, summ!', 'Bienchen, summ herum!', 'Such in Blumen, such in Blümchen', 'dir ein Tröpfchen, dir ein Krümchen!',
        'Summ, summ, summ!', 'Bienchen, summ herum!'],
      ['Summ, summ, summ!', 'Bienchen, summ herum!', 'Kehre heim mit reicher Habe,', 'bau uns manche volle Wabe!',
        'Summ, summ, summ!', 'Bienchen, summ herum!'],
    ],
  },
  {
    // I p. 12. New gentle verses after the traditional opening.
    id: 'kinderFuchs', title: 'Fuchs, du hast die Gans gestohlen', emoji: '🦊', key: 'D', bpm: 92, meter: 2,
    melody: [
      'D4:0.5 E4:0.5 F#4:0.5 G4:0.5 | A4:0.5 A4:0.5 A4:0.5 A4:0.5',
      'B4:0.5 G4:0.5 D5:0.5 B4:0.5 | A4:1.5 -:0.5',
      'B4:0.5 G4:0.5 D5:0.5 B4:0.5 | A4:1.5 -:0.5',
      'A4:0.5 G4:0.5 G4:0.5 G4:0.5 | G4:0.5 F#4:0.5 F#4:0.5 F#4:0.5',
      'F#4:0.5 E4:0.5 F#4:0.5 E4:0.5 | D4:0.5 F#4:0.5 A4:0.5 -:0.5',
      'A4:0.5 G4:0.5 G4:0.5 G4:0.5 | G4:0.5 F#4:0.5 F#4:0.5 F#4:0.5',
      'F#4:0.5 E4:0.5 F#4:0.5 E4:0.5 | D4:1.5 -:0.5',
    ],
    chords: 'D:4 | G:2 D:2 | G:2 D:2 | G:2 D:2 | A7:2 D:2 | G:2 D:2 | A7:2 D:2',
    verses: [
      ['Fuchs, du hast die Gans gestohlen,', 'gib sie wieder her,', 'gib sie wieder her!',
        'Alle Gänschen auf dem Teiche', 'freuen sich so sehr.', 'Alle Gänschen auf dem Teiche', 'freuen sich so sehr.'],
      ['Kleiner Fuchs, komm an den Weiher,', 'schau, wie schön sie schwimmt,', 'schau, wie schön sie schwimmt!',
        'Wie sie ihre kleinen Kinder', 'mit zum Baden nimmt!', 'Wie sie ihre kleinen Kinder', 'mit zum Baden nimmt!'],
    ],
  },
  {
    // I p. 13, Spiellied
    id: 'kinderHaeschen', title: 'Häschen in der Grube', emoji: '🐇', key: 'F', bpm: 88, meter: 2,
    melody: [
      'F4:0.5 G4:0.5 A4:0.5 Bb4:0.5 | C5 D5:0.5 Bb4:0.5 | A4 G4 | F4 -',
      'C5:0.5 Bb4:0.5 A4:0.5 C5:0.5 | Bb4:0.5 A4:0.5 G4',
      'Bb4:0.5 A4:0.5 G4:0.5 Bb4:0.5 | A4:0.5 G4:0.5 F4',
      'F4 G4 | F4 -',
    ],
    chords: 'F:4 F C7 F:2 | F:2 C7:2 | C7:2 F:2 | F C7 F:2',
    verses: [
      ['Häschen in der Grube sitzt und schläft.', 'Armes Häschen, bist du krank,', 'dass du nicht mehr hüpfen kannst?', 'Häschen, hüpf!'],
      ['Häschen in der Grube nickt und weint.', 'Doktor, komm geschwind herbei', 'und verschreib ihm Arzenei.', 'Häschen, schluck!'],
      ['Häschen in der Grube hüpft und springt.', 'Häschen, bist du schon kuriert?', 'Hui, das rennt und galoppiert!', 'Häschen, hopp!'],
      ['Häschen in dem Walde nickt und niest.', 'Trinkst du lieber frische Luft,', 'süß gemischt mit Waldesduft?', 'Häschen, prost!'],
      ['Häschen hinter Bäumen nickt und lacht.', 'Liebes Häschen, nicht so schnell,', 'nimm auch mich zum frischen Quell.', 'Häschen, hüpf!'],
    ],
  },
  {
    // I p. 4, Frühlings Ankunft
    id: 'kinderVoegel', title: 'Alle Vögel sind schon da', emoji: '🐦', key: 'D', bpm: 132, meter: 4,
    melody: [
      'D4:1.5 F#4:0.5 A4 D5 | B4 D5:0.5 B4:0.5 A4:2',
      'G4:1.5 A4:0.5 F#4 D4 | E4:2 D4 -',
      'A4 A4 G4 G4 | F#4 A4:0.5 F#4:0.5 E4:2',
      'A4 A4 G4 G4 | F#4 A4:0.5 F#4:0.5 E4:2',
      'D4:1.5 F#4:0.5 A4 D5 | B4 D5:0.5 B4:0.5 A4:2',
      'G4:1.5 A4:0.5 F#4 D4 | E4:2 D4 -',
    ],
    chords: 'D:4 G:2 D:2 | G:2 D:2 A7:2 D:2 | D:2 A7:2 D:2 A:2 | D:2 A7:2 D:2 A:2 | D:4 G:2 D:2 | G:2 D:2 A7:2 D:2',
    verses: [
      ['Alle Vögel sind schon da,', 'alle Vögel, alle!', 'Welch ein Singen, Musizier’n,', 'Pfeifen, Zwitschern, Tirilier’n!',
        'Frühling will nun einmarschier’n,', 'kommt mit Sang und Schalle.'],
      ['Wie sie alle lustig sind,', 'flink und froh sich regen!', 'Amsel, Drossel, Fink und Star', 'und die ganze Vogelschar',
        'wünscht dir heut ein frohes Jahr,', 'lauter Heil und Segen.'],
      ['Was sie uns verkünden nun,', 'nehmen wir zu Herzen:', 'Wir auch wollen lustig sein,', 'lustig wie die Vögelein,',
        'hier und dort, Feld aus, Feld ein,', 'singen, springen, scherzen!'],
    ],
  },
  {
    // I p. 7, Wettstreit
    id: 'kinderKuckuckUndEsel', title: 'Der Kuckuck und der Esel', emoji: '🫏', key: 'Eb', bpm: 138, meter: 4, pickup: 1,
    melody: [
      'Bb4 | G4 Bb4 G4 Bb4 | Ab4 Ab4 -',
      'Ab4 | F4 Ab4 F4 Ab4 | G4:2 -',
      'Bb4:0.5 Ab4:0.5 | G4 G4 G4 G4 | Ab4:0.5 Bb4:0.5 Ab4 -',
      'Ab4:0.5 G4:0.5 | F4 F4 F4 F4 | G4:0.5 Ab4:0.5 G4 -',
      'Eb4 | Eb4 F4 G4 Ab4 | Bb4:0.5 C5:0.5 Bb4 -',
      'Ab4 | G4 G4 F4 F4 | Eb4:2 -',
    ],
    chords: '- Eb:4 Bb7:4 | Bb7:4 Eb:4 | Eb:4 Bb7:4 | Bb7:4 Eb:4 | Eb:4 Bb:4 | Eb:2 Bb7:2 Eb:3',
    verses: [
      ['Der Kuckuck und der Esel,', 'die hatten großen Streit,', 'wer wohl am besten sänge,', 'wer wohl am besten sänge,',
        'zur schönen Maienzeit,', 'zur schönen Maienzeit.'],
      ['Der Kuckuck sprach: „Das kann ich!“', 'und hub gleich an zu schrei’n.', '„Ich aber kann es besser,', 'ich aber kann es besser!“',
        'fiel gleich der Esel ein,', 'fiel gleich der Esel ein.'],
      ['Das klang so schön und lieblich,', 'so schön von fern und nah.', 'Sie sangen alle beide,', 'sie sangen alle beide:',
        'Kuckuck, Kuckuck, i-a!', 'Kuckuck, Kuckuck, i-a!'],
    ],
  },
  {
    // I p. 9, Rätsel
    id: 'kinderMaennlein', title: 'Ein Männlein steht im Walde', emoji: '🌳', key: 'F', bpm: 88, meter: 2, pickup: 0.5,
    melody: [
      'C4:0.5 | F4:0.5 G4:0.5 A4:0.5 Bb4:0.5 | C5 D5:0.5 Bb4:0.5 | A4 G4 | F4 -:0.5',
      'C4:0.5 | F4:0.5 G4:0.5 A4:0.5 Bb4:0.5 | C5 D5:0.5 Bb4:0.5 | A4 G4 | F4 -',
      'C5:0.5 Bb4:0.5 A4:0.5 C5:0.5 | Bb4:0.5 A4:0.5 G4',
      'C5:0.5 Bb4:0.5 A4:0.5 C5:0.5 | Bb4:0.5 A4:0.5 G4',
      'F4:0.5 G4:0.5 A4:0.5 Bb4:0.5 | C5 D5:0.5 Bb4:0.5 | A4 G4 | F4 -:0.5',
    ],
    chords: '-:0.5 F:4 F C7 F:2 | F:4 F C7 F:2 | F:2 C7:2 F:2 C7:2 | F:4 F C7 F:1.5',
    verses: [
      ['Ein Männlein steht im Walde ganz still und stumm.', 'Es hat von lauter Purpur ein Mäntlein um.',
        'Sagt, wer mag das Männlein sein,', 'das da steht im Wald allein', 'mit dem purpurroten Mäntelein?'],
      ['Das Männlein steht im Walde auf einem Bein,', 'Es hat auf seinem Haupte schwarz Käpplein klein.',
        'Sagt, wer mag das Männlein sein,', 'das da steht im Wald allein', 'mit dem kleinen schwarzen Käppelein?'],
    ],
  },
  {
    // I p. 11, Die Mühle. The three pairs of claps close every verse.
    id: 'kinderMuehle', title: 'Es klappert die Mühle', emoji: '🌾', key: 'F', bpm: 130, meter: 6, pickup: 0.5,
    melody: [
      'C4:0.5 | C4:0.5 F4:0.5 F4:0.5 F4:0.5 G4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.5 G4 C5:0.5 | A4 -:1.5',
      'C4:0.5 | C4:0.5 F4:0.5 F4:0.5 F4:0.5 G4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.5 G4 C5:0.5 | A4 -:1.5',
      'A4:0.5 | A4:0.5 C5:0.5 C5:0.5 C5:0.5 D5:0.5 C5:0.5 | C5:0.5 Bb4:0.5 Bb4:0.5 Bb4 Bb4:0.5',
      'A4:0.5 A4:0.5 A4:0.5 C5:0.5 Bb4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.5 G4',
      'C5:0.5 | A4:0.5 -:0.5 A4:0.5 G4:0.5 -:0.5 G4:0.5 | F4 -:1.5',
    ],
    chords: '-:0.5 F:3 C7:3 F:3 | F:3 C7:3 F:3 | F:3 C7:3 F:3 C7:3 | F:1.5 C7:1.5 F:2.5',
    verses: [
      ['Es klappert die Mühle am rauschenden Bach, klipp, klapp!', 'Bei Tag und bei Nacht ist der Müller stets wach, klipp, klapp!',
        'Er mahlet uns Korn zu dem kräftigen Brot,', 'und haben wir solches, so hat’s keine Not.', 'Klipp, klapp! Klipp, klapp! Klipp, klapp!'],
      ['Flink laufen die Räder und drehen den Stein, klipp, klapp!', 'Und mahlen den Weizen zu Mehl uns so fein, klipp, klapp!',
        'Der Bäcker dann Zwieback und Kuchen draus bäckt,', 'der immer den Kindern besonders gut schmeckt.', 'Klipp, klapp! Klipp, klapp! Klipp, klapp!'],
      ['Wenn reichliche Körner das Ackerfeld trägt, klipp, klapp!', 'Die Mühle dann flink ihre Räder bewegt, klipp, klapp!',
        'Und schenkt uns der Himmel nur immerdar Brot,', 'so sind wir geborgen und leiden nicht Not.', 'Klipp, klapp! Klipp, klapp! Klipp, klapp!'],
    ],
  },
  {
    // I p. 18, Das Steckenpferd
    id: 'kinderHopp', title: 'Hopp, hopp, hopp!', emoji: '🐎', key: 'G', bpm: 106, meter: 2,
    melody: [
      'G4 B4 | D5 -',
      'D5:0.5 C5:0.5 B4:0.5 A4:0.5 | G4 -',
      'A4:0.5 A4:0.5 F#4:0.5 D4:0.5 | D5:0.5 D5:0.5 B4:0.5 G4:0.5',
      'A4:0.5 A4:0.5 F#4:0.5 D4:0.5 | D5:0.5 D5:0.5 B4:0.5 G4:0.5',
      'G4:0.5 A4:0.5 B4:0.5 C5:0.5 | D5 -',
      'D5:0.5 C5:0.5 B4:0.5 A4:0.5 | G4 -',
    ],
    chords: 'G:4 | D7:2 G:2 | D7:2 G:2 | D7:2 G:2 | G:2 D:2 | D7:2 G:2',
    verses: [
      ['Hopp, hopp, hopp!', 'Pferdchen, lauf Galopp!', 'Über Stock und über Steine,', 'aber brich nicht deine Beine,', 'immer im Galopp,', 'hopp, hopp, hopp, hopp, hopp!'],
      ['Tipp, tipp, tapp!', 'Wirf mich ja nicht ab!', 'Zähme deine wilden Triebe,', 'Pferdchen, tu mir’s zuliebe,', 'wirf mich ja nicht ab,', 'tipp, tipp, tipp, tipp, tapp!'],
      ['Ha, ha, ha!', 'Juch, nun sind wir da!', 'Diener, Diener, liebe Mutter!', 'Findet auch das Pferdchen Futter?', 'Juch, nun sind wir da,', 'ha, ha, ha, ha, ha!'],
      ['Brr, brr, he!', 'Pferdchen, steh jetzt, steh!', 'Sollst du heute weiter springen,', 'muss dir nur erst Futter bringen,', 'steh doch, Pferdchen, steh!', 'Brr, brr, brr, brr, he!'],
    ],
  },
  {
    // I p. 17. The dancing answer changes from 3/4 to 2/4.
    id: 'kinderTanzen', title: 'Hänselein, willst du tanzen?', emoji: '🕺', key: 'F', bpm: 116, meter: 3,
    meterChanges: [[24, 2]],
    melody: [
      'A4:0.5 A4:0.5 F4 A4:0.5 F4:0.5 | D5 C5 -:0.5',
      'C5:0.5 | Bb4:0.5 Bb4:0.5 G4 E4 | F4 -:1.5',
      'F4:0.5 | A4:0.5 A4:0.5 F4 A4 | D5 C5 -:0.5',
      'C5:0.5 | Bb4:0.5 Bb4:0.5 G4 E4 | F4 -:1.5',
      'C4:0.5 | C4:0.5 A4:0.5 A4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.5',
      'C4:0.5 | C4:0.5 A4:0.5 A4:0.5 A4:0.5 | A4:0.5 G4:0.5 G4:0.5',
      'C5:0.5 | A4:0.5 A4:0.5 G4:0.5 G4:0.5 | F4 -',
    ],
    chords: 'F:3 Bb F:2 | C7:3 F:3 | F:3 Bb F:2 | C7:3 F:2.5 | -:0.5 F:2 C7:2 F:2 C7:2 | F C7 F:2',
    verses: [
      ['Hänselein, willst du tanzen?', 'Ich geb dir auch ein Ei.', 'O nein, ich kann nicht tanzen,', 'und gäbst du mir auch drei.',
        'In unserm Hause geht das nicht,', 'die kleinen Kinder tanzen nicht,', 'und tanzen kann ich nicht.'],
      ['Gretelein, willst du tanzen?', 'Zwei Vöglein geb ich dir.', 'O nein, ich kann nicht tanzen,', 'und gäbst du mir auch vier.',
        'In unserm Hause geht das nicht,', 'die kleinen Kinder tanzen nicht,', 'und tanzen kann ich nicht.'],
      ['Hänselein, willst du tanzen?', 'Ich geig ein Stückchen dir.', 'O ja, ich kann schon tanzen,', 'so geig ein Stückchen mir.',
        'In unserm Hause gilt der Brauch,', 'sobald man geiget, tanzt man auch,', 'und tanzen kann ich auch.'],
    ],
  },
  {
    // I p. 27, Frühlingsbotschaft
    id: 'kinderKuckuck', title: 'Kuckuck, Kuckuck, ruft’s aus dem Wald', emoji: '🌲', key: 'G', bpm: 118, meter: 3,
    melody: [
      'D5 B4 - | D5 B4 -', 'A4 G4 A4 | G4:2 -',
      'A4 A4 B4 | C5:2 A4', 'B4 B4 C5 | D5:2 B4',
      'D5:2 B4 | D5:2 B4', 'C5 B4 A4 | G4:2 -',
    ],
    chords: 'G:6 | D7:3 G:3 | D7:6 | G:6 | G:6 | D7:3 G:3',
    verses: [
      ['Kuckuck, Kuckuck,', 'ruft’s aus dem Wald.', 'Lasset uns singen,', 'tanzen und springen!', 'Frühling, Frühling', 'wird es nun bald!'],
      ['Kuckuck, Kuckuck,', 'lässt nicht sein Schrei’n.', 'Komm in die Felder,', 'Wiesen und Wälder,', 'Frühling, Frühling,', 'stelle dich ein!'],
      ['Kuckuck, Kuckuck,', 'trefflicher Held!', 'Was du gesungen,', 'ist dir gelungen:', 'Winter, Winter', 'räumet das Feld.'],
    ],
  },
  {
    // I p. 28, Das Vöglein
    id: 'kinderVogel', title: 'Kommt ein Vogel geflogen', emoji: '🪽', key: 'G', bpm: 112, meter: 3, pickup: 1,
    melody: [
      'B4:0.5 C5:0.5 | D5 B4 B4 | B4 A4',
      'A4:0.5 B4:0.5 | C5 A4 A4:0.5 A4:0.5 | D5:2',
      'B4:0.5 C5:0.5 | D5 B4 B4 | B4 A4',
      'A4:0.5 B4:0.5 | C5 F#4 F#4:0.5 F#4:0.5 | G4:2',
      'B4:0.5 C5:0.5 | D5 B4 B4 | B4 A4',
      'A4:0.5 B4:0.5 | C5 A4 A4:0.5 A4:0.5 | D5:2',
      'B4:0.5 C5:0.5 | D5 B4 B4:0.5 B4:0.5 | B4 A4',
      'A4:0.5 B4:0.5 | C5 F#4 F#4 | G4:2',
    ],
    chords: '- G:4 D7:2 D7:3 G:3 | G:4 D7:2 D7:3 G:3 | G:4 D7:2 D7:3 G:3 | G:4 D7:2 D7:3 G:2',
    verses: [[
      'Kommt ein Vogel geflogen,', 'setzt sich nieder auf mein’n Fuß,', 'hat ein’n Zettel im Schnabel,', 'und vom Dirndl einen Gruß.',
      'Lieber Vogel, flieg weiter,', 'bring ein’n Gruß mit, einen Kuss,', 'denn ich kann dich nicht begleiten,', 'weil ich hier bleiben muss.',
    ]],
  },
  {
    // I p. 32
    id: 'kinderAugustin', title: 'O du lieber Augustin', emoji: '🎻', key: 'F', bpm: 144, meter: 3,
    melody: [
      'C5:1.5 D5:0.5 C5:0.5 Bb4:0.5 | A4 F4 F4', 'G4 C4 C4 | A4 F4 F4',
      'C5:1.5 D5:0.5 C5:0.5 Bb4:0.5 | A4 F4 F4', 'G4 C4 C4 | F4 -:2',
      'G4 C4 C4 | A4 F4 F4', 'G4 C4 C4 | A4 F4 F4',
      'C5:1.5 D5:0.5 C5:0.5 Bb4:0.5 | A4 F4 F4', 'G4 C4 C4 | F4 -:2',
    ],
    chords: 'F:6 C7:3 F:3 | F:6 C7:3 F:3 | C7:3 F:3 C7:3 F:3 | F:6 C7:3 F:3',
    verses: [[
      'O du lieber Augustin,', 'Augustin, Augustin,', 'o du lieber Augustin,', 'alles ist hin!',
      'Geld ist weg, Geld ist weg,', 'alles weg, alles weg!', 'O du lieber Augustin,', 'alles ist hin!',
    ]],
  },
  {
    // I p. 34, Ringeltanz
    id: 'kinderRingel', title: 'Ringel, Ringel, Reihe', emoji: '🧑‍🤝‍🧑', key: 'G', bpm: 94, meter: 2,
    melody: [
      'B4:0.5 B4:0.5 D5:0.5 D5:0.5 | C5 A4:0.5 -:0.5',
      'G4:0.5 A4:0.5 B4:0.5 C5:0.5 | A4 -',
      'C5:0.5 C5:0.5 A4:0.5 A4:0.5 | D5:0.5 D5:0.5 B4:0.5 -:0.5',
      'C5:0.5 A4:0.5 D5:0.5 D5:0.5 | G4:0.5 G4:0.5 G4:0.5 -:0.5',
      'A4:0.5 A4:0.5 - | B4:0.5 B4:0.5 - | C5:0.5 C5:0.5 B4:0.25 A4:0.25 B4:0.25 C5:0.25 | A4 -',
      'A4:0.5 A4:0.5 - | B4:0.5 B4:0.5 - | C5:0.5 C5:0.5 B4:0.25 A4:0.25 B4:0.25 C5:0.25 | A4 -',
      'B4:0.5 B4:0.5 D5:0.5 D5:0.5 | C5 A4:0.5 -:0.5',
      'G4:0.5 A4:0.5 B4:0.5 C5:0.5 | A4 -',
      'C5:0.5 C5:0.5 A4:0.5 A4:0.5 | D5:0.5 D5:0.5 B4:0.5 -:0.5',
      'C5:0.5 A4:0.5 D5:0.5 D5:0.5 | G4:0.5 G4:0.5 G4:0.5 -:0.5',
    ],
    chords: 'G:2 D7:2 G:2 D:2 D7:2 G:2 D G:3 | D:2 G:2 D7:4 D:2 G:2 D7:4 | G:2 D7:2 G:2 D:2 D7:2 G:2 D G:3',
    verses: [[
      'Ringel, Ringel, Reihe,', 'sind der Kinder dreie,', 'sitzen unterm Holderbusch,', 'machen alle husch, husch, husch.',
      'La, la, la, la, la la la la la la la!', 'La, la, la, la, la la la la la la la!',
      'Ringel, Ringel, Reihe,', 'sind der Kinder dreie,', 'sitzen unterm Holderbusch,', 'machen alle husch, husch, husch.',
    ]],
  },
  {
    // I p. 41
    id: 'kinderWennIch', title: 'Wenn ich ein Vöglein wär’', emoji: '🪶', key: 'G', bpm: 114, meter: 3,
    melody: [
      'G4 G4 G4 | B4:1.5 A4:0.5 G4', 'B4 B4 B4 | D5:1.5 C5:0.5 B4',
      'D5 C5 B4 | A4:2 -',
      'A4:2 G4:0.5 F#4:0.5 | G4 A4 B4', 'C5:2 B4:0.5 A4:0.5 | B4 C5 D5',
      'D5:0.5 C5:0.5 B4 A4 | G4:2 -',
    ],
    chords: 'G:6 | G:6 | D7:6 | D7:3 G:3 | Am:3 G:3 | D7:3 G:3',
    verses: [
      ['Wenn ich ein Vöglein wär’,', 'flög ich wohl übers Meer,', 'weit, weit hinaus!', 'Weil’s aber nicht kann sein,', 'weil’s aber nicht kann sein,', 'bleib ich zu Haus.'],
      ['Ist ja auch hier so schön,', 'wo Wald und Tal und Höhn', 'lieblich erblüh’n,', 'wo ich stets wandern kann,', 'wo ich stets wandern kann,', 'lustig im Grün!'],
      ['Drum, liebes Vöglein klein,', 'flieg in die Welt hinein,', 'ich, ich bleib hier.', 'Doch wenn der Frühling kommt,', 'doch wenn der Frühling kommt,', 'kehr her zu mir!'],
    ],
  },
  {
    // I p. 47, Winters Abschied
    id: 'kinderWinter', title: 'Winter, ade!', emoji: '☃️', key: 'G', bpm: 108, meter: 3,
    melody: [
      'B4 B4 A4 | G4:2 -', 'B4 B4 A4 | G4:2 -',
      'B4 C5 D5 | D5 C5:0.5 B4:0.5 C5', 'A4 B4 C5 | C5 B4:0.5 A4:0.5 B4',
      'B4 B4 C5 | D5:2 -', 'B4 B4 A4 | G4:2 -',
    ],
    chords: 'G:2 D7 G:3 | G:2 D7 G:3 | G:3 D7:3 | D7:3 G:3 | G:3 D:3 | G:2 D7 G:3',
    verses: [
      ['Winter, ade!', 'Scheiden tut weh!', 'Aber dein Scheiden macht,', 'dass mir das Herze lacht.', 'Winter, ade!', 'Scheiden tut weh!'],
      ['Winter, ade!', 'Scheiden tut weh!', 'Gerne vergess ich dein,', 'kannst immer ferne sein.', 'Winter, ade!', 'Scheiden tut weh!'],
      ['Winter, ade!', 'Scheiden tut weh!', 'Gehst du nicht bald nach Haus,', 'lacht dich der Kuckuck aus.', 'Winter, ade!', 'Scheiden tut weh!'],
    ],
  },
  {
    // The five-bar tune occurs in the Kralsches Geigenspielbuch (1784).
    // See also Eskuche & Lewalter, Hessische Kinderliedchen (1891), no. 167.
    // https://de.wikipedia.org/wiki/Alle_meine_Entchen#Melodie
    // Two new pond verses follow the familiar first stanza.
    id: 'kinderEntchen', title: 'Alle meine Entchen', emoji: '🦆', key: 'C', bpm: 112, meter: 4,
    melody: [
      'C4:0.5 D4:0.5 E4:0.5 F4:0.5 G4 G4',
      'A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:2',
      'A4:0.5 A4:0.5 A4:0.5 A4:0.5 G4:2',
      'F4:0.5 F4:0.5 F4:0.5 F4:0.5 E4 E4',
      'D4:0.5 D4:0.5 D4:0.5 D4:0.5 C4:2',
    ],
    chords: 'C:4 | F:2 C:2 | F:2 C:2 | F:2 C:2 | G7:2 C:2',
    verses: [
      ['Alle meine Entchen', 'schwimmen auf dem See,', 'schwimmen auf dem See,', 'Köpfchen in das Wasser,', 'Schwänzchen in die Höh’.'],
      ['Alle kleinen Frösche', 'hüpfen in den Teich,', 'hüpfen in den Teich,', 'erst die zwei am Ufer,', 'dann der Rest zugleich!'],
      ['Alle müden Entchen', 'schlafen warm und still,', 'schlafen warm und still,', 'Köpfchen unterm Flügel,', 'wie’s ein Entchen will.'],
    ],
  },
  {
    // II p. 4
    id: 'kinderABC', title: 'A B C, die Katze lief im Schnee', emoji: '🐈', key: 'D', bpm: 84, meter: 2,
    melody: [
      'F#4 G4 | A4 -:0.5',
      'D5:0.5 | A4:0.75 G4:0.25 F#4:0.5 E4:0.5 | D4 -:0.5',
      'A4:0.5 | G4:0.5 F#4:0.5 E4:0.5 D4:0.5 | C#4:0.5 D4:0.5 E4:0.5',
      'A4:0.5 | G4:0.5 F#4:0.5 E4:0.5 D4:0.5 | C#4:0.5 D4:0.5 E4:0.5',
      'D4:0.5 | G4:0.75 G4:0.25 F#4:0.5 D4:0.5 | B4:0.75 B4:0.25 A4:0.5 D5:0.5 | A4:0.75 G4:0.25 F#4:0.5 E4:0.5 | D4 -',
    ],
    chords: 'D:4 | D A7 D:2 | A7:4 | A7:4 | G D G:2 D A7 D:2',
    verses: [
      ['A, B, C!', 'Die Katze lief im Schnee,', 'und wie sie wieder herauskam,', 'da hatt’ sie weiße Höschen an.', 'O jemine, o jemine, o jemine, o je!'],
      ['A, B, C!', 'Die Katze lief zur Höh’,', 'sie leckt ihr kaltes Pfötlein rein', 'und putzt sich auch die Höselein', 'und ging nicht mehr und ging nicht mehr und ging nicht mehr in’n Schnee.'],
    ],
  },
  {
    // II p. 11, Butzemann, including the repeated dancing section
    id: 'kinderButzemann', title: 'Es tanzt ein Bi-Ba-Butzemann', emoji: '🎩', key: 'Eb', bpm: 96, meter: 2, pickup: 0.5,
    melody: [
      'C4:0.5 | Eb4 G4 | Bb4 Eb5 | C5:0.75 C5:0.25 C5:0.5',
      'C5:0.5 | Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 | Eb4:0.75 G4:0.25 Bb4:0.5',
      'C4:0.5 | Eb4 G4 | Bb4 Eb5 | C5:0.75 C5:0.25 C5:0.5',
      'C5:0.5 | Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 | Eb4 -:0.5',
      'G4:0.5 | F4:0.5 G4:0.5 Ab4:0.5 F4:0.5 | G4:0.5 Ab4:0.5 Bb4:0.5',
      'G4:0.5 | F4:0.5 G4:0.5 Ab4:0.5 F4:0.5 | G4:0.5 Ab4:0.5 Bb4:0.5',
      'C4:0.5 | Eb4 G4 | Bb4 Eb5 | C5:0.75 C5:0.25 C5:0.5',
      'C5:0.5 | Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 | Eb4 -:0.5',
      'G4:0.5 | F4:0.5 G4:0.5 Ab4:0.5 F4:0.5 | G4:0.5 Ab4:0.5 Bb4:0.5',
      'G4:0.5 | F4:0.5 G4:0.5 Ab4:0.5 F4:0.5 | G4:0.5 Ab4:0.5 Bb4:0.5',
      'C4:0.5 | Eb4 G4 | Bb4 Eb5 | C5:0.75 C5:0.25 C5:0.5',
      'C5:0.5 | Bb4:0.5 Ab4:0.5 G4:0.5 F4:0.5 | Eb4 -:0.5',
    ],
    chords: '-:0.5 Eb:4 Ab:2 Bb7:2 Eb:2 | Eb:4 Ab:2 Bb7:2 Eb:2 | Bb7:2 Eb:2 Bb7:2 Eb:2 | Eb:4 Ab:2 Bb7:2 Eb:2 | Bb7:2 Eb:2 Bb7:2 Eb:2 | Eb:4 Ab:2 Bb7:2 Eb:1.5',
    verses: [[
      'Es tanzt ein Bi-Ba-Butzemann', 'in unserm Haus herum, didum,', 'es tanzt ein Bi-Ba-Butzemann', 'in unserm Haus herum.',
      'Er rüttelt sich und schüttelt sich', 'und wirft sein Säckchen hinter sich.', 'Es tanzt der Bi-Ba-Butzemann', 'in unserm Haus herum.',
      'Er rüttelt sich und schüttelt sich', 'und wirft sein Säckchen hinter sich.', 'Es tanzt der Bi-Ba-Butzemann', 'in unserm Haus herum.',
    ]],
  },
  {
    // II p. 33, Sommerlied
    id: 'kinderSommer', title: 'Tra-ri-ra! Der Sommer ist da!', emoji: '☀️', key: 'F', bpm: 92, meter: 2,
    melody: [
      'C5 D5 | C5 -:0.5', 'A4:0.5 | C5:0.5 C5:0.5 D5:0.5 D5:0.5 | C5 -:0.5',
      'A4:0.5 | G4:0.5 A4:0.5 Bb4:0.5 G4:0.5 | A4:0.75 Bb4:0.25 C5:0.5',
      'A4:0.5 | G4:0.5 A4:0.5 Bb4:0.5 G4:0.5 | A4:0.75 Bb4:0.25 C5',
      'C5 D5 | C5 -:0.5', 'Bb4:0.5 | A4:0.5 A4:0.5 G4:0.5 G4:0.5 | F4 -',
    ],
    chords: 'F:4 | F Bb F:2 | C7:2 F:2 | C7:2 F:2 | F:4 | F C7 F:2',
    verses: [
      ['Tra-ri-ra!', 'Der Sommer, der ist da!', 'Wir woll’n hinaus in’n Garten', 'und woll’n des Sommers warten.', 'Ja, ja, ja,', 'der Sommer, der ist da!'],
      ['Tra-ri-ra!', 'Der Sommer, der ist da!', 'Wir wollen zu den Hecken', 'und woll’n den Sommer wecken.', 'Ja, ja, ja,', 'der Sommer, der ist da!'],
      ['Tra-ri-ra!', 'Der Sommer, der ist da!', 'Der Sommer hat’s gewonnen,', 'der Winter hat’s verloren!', 'Ja, ja, ja,', 'der Sommer, der ist da!'],
    ],
  },
  {
    // II p. 21, Mozart, Sehnsucht nach dem Frühling, K. 596
    id: 'kinderMai', title: 'Komm, lieber Mai', emoji: '🌷', key: 'D', bpm: 116, meter: 6, pickup: 0.5,
    melody: [
      'D4:0.5 | D4 F#4:0.5 A4 D5:0.5 | A4:1.5 A4:0.5 F#4:0.5',
      'D4:0.5 | G4 G4:0.5 G4:0.5 A4:0.5 G4:0.5 | F#4:1.5 -',
      'D4:0.5 | D4 F#4:0.5 A4 D5:0.5 | A4:1.5 A4:0.5 F#4:0.5',
      'D4:0.5 | E4 E4:0.5 E4:0.5 F#4:0.5 E4:0.5 | D4:1.5 -',
      'F#4:0.5 | G4 D#4:0.5 E4:0.5 F#4:0.5 G4:0.5 | A4 F#4:0.5 D5:0.5 -:0.5',
      'D5:0.5 | D5:0.5 C#5:0.5 B4:0.5 B4:0.5 A4:0.5 G#4:0.5 | A4:1.5 -',
      'D4:0.5 | D4 F#4:0.5 A4 D5:0.5 | D5 G4:0.5 B4 B4:0.5',
      'A4:0.5 F#4:0.5 A4:0.5 -:0.25 G4:0.25 F#4:0.5 E4:0.5 | D4 -:1.5',
    ],
    chords: '-:0.5 D:6 | A7:3 D:3 | D:6 | A7:3 D:3 | B7:1.5 Em:1.5 D:3 | E7:3 A:3 | D:3 G:3 | D:1.5 A7:1.5 D:2.5',
    verses: [
      ['Komm, lieber Mai, und mache', 'die Bäume wieder grün,', 'und lass uns an dem Bache', 'die kleinen Veilchen blüh’n!',
        'Wie möchten wir so gerne', 'ein Blümchen wieder seh’n!', 'Ach, lieber Mai, wie gerne', 'einmal spazieren geh’n!'],
      ['Komm, mach es bald gelinder,', 'dass alles wieder blüht!', 'Dann wird das Fleh’n der Kinder', 'ein lautes Jubellied.',
        'O komm und bring vor allem', 'uns viele Veilchen mit,', 'bring auch viel Nachtigallen', 'und schöne Kuckucks mit!'],
    ],
  },
  {
    // I p. 29, Nachtgebet
    id: 'kinderMuede', title: 'Müde bin ich, geh zur Ruh’', emoji: '🛏️', key: 'G', bpm: 108, meter: 3,
    melody: [
      'G4:2 G4 | G4:2 G4 | F#4:2 G4 | A4:3',
      'A4:2 A4 | A4:2 A4 | G4:2 A4 | B4:3',
      'B4:2 B4 | B4:2 B4 | A4:2 G4 | E5:3',
      'D5:2 B4 | D5:2 C5 | E4:2 F#4 | G4:3',
    ],
    chords: 'G:6 D7:3 D:3 | D7:6 G:3 Em:3 | Em:6 Am:3 C:3 | G:3 D:3 Am:2 D7 G:3',
    verses: [
      ['Müde bin ich, geh zur Ruh’,', 'schließe beide Augen zu.', 'Vater, lass die Augen dein', 'über meinem Bettchen sein.'],
      ['Alle, die mir sind verwandt,', 'Gott, lass ruh’n in deiner Hand!', 'Alle Menschen, groß und klein,', 'soll’n dir befohlen sein.'],
      ['Kranken Herzen sende Ruh’,', 'nasse Augen schließe zu,', 'lass den Mond am Himmel steh’n,', 'und die stille Welt beseh’n.'],
    ],
  },
  {
    // II pp. 15–16, Brahms, Wiegenlied, op. 49 no. 4
    id: 'kinderGutenAbend', title: 'Guten Abend, gut’ Nacht', emoji: '🌙', key: 'D', bpm: 86, meter: 3, pickup: 1,
    melody: [
      'F#4:0.5 F#4:0.5 | A4:1.5 F#4:0.5 F#4 | A4 -',
      'F#4:0.5 A4:0.5 | D5 C#5:1.5 B4:0.5 | B4 A4',
      'E4:0.5 F#4:0.5 | G4 E4 E4:0.5 F#4:0.5 | G4 -',
      'E4:0.5 G4:0.5 | C#5:0.5 B4:0.5 A4 C#5 | D5 -',
      'D4:0.5 D4:0.5 | D5:2 B4:0.5 G4:0.5 | A4:2',
      'F#4:0.5 D4:0.5 | G4 A4 B4 | A4:2',
      'D4:0.5 D4:0.5 | D5:2 B4:0.5 G4:0.5 | A4:2',
      'F#4:0.5 D4:0.5 | G4:0.5 F#4:0.5 F#4 E4 | D4:2',
    ],
    chords: '- D:6 | D:2 A7:4 | A7:6 | A7:3 D:3 | G:3 D:3 | G:3 D:3 | G:3 D:3 | A7:3 D:2',
    verses: [
      ['Guten Abend, gut’ Nacht,', 'mit Rosen bedacht,', 'mit Näglein besteckt,', 'schlupf unter die Deck’.',
        'Morgen früh, wenn Gott will,', 'wirst du wieder geweckt,', 'morgen früh, wenn Gott will,', 'wirst du wieder geweckt.'],
      ['Guten Abend, gut’ Nacht,', 'von Englein bewacht,', 'die zeigen im Traum', 'dir Christkindleins Baum.',
        'Schlaf nun selig und süß,', 'schau im Traum’s Paradies,', 'schlaf nun selig und süß,', 'schau im Traum’s Paradies.'],
    ],
  },
  {
    // I p. 39, Gott weiß alles
    id: 'kinderSternlein', title: 'Weißt du, wie viel Sternlein stehen?', emoji: '🌟', key: 'F', bpm: 94, meter: 3, pickup: 1,
    melody: [
      'F4:0.5 G4:0.5 | A4 A4 Bb4:0.5 G4:0.5 | D5:0.5 C5:0.5 C5',
      'A4:0.5 C5:0.5 | C5:0.5 Bb4:0.5 Bb4 C5:0.5 Bb4:0.5 | A4:1.5 -:0.5',
      'F4:0.5 G4:0.5 | A4 A4 Bb4:0.5 G4:0.5 | D5:0.5 C5:0.5 C5',
      'A4:0.5 C5:0.5 | C5:0.5 Bb4:0.5 Bb4 C5:0.5 Bb4:0.5 | A4:1.5 -:0.5',
      'C5:0.5 A4:0.5 | A4:0.5 G4:0.5 G4 D5:0.5 Bb4:0.5 | Bb4:0.5 A4:0.5 A4',
      'C5:0.5 A4:0.5 | A4:0.5 G4:0.5 G4 D5:0.5 Bb4:0.5 | Bb4:0.5 A4:0.5 A4',
      'F4:0.5 G4:0.5 | A4 A4 Bb4:0.5 G4:0.5 | D5 C5',
      'A4:0.5 C5:0.5 | C5:0.5 Bb4:0.5 Bb4 C5:0.5 Bb4:0.5 | A4:1.5 -:0.5',
    ],
    chords: '- F:2 C7 F:3 | C7:3 F:3 | F:2 C7 F:3 | C7:3 F:3 | C7:3 F:3 | C7:3 F:3 | F:2 C7 F:3 | C7:3 F:2',
    verses: [
      ['Weißt du, wie viel Sternlein stehen', 'an dem blauen Himmelszelt?', 'Weißt du, wie viel Wolken gehen', 'weithin über alle Welt?',
        'Gott, der Herr, hat sie gezählet,', 'dass ihm auch nicht eines fehlet', 'an der ganzen großen Zahl,', 'an der ganzen großen Zahl.'],
      ['Weißt du, wie viel Mücklein spielen', 'in der hellen Sonnenglut?', 'Wie viel Fischlein auch sich kühlen', 'in der hellen Wasserflut?',
        'Gott, der Herr, rief sie mit Namen,', 'dass sie all ins Leben kamen,', 'dass sie nun so fröhlich sind,', 'dass sie nun so fröhlich sind.'],
      ['Weißt du, wie viel Kindlein frühe', 'steh’n aus ihrem Bettlein auf?', 'Dass sie ohne Sorg und Mühe', 'fröhlich sind im Tageslauf?',
        'Gott im Himmel hat an allen', 'seine Lust, sein Wohlgefallen,', 'kennt auch dich und hat dich lieb,', 'kennt auch dich und hat dich lieb.'],
    ],
  },
  {
    // II p. 25, Katzenlied. Two new middle lines welcome the dog indoors.
    id: 'kinderKatze', title: 'Miau, miau, mach auf, liebe Frau!', emoji: '🐱', key: 'D', bpm: 94, meter: 6, pickup: 0.5,
    melody: [
      'A4:0.5 | F#4 A4:0.5 F#4 F#4:0.5 | E4:0.5 E4:0.5 E4:0.5 D4 -:0.25',
      'F#4:0.25 | E4:0.5 E4:0.5 E4:0.5 F#4:0.5 F#4:0.5 -:0.25',
      'D4:0.25 | E4:0.5 E4:0.5 E4:0.5 F#4:0.5 F#4:0.5 -:0.25',
      'A4:0.25 | F#4 A4:0.5 D5 F#4:0.5 | E4:0.5 E4:0.5 E4:0.5 D4',
    ],
    chords: '-:0.5 D:3 A7:1.5 D:1.5 | A7:1.5 D:1.5 A7:1.5 D:1.5 | D:3 A7:1.5 D',
    verses: [
      ['Miau, miau, mach auf, liebe Frau!', 'Mach auf mir das Häuschen,', 'ich fang dir die Mäuschen.', 'Miau, miau, mach auf, liebe Frau!'],
      ['Miau, miau, dort kommt ein Wauwau!', 'Wir wollen uns freuen', 'und spielen zu zweien.', 'Miau, miau, komm rein, du Wauwau!'],
      ['Miau, mio, was bin ich so froh!', 'Jetzt geh ich ins Ställchen', 'und putz mir mein Fellchen.', 'Miau, mio, was bin ich so froh!'],
      ['Miau, miau, gut’ Nacht, liebe Frau!', 'Nun geh ich zur Ruh’,', 'deck du mich hübsch zu.', 'Miau, miau, gut’ Nacht, liebe Frau!'],
    ],
  },
]
