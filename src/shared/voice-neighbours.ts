import type { LineTable } from './voice-types';

export const NEIGHBOUR_LINES: LineTable = {
  'block-free': {
    'friedrich-lehmann': {
      standard: (v) =>
        `Hier ${v.neighbour}. Die ${v.route} ist wieder frei. Wollte nur, dass du Bescheid weißt.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Die ${v.route} is wieder frei. Wollt nur, dass de Bescheid weeßt.`,
    },
    'gustav-martens': {
      standard: (v) =>
        `${v.neighbour}. ${v.route} wieder frei. Hier am Kai ist es weniger übersichtlich.`,
      falkenried: (v) =>
        `${v.neighbour}. ${v.route} wieder frei. Hier am Kai is et weniger übersichtlich.`,
    },
    '*': {
      standard: (v) => `Hier ${v.neighbour}, ${v.route} wieder frei.`,
      falkenried: (v) =>
        `Hier is ${v.neighbour}. Die ${v.route} is wieder frei. Dit wollt ick gleich melden.`,
    },
  },
  'train-announce': {
    'friedrich-lehmann': {
      standard: (v) =>
        `Hier Lindenau. Ich schicke ${v.train}${v.via} in deine Richtung${v.eta}.`,
      falkenried: (v) =>
        `Hier Lindenau. Ick schick dir ${v.train}${v.via} rüber${v.eta}.`,
    },
    'gustav-martens': {
      standard: (v) => `Westhafen. ${v.train}${v.via} kommt zu dir${v.eta}.`,
      falkenried: (v) =>
        `Westhafen. ${v.train}${v.via} kommt rüber${v.eta}. Hier is wieder wat los.`,
    },
    '*': {
      standard: (v) =>
        `Ich schicke ${v.train}${v.via} in deine Richtung${v.eta}.`,
      falkenried: (v) => `Ick schick dir ${v.train}${v.via} rüber${v.eta}.`,
    },
  },
};
