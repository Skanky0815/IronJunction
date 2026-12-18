import { HARBOUR_GREETINGS } from './harbour-greetings';
import type { CharacterId } from '../../shared/characters';

export type GreetingCase =
  | 'coalIncoming'
  | 'coalWork'
  | 'coalDone'
  | 'working'
  | 'parked'
  | 'ready'
  | 'closed'
  | 'shortage'
  | 'supply'
  | 'full'
  | 'quiet'
  | 'ok';
type Pair = [standard: string, regional: string];
export type GreetingTable = Partial<Record<GreetingCase, Pair>>;

export const GREETINGS: Partial<Record<CharacterId, GreetingTable>> = {
  ...HARBOUR_GREETINGS,
  'fritz-kroll': {
    coalIncoming: [
      'Stell mir den Offenen an die Ladestraße. Der Bäcker hat schon dreimal gefragt, ob er morgen kalte Brötchen verkaufen soll.',
      'Stell mir den Offenen anne Ladestraße. Der Bäcker hat schon dreimal jefragt, ob er morjen kalte Schrippen verkoofen soll.',
    ],
    parked: [
      'Genau da! Ich hole noch die zweite Schaufel. Mein Bruder hat sich schon wieder versteckt.',
      'Jenau da! Ick hol noch die zweete Schippe. Mein Bruder hat sich schon wieder versteckt.',
    ],
    coalWork: [
      'Wir schaufeln noch. Was mir im Kragen steckt, wiegen wir nachher extra.',
      'Wir schippen noch. Wat mir im Krajen steckt, wiejen wa nachher extra.',
    ],
    coalDone: [
      'Der Wagen ist leer. Bring ihn zu Hannes an den Holzplatz. Ich suche erst mal die Seife.',
      'Der Wagen is leer. Bring ihn zu Hannes annen Holzplatz. Ick such erst mal die Seife.',
    ],
    closed: [
      'Die Schaufeln hängen am Haken. Wir entladen {hours} Uhr.',
      'Die Schippen hängen am Haken. Wir entladen {hours} Uhr.',
    ],
  },
  'ida-lenz': {
    closed: [
      'Die Rampe ist zu. Wir laden {hours} Uhr.',
      'Die Rampe is zu. Wir laden {hours} Uhr.',
    ],
    supply: [
      'Die beiden gedeckten Wagen an die Kante, den Kohlewagen an die Ladestraße. Dann bleibt das Mehl im Dorf weiß.',
      'Die beeden Jedeckten anne Kante, den Kohlewagen anne Ladestraße. Dann bleibt dit Mehl im Dorf weiß.',
    ],
    parked: [
      'Steht richtig. Ich gleiche noch die Wagennummer ab.',
      'Steht richtig. Ick vergleich bloß noch die Nummer mit dem Zettel.',
    ],
    working: [
      'Vorsicht an der Kante! Hier hat jeder beide Hände voll.',
      'Vorsicht anne Kante! Hier hat jeder beede Hände voll.',
    ],
    ok: [
      'Die Kartoffeln warten auf den gedeckten Wagen. Der nächste Regen wartet auf niemanden.',
      'Die Kartoffeln warten uff den Jedeckten. Der nächste Rejen wartet uff keenen.',
    ],
    ready: [
      '{n} {sind} abholbereit. Und diesmal stimmt die Rechnung auf Anhieb.',
      '{n} {sind} abholbereit. Und diesmal stimmt die Rechnung uff Anhieb.',
    ],
  },
  'hannes-brink': {
    closed: [
      'Die Stämme bleiben liegen. Wir laden {hours} Uhr.',
      'Die Stämme bleiben liejen. Wir laden {hours} Uhr.',
    ],
    supply: [
      'Erst die Kohle runter, dann den offenen Wagen zu mir. Die Stämme laufen mir schon nicht weg.',
      'Erst die Kohle runter, dann den Offenen zu mir. Die Stämme loofen mir schon nich weg.',
    ],
    ok: [
      'Stell den offenen Wagen zwischen die Steine. So weit rollen die Stämme, weiter nicht.',
      'Stell den Offenen zwischen die Steene. So weit rollen die Stämme, weiter nich.',
    ],
    parked: [
      'Passt genau zwischen die Steine. Jetzt holen wir die Wendehaken.',
      'Passt jenau zwischen die Steene. Jetzt holn wa die Wendehaken.',
    ],
    working: [
      'Hörst du das Knacken? Wir laden gerade. Lass den Wagen stehen.',
      'Hörste dit Knacken? Wir laden jrade. Lass den Wagen stehn.',
    ],
    ready: [
      '{n} {sind} fertig. Alle Stämme fest, und die Rinde gibt’s dazu.',
      '{n} {sind} fertig. Alle Stämme fest, und die Rinde jibts dazu.',
    ],
  },
  'willi-boettcher': {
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
  'maenne-schulze': {
    closed: [
      'Kohlewagen entladen wir nur {hours} Uhr.',
      'Kohlewagen entladen wa nur {hours} Uhr.',
    ],
    shortage: [
      'Der Bansen wird leer. Bestell Kohle, bevor die Loks hungern.',
      'Der Bansen wird leer. Bestell ma Kohle, sonst hungern mir de Loks.',
    ],
    supply: [
      'Der Bansen wird knapp, aber die Kohle ist unterwegs.',
      'Der Bansen wird knapp, aber die Kohle is unterwegs.',
    ],
    full: [
      'Der Bansen ist voll. Mehr passt heute nicht hinein.',
      'Der Bansen is voll. Mehr passt heute nich rin.',
    ],
    ok: [
      'Kohle ist da. Schick die Loks vorbei.',
      'Kohle is da. Schick de Loks vorbei.',
    ],
  },
  'friedrich-lehmann': {
    closed: [
      'Lindenau. Wir fertigen Übergaben nur {hours} Uhr ab.',
      'Lindenau. Übergaben fertigen wa nur {hours} Uhr ab.',
    ],
    ready: [
      'Hier Lindenau. Bei mir {stehen} {n} zur Abholung bereit.',
      'Hier Lindenau. Bei mir {stehen} {n} zur Abholung bereit.',
    ],
    ok: [
      'Hier Lindenau. Bei mir ist alles ruhig.',
      'Hier Lindenau. Bei mir is allet ruhig.',
    ],
  },
  'gustav-martens': {
    closed: [
      'Westhafen. Am Kai wird nur {hours} Uhr verladen.',
      'Westhafen. Am Kai laden wa nur {hours} Uhr.',
    ],
    ready: [
      'Westhafen. {n} am Kai, {sind} bereit.',
      'Westhafen. {n} am Kai, {sind} bereit.',
    ],
    ok: [
      'Westhafen. Viel los am Kai, aber nichts für dich.',
      'Westhafen. Ville los am Kai, aber nischt für dich.',
    ],
  },
};

export const OPENERS: Partial<Record<CharacterId, (hour: number) => Pair>> = {
  'willi-boettcher': (h) =>
    h < 11 ? ['Guten Morgen!', 'Morjen!'] : ['Guten Tag!', 'Tach!'],
  'emil-kroll': () => ['Tag.', 'Tach.'],
  'paul-ebert': (h) =>
    h < 11
      ? ['Guten Morgen.', 'Guten Morgen.']
      : h < 18
        ? ['Guten Tag.', 'Guten Tag.']
        : ['Guten Abend.', 'Guten Abend.'],
  'maenne-schulze': (h) =>
    h < 11
      ? ['Morgen.', 'Morjen.']
      : h < 18
        ? ['Tag.', 'Tach.']
        : ['Abend.', "N'Abend."],
};
