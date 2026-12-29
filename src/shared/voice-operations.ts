import type { LineTable, Vars, Dialect } from './voice-types';
import { countWord } from './voice-types';

function wagons(v: Vars, dialect: Dialect) {
  if (v.count === '1')
    return dialect === 'standard' ? 'einen Wagen' : 'eenen Wagen';
  return `${countWord(Number(v.count), dialect)} Wagen`;
}

export function distanceCall({ meters }: Vars) {
  if (meters === '0') return 'Stopp!';
  return meters === '2' ? 'Noch 2!' : `Noch ${meters} Meter!`;
}

export const OPERATION_LINES: LineTable = {
  'shunt-distance': {
    '*': { standard: distanceCall, falkenried: distanceCall },
  },
  'pickup-ready': {
    '*': {
      standard: (v) =>
        `Hier ${v.neighbour}. Für die Rückfahrt habe ich dir ${wagons(v, 'standard')} bereitgestellt.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Für die Rückfahrt hab ick dir ${wagons(v, 'falkenried')} hingestellt.`,
    },
    'gustav-martens': {
      standard: (v) =>
        `${v.neighbour}. Ich habe am Kai ${wagons(v, 'standard')} für deine Rückfahrt bereitgestellt.`,
      falkenried: (v) =>
        `${v.neighbour}. Hier am Kai haste ${wagons(v, 'falkenried')} für die Rückfahrt.`,
    },
  },
  'stock-worthwhile': {
    '*': {
      standard: (v) =>
        `Hier ${v.neighbour}. Bei mir warten ${wagons(v, 'standard')} auf dich. Eine Übergabe würde sich lohnen.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Bei mir stehn ${wagons(v, 'falkenried')} für dich rum. Da lohnt sich 'ne Übergabe.`,
    },
  },
  'yard-crowded': {
    '*': {
      standard: (v) =>
        `Hier ${v.neighbour}. Auf Gleis ${v.track} wird der Platz knapp. Bitte hol Wagen ab.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Uff Gleis ${v.track} wird's eng. Hol mal Wagen ab.`,
    },
  },
  'stock-empty': {
    'emil-kroll': {
      standard: () =>
        'Der Bunker ist leer. Wir müssen erst wieder Schotter brechen.',
      falkenried: () =>
        'Der Bunker is leer. Wir müssen erst wieder Schotter brechen.',
    },
    '*': {
      standard: (v) =>
        `Unser Vorrat an ${v.goods} ist aufgebraucht. Die Beladung muss warten.`,
      falkenried: (v) => `Uns fehlt ${v.goods} zum Beladen. Wir müssen warten.`,
    },
  },
  'stock-full': {
    'willi-boettcher': {
      standard: (v) =>
        `Hier Willi. Für ${v.goods} ist im Sägewerk kein Platz mehr. Wir können gerade nicht entladen.`,
      falkenried: (v) =>
        `Hier Willi. Für ${v.goods} hab ick keen Platz mehr. Hier steht allet voll!`,
    },
    'maenne-schulze': {
      standard: () => 'Der Bansen ist voll. Lass die Kohle vorerst im Wagen.',
      falkenried: () =>
        'Der Bansen is randvoll. Lass die Kohle erst mal im Wagen.',
    },
    '*': {
      standard: (v) =>
        `Das Lager für ${v.goods} ist voll. Wir können gerade nicht entladen.`,
      falkenried: (v) =>
        `Für ${v.goods} is keen Platz mehr. Dit Abladen muss warten.`,
    },
  },
  'stock-resumed': {
    'emil-kroll': {
      standard: () => 'Der Schotter läuft wieder. Wir laden weiter.',
      falkenried: () => 'Der Schotter läuft wieder. Weiter jeht’s!',
    },
    '*': {
      standard: (v) =>
        `Mit dem ${v.action} von ${v.goods} geht es jetzt weiter.`,
      falkenried: (v) =>
        `Mit dem ${v.action} von ${v.goods} jeht’s jetzt weiter.`,
    },
  },
  'shunt-blocked': {
    '*': {
      standard: (v) =>
        `Ich komme bei Schritt ${v.step} nicht weiter. ${v.reason}`,
      falkenried: (v) =>
        `Chef, bei Schritt ${v.step} komm ick nich weiter. ${v.reason}`,
    },
  },
  'shunt-resumed': {
    '*': {
      standard: (v) =>
        `Jetzt passt es. Ich mache mit Schritt ${v.step} weiter.`,
      falkenried: (v) =>
        `Jetzt passt et. Ick mach mit Schritt ${v.step} weiter.`,
    },
  },
  'workshop-free': {
    '*': {
      standard: () => 'In der Werkstatt ist wieder Platz.',
      falkenried: () => 'In der Werkstatt is wieder Platz.',
    },
  },
  'workshop-start': {
    '*': {
      standard: () =>
        'Jetzt bin ich dran. Die Werkstatt nimmt meine Maschine in Arbeit.',
      falkenried: () =>
        'Jetzt bin ick dran. Die nehmen meine Maschine in Arbeit.',
    },
  },
};
