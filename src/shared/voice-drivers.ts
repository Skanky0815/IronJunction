import type { Dialect, LineTable, Vars } from './voice-types';
import { countWord } from './voice-types';

function group(v: Vars, d: Dialect) {
  const n = Number(v.count);
  const kind =
    v.loaded === 'yes' ? 'vollen' : v.loaded === 'no' ? 'leeren' : '';
  const adjective = d === 'standard' && kind === 'vollen' ? 'beladenen' : kind;
  const label = adjective ? `${adjective} Wagen` : 'Wagen';
  if (n === 1) return `den ${label}`;
  const number = n === 2 && d === 'standard' ? 'beiden' : countWord(n, d);
  return `die ${number} ${label}`;
}

function first(v: Vars, d: Dialect) {
  if (v.first === 'drive')
    return d === 'standard'
      ? ` Zuerst fahre ich zu ${v.label}.`
      : ` Erst fahr ick nach ${v.label}.`;
  if (v.first !== 'couple' || !Number(v.count)) return '';
  const wagons = group(v, d);
  return d === 'standard'
    ? ` Zuerst hole ich ${wagons}.`
    : ` ${wagons[0].toUpperCase()}${wagons.slice(1)} hol ick zuerst.`;
}

const setTo = (v: Vars, d: Dialect) => {
  const straight = v.position === 'straight';
  return d === 'standard'
    ? ` Bitte auf ${straight ? 'gerade' : 'Abzweig'} stellen.`
    : ` Bitte uff ${straight ? 'jerade' : 'Abzweig'} stellen.`;
};

function setDown(v: Vars, d: Dialect) {
  const on = d === 'standard' ? 'auf' : 'uff';
  const where = v.track ? ` ${on} ${v.track}` : '';
  if (v.kind === 'express')
    return d === 'standard'
      ? `Hier ${v.train}. Der Expressgutwagen steht${where}.`
      : `Hier ${v.train}. Der Expressjutwagen steht${where}.`;
  const word = countWord(Number(v.count), d);
  const count = `${word[0].toUpperCase()}${word.slice(1)}`;
  return d === 'standard'
    ? `Hier ${v.train}. ${count} Wagen${where} abgesetzt.`
    : `Hier ${v.train}. ${count} Wagen${where} abjesetzt.`;
}

function parked(v: Vars, d: Dialect) {
  const word = countWord(Number(v.count), d);
  const count = `${word[0].toUpperCase()}${word.slice(1)}`;
  return d === 'standard'
    ? `${count} Wagen am ${v.site} zum ${v.action} abgestellt. Die Arbeit beginnt nach fünf Minuten.`
    : `${count} Wagen am ${v.site} zum ${v.action} abjestellt. In fünf Minuten jeht et los.`;
}

const goal = (v: Vars) => (v.goal ? `, Ziel: ${v.goal}` : '');
const permit = (v: Vars) =>
  `Zum Ausziehen hinter ${v.signal}: Erbitte Freigabe über ${v.marker}.`;

