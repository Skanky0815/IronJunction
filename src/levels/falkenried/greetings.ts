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
