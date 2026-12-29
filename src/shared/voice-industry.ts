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
const singleWagon = (v: Vars) => Number(v.empty) + Number(v.loaded) === 1;
const shiftPlace = (v: Vars) =>
  `${v.site ? 'Hier ' + v.site + '. Bei uns' : 'Hier'} ${singleWagon(v) ? 'steht' : 'stehen'}`;
const morning = (v: Vars) => Number(v.hour) < 11;
const goods = (v: Vars, capital = true) =>
  capital ? v.goods.charAt(0).toUpperCase() + v.goods.slice(1) : v.goods;
const are = (v: Vars, d: Dialect = 'standard') =>
  v.goodsMany === '1' ? 'sind' : d === 'standard' ? 'ist' : 'is';

export const INDUSTRY_LINES: LineTable = {
  'shift-start': {
    'willi-boettcher': {
      standard: (v) =>
        `${morning(v) ? 'Guten Morgen' : 'Guten Tag'}. ${shiftPlace(v)} noch ${stock(v, 'standard')} aus der letzten Schicht. ${singleWagon(v) ? 'Der kann' : 'Die können'} weg, sobald du Zeit hast.`,
      falkenried: (v) =>
        `${morning(v) ? 'Morjen' : 'Tach'}! ${shiftPlace(v)} noch ${stock(v, 'falkenried')} von der letzten Schicht. Wenn de Luft hast, hol ${singleWagon(v) ? 'ihn' : 'se'} ab.`,
    },
    '*': {
      standard: (v) =>
        `${shiftPlace(v)} ${stock(v, 'standard')} zur Abholung bereit.`,
      falkenried: (v) =>
        `${shiftPlace(v)} ${stock(v, 'falkenried')} zur Abholung bereit.`,
    },
  },
  'quarry-loading': {
    'emil-kroll': {
      standard: (v) =>
        `Hier Emil${v.site ? ' vom ' + v.site : ''}. Wir fangen jetzt mit dem Beladen an.`,
      falkenried: (v) =>
        `Hier Emil${v.site ? ' vom ' + v.site : ''}. Der Schotter läuft, wir legen los!`,
    },
    '*': {
      standard: (v) =>
        `${v.site || 'Wir'} ${v.site ? 'beginnt' : 'beginnen'} mit der Beladung.`,
      falkenried: (v) =>
        `${v.site ? 'Hier ' + v.site + '. ' : ''}Wir legen mit dem Beladen los!`,
    },
  },
  'cargo-loading': {
    'grete-aalbers': {
      standard: (v) =>
        `Das Eis ist drin. Jetzt kommt der Fisch in ${v.wagons}.`,
      falkenried: (v) =>
        `Dit Eis is drin. Jetzt kommt der Fisch in ${v.wagons}.`,
    },
    'hein-timm': {
      standard: (v) => `Die ersten Bretter liegen auf ${v.wagons}.`,
      falkenried: (v) => `Die ersten Bretter liejen uff ${v.wagons}.`,
    },
    'lotte-wiese': {
      standard: (v) => `Ich zähle mit. Der erste Sack ist in ${v.wagons}.`,
      falkenried: (v) => `Ick zähl mit. Der erste Sack is in ${v.wagons}.`,
    },
    'bruno-fast': {
      standard: (v) => `Die erste Schaufel Kohle fällt in ${v.wagons}.`,
      falkenried: (v) => `Die erste Schippe Kohle fällt in ${v.wagons}.`,
    },
    'johann-bahr': {
      standard: (v) => `Die erste Kiste vom Dampfer kommt in ${v.wagons}.`,
      falkenried: (v) => `Die erste Kiste vom Dampfer kommt in ${v.wagons}.`,
    },
    'ida-lenz': {
      standard: (v) =>
        `Jetzt kommen ${goods(v, false)} in ${v.wagons}. Die Türen bleiben auf, bis ich nachgezählt habe.`,
      falkenried: (v) =>
        `Jetzt komm’n ${goods(v, false)} in ${v.wagons}. Die Türen bleib’n uff, bis ick nachjezählt hab.`,
    },
    'hannes-brink': {
      standard: (v) =>
        `${v.wagons} steht richtig. Der erste Stamm rollt schon.`,
      falkenried: (v) =>
        `${v.wagons} steht joldrichtig. Der erste Stamm rollt schon.`,
    },
  },
  'cargo-loaded': {
    'grete-aalbers': {
      standard: (v) => `${goods(v)} liegen auf Eis. ${v.wagons} für ${v.to}.`,
      falkenried: (v) => `${goods(v)} liejen uff Eis. ${v.wagons} für ${v.to}.`,
    },
    'hein-timm': {
      standard: (v) =>
        `${goods(v)} liegen fest zwischen den Rungen. ${v.wagons} für ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} liejen fest zwischen den Rungen. ${v.wagons} für ${v.to}.`,
    },
    'lotte-wiese': {
      standard: (v) =>
        `${goods(v)} sind verladen. Die Sackzahl stimmt. ${v.wagons} für ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} sind verladen. Die Sackzahl stimmt. ${v.wagons} für ${v.to}.`,
    },
    'bruno-fast': {
      standard: (v) =>
        `${goods(v)} ${are(v)} verladen. ${v.wagons} für ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} verladen. ${v.wagons} für ${v.to}.`,
    },
    'johann-bahr': {
      standard: (v) =>
        `${goods(v)} sind verstaut. Leinen los! ${v.wagons} für ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} sind verstaut. Leinen los! ${v.wagons} für ${v.to}.`,
    },
    'ida-lenz': {
      standard: (v) =>
        `${goods(v)} ${are(v)} drin. ${v.wagons} für ${v.to}. Mein Bleistift ist wieder ein Stück kürzer.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} drin. ${v.wagons} für ${v.to}. Mein Bleistift is wieder ’n Stück kürzer.`,
    },
    'hannes-brink': {
      standard: (v) =>
        `${goods(v)} liegen fest. ${v.wagons} für ${v.to}. Jetzt darf die Lok ziehen.`,
      falkenried: (v) =>
        `${goods(v)} liejen fest. ${v.wagons} für ${v.to}. Jetzt darf die Lok ran.`,
    },
    'willi-boettcher': {
      standard: (v) =>
        `${goods(v)} ${are(v)} drauf. ${v.wagons} ${one(v) ? 'kann' : 'können'} nach ${v.to}, hol ${one(v) ? 'ihn' : 'sie'} ab, wenn du Zeit hast.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v)} drauf. ${v.wagons} ${can(v)} nach ${v.to}. Hol ${one(v) ? 'ihn' : 'se'} ab, wenn de Luft hast.`,
    },
    'emil-kroll': {
      standard: (v) =>
        `${goods(v)} ${are(v)} geladen. ${v.wagons} bereit für ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} drin. ${v.wagons} ${can(v)} nach ${v.to}.`,
    },
    'paul-ebert': {
      standard: (v) =>
        `${goods(v)} ${are(v)} verladen, ${v.wagons} laut Frachtzettel für ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v)} verladen, ${v.wagons} laut Frachtzettel für ${v.to}. Allet ordentlich vermerkt.`,
    },
    '*': {
      standard: (v) =>
        `${goods(v)} verladen: ${v.wagons} ${is(v, 'standard')} bereit für die Übergabe nach ${v.to}.`,
      falkenried: (v) =>
        `${goods(v)} verladen: ${v.wagons} ${is(v, 'falkenried')} bereit für die Übergabe nach ${v.to}.`,
    },
  },
  'cargo-unloaded': {
    'minna-seidel': {
      standard: (v) =>
        `${goods(v)} ${are(v)} verbucht. ${v.wagons} ${is(v, 'standard')} leer und frei.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} verbucht. ${v.wagons} ${is(v, 'falkenried')} leer und frei.`,
    },
    'fritz-kroll': {
      standard: (v) =>
        `${goods(v)} ${are(v)} runter. ${v.wagons} ${is(v, 'standard')} leer. Hannes wartet am Holzplatz!`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} runter. ${v.wagons} ${is(v, 'falkenried')} leer. Hannes wartet schon uffm Holzplatz!`,
    },
    'ida-lenz': {
      standard: (v) =>
        `${goods(v)} ${are(v)} runter. ${v.wagons} ${is(v, 'standard')} leer. Lass den gedeckten für die Kartoffeln hier.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} runter. ${v.wagons} ${is(v, 'falkenried')} leer. Lass den Jedeckten für die Kartoffeln hier.`,
    },
    'frieda-noack': {
      standard: (v) =>
        `${goods(v)} ${are(v)} unten, die Stadt hat wieder was davon. ${v.wagons} ${is(v, 'standard')} leer.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} unten, die Stadt hat wieder wat davon. ${v.wagons} ${is(v, 'falkenried')} leer.`,
    },
    'willi-boettcher': {
      standard: (v) =>
        `${goods(v)} ${are(v)} runter. ${v.wagons} ${is(v, 'standard')} leer, hol ${one(v) ? 'ihn' : 'sie'} ab, wenn du Zeit hast.`,
      falkenried: (v) =>
        `Wir ham ${goods(v, false)} runterjeholt. ${v.wagons} ${is(v, 'falkenried')} leer, kannste abholen.`,
    },
    'paul-ebert': {
      standard: (v) =>
        `${goods(v)} ${are(v)} runter. ${v.wagons} ${one(v) ? 'steht' : 'stehen'} leer zur Abholung bereit.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v)} runter und abjezeichnet. ${v.wagons} ${one(v) ? 'steht' : 'stehen'} leer zur Abholung.`,
    },
    'maenne-schulze': {
      standard: (v) =>
        `${goods(v)} ${are(v)} im Bansen. ${v.wagons} ${is(v, 'standard')} leer und ${one(v) ? 'kann' : 'können'} wieder weg.`,
      falkenried: (v) =>
        `${goods(v)} ${are(v, 'falkenried')} im Bansen. ${v.wagons} ${is(v, 'falkenried')} leer, ${can(v)} wieder weg.`,
    },
    '*': {
      standard: (v) =>
        `${goods(v)} entladen, ${v.wagons} ${is(v, 'standard')} leer und frei.`,
      falkenried: (v) =>
        `${goods(v)} entladen, ${v.wagons} ${is(v, 'falkenried')} leer und frei.`,
    },
  },
  'cargo-unloading': {
    'minna-seidel': {
      standard: (v) =>
        `Hier Minna${v.site ? ', ' + v.site : ''}. Die Kolonne fängt mit dem Entladen an.`,
      falkenried: (v) =>
        `Hier Minna${v.site ? ', ' + v.site : ''}. Die Kolonne fängt mit dem Abladen an.`,
    },
    'fritz-kroll': {
      standard: () =>
        'Fritz von der Ladestraße. Die erste Schaufel Kohle ist schon unten!',
      falkenried: () =>
        'Fritz vonne Ladestraße. Die erste Schippe Kohle is schon unten!',
    },
    'ida-lenz': {
      standard: () =>
        'Ida von der Rampe. Die Frachtzettel stimmen. Jetzt wird abgeladen!',
      falkenried: () =>
        'Ida von der Rampe. Die Zettel stimmen. Jetzt wird abjeladen!',
    },
    'frieda-noack': {
      standard: () => 'Frieda von der Freiladerampe. Ärmel hoch, wir laden ab!',
      falkenried: () => 'Frieda vonne Freiladerampe. Ärmel hoch, wir laden ab!',
    },
    'willi-boettcher': {
      standard: (v) =>
        `Hier Willi${v.site ? ' vom ' + v.site : ''}. Wir fangen jetzt mit dem Abladen an.`,
      falkenried: (v) =>
        `Hier Willi${v.site ? ' vom ' + v.site : ''}. Wir fang jetzt mit dem Abladen an.`,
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
