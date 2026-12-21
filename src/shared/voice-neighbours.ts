import type { LineTable } from './voice-types';

export const NEIGHBOUR_LINES: LineTable = {
  'station-full': {
    'friedrich-lehmann': {
      standard: (v) =>
        `Hier ${v.neighbour}. Für ${v.train} habe ich gerade kein Gleis frei. Ich melde mich, sobald Platz ist.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Für ${v.train} hab ick grad keen Gleis frei. Ick meld mir, sobald Platz is.`,
    },
    'gustav-martens': {
      standard: (v) =>
        `${v.neighbour}. Hier ist gerade alles voll, bis runter zum Kai. Halt mir ${v.train} noch zurück. Ich gebe dir Bescheid.`,
      falkenried: (v) =>
        `${v.neighbour}. Hier is grad allet voll, bis runter zum Kai. Halt mir ${v.train} noch zurück. Ick sach dir Bescheid.`,
    },
    '*': {
      standard: (v) =>
        `Hier ${v.neighbour}. Alle Gleise belegt. Ich melde mich wegen ${v.train}.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Allet voll. Ick meld mir wegen ${v.train}.`,
    },
  },
  'line-busy': {
    'friedrich-lehmann': {
      standard: (v) =>
        `Hier ${v.neighbour}. Die Strecke ist noch nicht frei. Bitte behalte ${v.train} bei dir, bis ich mich melde.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Die Strecke is noch nich frei. Behalt ${v.train} bitte bei dir, bis ick mir melde.`,
    },
    'gustav-martens': {
      standard: (v) =>
        `${v.neighbour}. Die Strecke ist noch dicht. Lass ${v.train} stehen, ich gebe dir Bescheid.`,
      falkenried: (v) =>
        `${v.neighbour}. Strecke is noch dicht. Lass ${v.train} stehn, ick sach dir Bescheid.`,
    },
    '*': {
      standard: (v) =>
        `Hier ${v.neighbour}. Die Strecke ist noch nicht frei für ${v.train}.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Die Strecke is noch nich frei für ${v.train}.`,
    },
  },
  'train-accepted': {
    'friedrich-lehmann': {
      standard: (v) =>
        `Hier ${v.neighbour}. Ich nehme ${v.train} an und halte ein Gleis frei.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Ick nehm ${v.train} an und halt dir ein Gleis frei.`,
    },
    'gustav-martens': {
      standard: (v) =>
        `${v.neighbour}. Für ${v.train} ist Platz am Hafen. Ich nehme ihn an.`,
      falkenried: (v) =>
        `${v.neighbour}. Für ${v.train} is Platz am Kai. Den nehm ick dir ab.`,
    },
    '*': {
      standard: (v) => `Hier ${v.neighbour}. Ich nehme ${v.train} an.`,
      falkenried: (v) => `Hier ${v.neighbour}. Ick nehm ${v.train} an.`,
    },
  },
  'train-offer': {
    'friedrich-lehmann': {
      standard: (v) =>
        `Hier ${v.neighbour}. Kann ich ${v.train} zu dir schicken?`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Kann ick den ${v.train} zu dir schicken?`,
    },
    'gustav-martens': {
      standard: (v) => `${v.neighbour}. Nimmst du ${v.train} ab?`,
      falkenried: (v) =>
        `${v.neighbour}. Nimmste ${v.train} ab? Der steht hier schon unter Dampf.`,
    },
    '*': {
      standard: (v) =>
        `Hier ${v.neighbour}. Kann ich ${v.train} zu dir schicken?`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Kann ick ${v.train} zu dir schicken?`,
    },
  },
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
        `Hier ${v.neighbour}. Ich schicke ${v.train}${v.via} in deine Richtung${v.eta}.`,
      falkenried: (v) =>
        `Hier ${v.neighbour}. Ick schick dir ${v.train}${v.via} rüber${v.eta}.`,
    },
    'gustav-martens': {
      standard: (v) =>
        `${v.neighbour}. ${v.train}${v.via} kommt zu dir${v.eta}.`,
      falkenried: (v) =>
        `${v.neighbour}. ${v.train}${v.via} kommt rüber${v.eta}. Hier is wieder wat los.`,
    },
    '*': {
      standard: (v) =>
        `Ich schicke ${v.train}${v.via} in deine Richtung${v.eta}.`,
      falkenried: (v) => `Ick schick dir ${v.train}${v.via} rüber${v.eta}.`,
    },
  },
};
