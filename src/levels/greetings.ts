import type { CharacterId } from '../shared/characters';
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
export type Pair = [standard: string, regional: string];
export type GreetingTable = Partial<Record<GreetingCase, Pair>> & {
  openers?: readonly { from: number; words: Pair }[];
};

export type Greetings = Partial<Record<CharacterId, GreetingTable>>;
export const sharedGreetings = {
  'hermann-seifert': {
    ready: [
      'Falkenried hier. Für die Rückfahrt {stehen} {n} bereit.',
      'Falkenried hier. Für die Rückfahrt {stehen} {n} bereit.',
    ],
    ok: [
      'Hier ist Seifert aus Falkenried. Ich melde mich, sobald die Wagen bereitstehen.',
      'Hier is Seifert aus Falkenried. Ick meld mir, sobald die Wagen bereitstehn.',
    ],
  },
  'maenne-schulze': {
    openers: [
      { from: 0, words: ['Morgen.', 'Morjen.'] },
      { from: 11, words: ['Tag.', 'Tach.'] },
      { from: 18, words: ['Abend.', "N'Abend."] },
    ],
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
} satisfies Greetings;
export const lindenauGreetings = {
  'friedrich-lehmann': {
    closed: [
      '{station}. Wir fertigen Übergaben nur {hours} Uhr ab.',
      '{station}. Übergaben fertigen wa nur {hours} Uhr ab.',
    ],
    ready: [
      'Hier {station}. Bei mir {stehen} {n} zur Abholung bereit.',
      'Hier {station}. Bei mir {stehen} {n} zur Abholung bereit.',
    ],
    ok: [
      'Hier {station}. Bei mir ist alles ruhig.',
      'Hier {station}. Bei mir is allet ruhig.',
    ],
  },
} satisfies Greetings;
