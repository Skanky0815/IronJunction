import type { Dialect, LineTable, Vars } from './voice-types';
import { countWord } from './voice-types';

function stock(v: Vars, d: Dialect) {
  const parts: string[] = [];
  const empty = Number(v.empty),
    loaded = Number(v.loaded);
  const word = (n: number) => (n === 1 ? 'ein' : countWord(n, d));
  if (empty)
    parts.push(
      d === 'falkenried'
        ? `${word(empty)} ${empty === 1 ? 'Leerer' : 'Leere'}`
        : `${word(empty)} leere${empty === 1 ? 'r' : ''} Wagen`,
    );
  if (loaded)
    parts.push(
      d === 'falkenried'
        ? `${word(loaded)} ${loaded === 1 ? 'Voller' : 'Volle'}`
        : `${word(loaded)} beladene${loaded === 1 ? 'r' : ''} Wagen`,
    );
  return parts.join(' und ');
}

const one = (v: Vars) => v.count === '1';
const is = (v: Vars, d: Dialect) =>
  one(v) ? (d === 'standard' ? 'ist' : 'is') : 'sind';
const can = (v: Vars) => (one(v) ? 'kann' : 'könn');
const morning = (v: Vars) => Number(v.hour) < 11;

export const INDUSTRY_LINES: LineTable = {
  'shift-start': {
    'willi-boettcher': {
      standard: (v) =>
        `${morning(v) ? 'Guten Morgen' : 'Guten Tag'}. Am Sägewerk stehen noch ${stock(v, 'standard')} aus der letzten Schicht. Die können weg, sobald du Zeit hast.`,
      falkenried: (v) =>
        `${morning(v) ? 'Morjen' : 'Tach'}! Am Sägewerk stehen noch ${stock(v, 'falkenried')} von der letzten Schicht. Wenn de Luft hast, hol se ab.`,
    },
    '*': {
      standard: (v) =>
        `Am Sägewerk stehen ${stock(v, 'standard')} zur Abholung bereit.`,
      falkenried: (v) =>
        `Am Sägewerk stehen ${stock(v, 'falkenried')} zur Abholung bereit.`,
    },
  },
  'cargo-loaded': {
    'willi-boettcher': {
      standard: (v) =>
        `${v.wagons} beladen und bereit für ${v.to}. Hol ${one(v) ? 'ihn' : 'sie'} ab, wenn du Zeit hast.`,
      falkenried: (v) =>
        `${v.wagons} ${is(v, 'falkenried')} voll und ${can(v)} nach ${v.to}. Hol ${one(v) ? 'ihn' : 'se'} ab, wenn de Luft hast.`,
    },
    'emil-kroll': {
      standard: (v) => `${v.wagons} beladen. Bereit für ${v.to}.`,
      falkenried: (v) =>
        `${v.wagons} voll. ${one(v) ? 'Kann' : 'Könn'} nach ${v.to}.`,
    },
    'paul-ebert': {
      standard: (v) => `${v.wagons} beladen, laut Frachtzettel für ${v.to}.`,
      falkenried: (v) =>
        `${v.wagons} beladen, laut Frachtzettel für ${v.to}. Allet ordentlich vermerkt.`,
    },
    '*': {
      standard: (v) =>
        `${v.wagons} beladen, ${is(v, 'standard')} bereit für die Übergabe nach ${v.to}.`,
      falkenried: (v) =>
        `${v.wagons} beladen, ${is(v, 'falkenried')} bereit für die Übergabe nach ${v.to}.`,
    },
  },
  'cargo-unloaded': {
    'willi-boettcher': {
      standard: (v) =>
        `${v.wagons} entladen, ${is(v, 'standard')} leer und frei. ${one(v) ? 'Kann' : 'Können'} wieder weg.`,
      falkenried: (v) =>
        `${v.wagons} ${is(v, 'falkenried')} leer und frei. ${one(v) ? 'Kann' : 'Könn'} wieder weg.`,
    },
    'paul-ebert': {
      standard: (v) =>
        `${v.wagons} entladen und abgezeichnet, ${is(v, 'standard')} leer und frei.`,
      falkenried: (v) =>
        `${v.wagons} entladen und abjezeichnet, ${is(v, 'falkenried')} leer und frei.`,
    },
    'maenne-schulze': {
      standard: (v) =>
        `${v.wagons} entladen, ${is(v, 'standard')} leer und frei. Der Bansen dankt.`,
      falkenried: (v) =>
        `${v.wagons} ${is(v, 'falkenried')} leer und frei. Der Bansen freut sich.`,
    },
    '*': {
      standard: (v) =>
        `${v.wagons} entladen, ${is(v, 'standard')} leer und frei.`,
      falkenried: (v) =>
        `${v.wagons} entladen, ${is(v, 'falkenried')} leer und frei.`,
    },
  },
  'cargo-unloading': {
    'willi-boettcher': {
      standard: () =>
        'Hier Willi vom Sägewerk. Wir fangen jetzt mit dem Abladen an.',
      falkenried: () =>
        'Hier Willi vom Sägewerk. Wir fang jetzt mit dem Abladen an.',
    },
    'paul-ebert': {
      standard: () =>
        'Hier Paul vom Güterschuppen. Wir fangen jetzt mit dem Abladen an.',
      falkenried: () =>
        'Hier Paul vom Jüterschuppen. Wir fang jetzt mit dem Abladen an.',
    },
    'maenne-schulze': {
      standard: () =>
        'Hier Männe am Bansen. Wir fangen jetzt mit dem Abladen an.',
      falkenried: () =>
        'Hier Männe am Bansen. Wir fang jetzt mit dem Abladen an.',
    },
    '*': {
      standard: (v) => `Hier ${v.site}. Wir fangen jetzt mit dem Abladen an.`,
      falkenried: (v) => `Hier ${v.site}. Wir fang jetzt mit dem Abladen an.`,
    },
  },
};
