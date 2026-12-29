import {
  lindenauGreetings,
  sharedGreetings,
  type Greetings,
} from '../greetings';
export const greetings = {
  ...lindenauGreetings,
  ...sharedGreetings,
  'willi-boettcher': {
    openers: [
      { from: 0, words: ['Guten Morgen!', 'Morjen!'] },
      { from: 11, words: ['Guten Tag!', 'Tach!'] },
    ],
    ready: [
      'Hier {stehen} {n} fertig. Hol sie ab, wenn du Zeit hast.',
      'Hier {stehen} {n} fertig. Wenn de Luft hast, hol se ab.',
    ],
    closed: [
      'Wir be- und entladen Wagen nur {hours} Uhr.',
      'Wagen laden wa nur {hours} Uhr.',
    ],
    shortage: [
      'Mir geht das Material aus. Bring Nachschub, sonst steht die Säge.',
      'Mir jeht dit Material aus. Bring Nachschub, sonst steht die Säge.',
    ],
    supply: [
      'Das Material wird knapp, aber Nachschub ist unterwegs.',
      'Dit Material wird knapp, aber Nachschub is unterwegs.',
    ],
    full: [
      'Mein Hof ist voll. Erst muss hier was raus.',
      'Mein Hof is voll. Erst muss hier wat raus.',
    ],
    quiet: [
      'Die Säge steht gerade. Ich melde mich, wenn etwas fertig ist.',
      'Die Säge steht jrade. Ick meld mich, wenn wat fertig is.',
    ],
    ok: [
      'Die Säge läuft. Ich melde mich, wenn etwas fertig ist.',
      'Die Säge läuft. Ick meld mich, wenn wat fertig is.',
    ],
  },
  'emil-kroll': {
    openers: [{ from: 0, words: ['Tag.', 'Tach.'] }],
    ready: ['{n} voll. Abholbereit.', '{n} voll. {koenn} weg.'],
    closed: [
      'Verladung erst wieder {hours} Uhr.',
      'Verladung erst wieder {hours} Uhr.',
    ],
    full: [
      'Der Bunker ist voll. Leere Wagen her.',
      'Bunker is voll. Leere Wagen her.',
    ],
    ok: [
      'Wagen unter den Auslauf, dann geht es los.',
      'Wagen unter n Auslauf, dann jeht dit los.',
    ],
  },
  'paul-ebert': {
    openers: [
      { from: 0, words: ['Guten Morgen.', 'Guten Morgen.'] },
      { from: 11, words: ['Guten Tag.', 'Guten Tag.'] },
      { from: 18, words: ['Guten Abend.', 'Guten Abend.'] },
    ],
    ready: [
      '{n} {sind} fertig. Die Frachtpapiere liegen bereit.',
      '{n} {sind} fertig. Die Frachtpapiere liejen bereit.',
    ],
    closed: [
      'Wir nehmen Waren nur {hours} Uhr an.',
      'Waren nehmen wa nur {hours} Uhr an.',
    ],
    shortage: [
      'Es fehlt Stückgut. Die Regale sind beinahe leer.',
      'Et fehlt Stückgut. Die Regale sind beinah leer.',
    ],
    supply: [
      'Die Regale werden leer, Nachschub ist aber angemeldet.',
      'Die Regale werden leer, Nachschub is aber anjemeldet.',
    ],
    full: [
      'Der Schuppen ist voll bis unters Dach.',
      'Der Schuppen is voll bis unters Dach.',
    ],
    quiet: [
      'Gerade ist es ruhig. Alles verbucht, alles an seinem Platz.',
      'Jrade isset ruhig. Allet verbucht, allet an seinem Platz.',
    ],
    ok: [
      'Alles verbucht, alles an seinem Platz.',
      'Allet verbucht, allet an seinem Platz.',
    ],
  },
  'frieda-noack': {
    openers: [
      { from: 0, words: ['Guten Morgen!', 'Morjen!'] },
      { from: 11, words: ['Guten Tag!', 'Tach!'] },
      { from: 18, words: ['Guten Abend!', 'N’Abend!'] },
    ],
    supply: [
      'Kohle an den Bansen, Ziegel an die Rampe. Andersherum heizt es sich schlecht.',
      'Kohle an den Bansen, Ziejel an die Rampe. Andersrum heizt et sich schlecht.',
    ],
    parked: [
      'Steht gut. Ich klopfe nur noch meine Pfeife aus, dann packen wir an.',
      'Steht jut. Ick klopp bloß noch meine Pfeife aus, dann packen wa an.',
    ],
    working: [
      'Wir laden noch ab. Lass den Wagen stehen, sonst liegt die Hälfte im Gleis.',
      'Wir laden noch ab. Lass den Wagen stehn, sonst liegt die Hälfte im Jleis.',
    ],
    ready: [
      '{n} {sind} leer. Ausgefegt habe ich auch, das kostet nichts extra.',
      '{n} {sind} leer. Ausjefegt hab ick ooch, kost nischt extra.',
    ],
    closed: [
      'Die Rampe ist zu. Wir entladen {hours} Uhr, danach entlade ich nur noch meinen Eintopf.',
      'Die Rampe is zu. Wir entladen {hours} Uhr, danach entlad ick nur noch meinen Eintopp.',
    ],
    shortage: [
      'Von hier sehe ich jeden Schornstein der Stadt. Wenn keine Ware kommt, rauchen bald nur noch deine Loks.',
      'Von hier seh ick jeden Schornstein der Stadt. Wenn nischt ankommt, roochen bald nur noch deine Loks.',
    ],
    ok: [
      'Aus allen Schornsteinen kommt Rauch. So habe ich die Stadt am liebsten.',
      'Aus alle Schornsteine kommt Rauch. So hab ick die Stadt am liebsten.',
    ],
  },
  'gustav-martens': {
    closed: [
      '{station}. Am Kai wird nur {hours} Uhr verladen.',
      '{station}. Am Kai laden wa nur {hours} Uhr.',
    ],
    ready: [
      '{station}. {n} am Kai, {sind} bereit.',
      '{station}. {n} am Kai, {sind} bereit.',
    ],
    ok: [
      '{station}. Viel los am Kai, aber nichts für dich.',
      '{station}. Ville los am Kai, aber nischt für dich.',
    ],
  },
} satisfies Greetings;
