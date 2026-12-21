import { lindenauGreetings, type Greetings } from '../greetings';
export const greetings = {
  ...lindenauGreetings,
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
} satisfies Greetings;