export const DRIVER_LINES: LineTable = {
  'shunt-start': {
    'otto-krueger': {
      standard: (v) =>
        `Ich fange jetzt mit dem Rangierauftrag an${v.plan}.${first(v, 'standard')}`,
      falkenried: (v) => `Ick fang jetzt an${v.plan}.${first(v, 'falkenried')}`,
    },
    '*': {
      standard: (v) => `Beginne mit dem Rangierauftrag${v.plan}.`,
      falkenried: (v) => `Fang jetzt an${v.plan}.`,
    },
  },
  'shunt-done': {
    'otto-krueger': {
      standard: (v) => `Alles erledigt${goal(v)}. Was steht als Nächstes an?`,
      falkenried: (v) => `Allet erledigt${goal(v)}. Wat steht als Nächstet an?`,
    },
    '*': {
      standard: (v) =>
        `Rangierauftrag erledigt${v.goal ? ` (Ziel: ${v.goal})` : ''}, warte auf Anweisungen.`,
      falkenried: (v) =>
        `Rangierauftrag erledigt${v.goal ? ` (Ziel: ${v.goal})` : ''}, wart auf Anweisungen.`,
    },
  },
  'shunt-route': {
    '*': {
      standard: (v) =>
        `${v.intro} Ich stehe an ${v.signal}${v.target ? ` und möchte nach ${v.target}` : ''}.`,
      falkenried: (v) =>
        `${v.intro} Ick steh an ${v.signal}${v.target ? ` und will nach ${v.target}` : ''}.`,
    },
  },
  'signal-halt': {
    'otto-krueger': {
      standard: (v) =>
        v.target
          ? `Stehe vor Signal ${v.signal}. Ich will nach ${v.target}.`
          : `Stehe vor Signal ${v.signal}. Das Ziel habe ich mir gemerkt.`,
      falkenried: (v) =>
        v.target
          ? `Steh vor Signal ${v.signal}. Ick will nach ${v.target}.`
          : `Steh vor Signal ${v.signal}. Dit Ziel hab ick mir jemerkt.`,
    },
    '*': {
      standard: (v) =>
        v.target
          ? `Stehe vor Signal ${v.signal}, will nach ${v.target}.`
          : `Stehe vor Signal ${v.signal}, Ziel bleibt vorgemerkt.`,
      falkenried: (v) =>
        v.target
          ? `Steh vor Signal ${v.signal}, will nach ${v.target}.`
          : `Steh vor Signal ${v.signal}, Ziel bleibt vorjemerkt.`,
    },
  },
  'pull-out-permit': {
    '*': {
      standard: (v) => `${permit(v)} Ich warte so lange.`,
      falkenried: (v) => `${permit(v)} Ick wart so lange.`,
    },
  },
  'transfer-signal': {
    '*': {
      standard: (v) =>
        `Stehe vor Signal ${v.signal} und warte auf deine Anweisungen.`,
      falkenried: (v) =>
        `Steh vor Signal ${v.signal} und wart auf deine Anweisungen.`,
    },
  },
  'transfer-track': {
    '*': {
      standard: (v) =>
        `Bin auf ${v.track} eingefahren und warte auf deine Anweisungen.`,
      falkenried: (v) =>
        `Bin auf ${v.track} einjefahren und wart auf deine Anweisungen.`,
    },
  },
  'switch-wrong': {
    '*': {
      standard: (v) =>
        `Ich komme nicht weiter, Weiche ${v.switch} liegt falsch.${setTo(v, 'standard')}`,
      falkenried: (v) =>
        `Ick komm nich weiter, Weiche ${v.switch} liegt noch falsch.${setTo(v, 'falkenried')}`,
    },
  },
  'wagons-parked': {
    '*': {
      standard: (v) => parked(v, 'standard'),
      falkenried: (v) => parked(v, 'falkenried'),
    },
  },
  'wagons-set-down': {
    '*': {
      standard: (v) => setDown(v, 'standard'),
      falkenried: (v) => setDown(v, 'falkenried'),
    },
  },
  'route-mismatch': {
    '*': {
      standard: (v) => {
        if (v.reason === 'length')
          return `Hier ${v.train}. Mein Zug ist zu lang für ${v.track}. Kannst du mir ein längeres Gleis stellen?`;
        if (v.reason === 'exit')
          return `Hier ${v.train}. Von ${v.track} komme ich nicht weiter in meine Richtung. Prüfst du bitte die Einfahrt?`;
        return `Ähm, hier ${v.train}. Ich soll in ${v.station} Fahrgäste aufnehmen, aber ${v.track} hat keinen Bahnsteig. Kannst du mir ein Bahnsteiggleis stellen?`;
      },
      falkenried: (v) => {
        if (v.reason === 'length')
          return `Hier ${v.train}. Für ${v.track} bin ick zu lang. Haste ein längeres Gleis für mich?`;
        if (v.reason === 'exit')
          return `Hier ${v.train}. Von ${v.track} komm ick nich weiter in meine Richtung. Prüfste bitte die Einfahrt?`;
        return `Ähm, hier ${v.train}. Ick soll in ${v.station} Leute mitnehmen, aber ${v.track} hat keen Bahnsteig. Stellste mir ein Bahnsteiggleis?`;
      },
    },
  },
  'missed-stop': {
    '*': {
      standard: (v) =>
        `Kein Bahnsteig an ${v.track}, planmäßiger Halt entfällt.`,
      falkenried: (v) =>
        `An ${v.track} is keen Bahnsteig, planmäßiger Halt entfällt. Tut ma leid.`,
    },
  },
  'waiting-for-train': {
    'otto-krueger': {
      standard: (v) =>
        `Hier Otto auf der ${v.own}. Ich warte noch auf den ${v.train}, bis er das Gleis geräumt hat.`,
      falkenried: (v) =>
        `Hier Otto auf der ${v.own}. Ick warte noch auf den ${v.train}. Der muss erst raus.`,
    },
    '*': {
      standard: (v) =>
        `Hier ${v.own}. Ich warte noch auf den ${v.train}, bis er das Gleis geräumt hat.`,
      falkenried: (v) =>
        `Hier ${v.own}. Ick warte noch auf den ${v.train}. Der muss erst raus.`,
    },
  },
};
