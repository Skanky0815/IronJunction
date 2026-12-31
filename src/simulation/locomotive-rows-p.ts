import { VIIIV1, XIIH2 } from '../shared/s3-geometry';
import { P8_LENGTH } from '../shared/p8-geometry';
import type { LocomotiveRow } from './locomotive-rows';

// prettier-ignore
export const personenzugRows: LocomotiveRow[] = [
  { key: "p1", short: "P 1", serial: "2101", tender: true, axles: "1B n2", since: 1873, afterPeriod: false, length: 14.776, weight: 68.0, power: 290, maxSpeed: 70, tractiveEffort: null, coal: 4.0, water: 10.5, built: 102, use: "Personenzüge auf Haupt- und Nebenbahnen", info: "Ältere zweifach gekuppelte Personenzuglok aus der Zeit vor der Normalisierung. Um 1900 bereits in Nebendienste verdrängt.", assumed: ["Dienstmasse", "Leistung"], source: "https://de.wikipedia.org/wiki/Preußische_P_1" },
  { key: "p2", short: "P 2", serial: "1501", tender: true, axles: "1B n2", since: 1877, afterPeriod: false, length: 14.823, weight: 68.0, power: 300, maxSpeed: 80, tractiveEffort: null, coal: 5.0, water: 10.5, built: 242, use: "Personenzüge im Flachland", info: "Normalbauart nach Musterblatt M 15/16 mit Innen- bzw. Außensteuerung. Vorläufer der P 3.1.", assumed: ["Dienstmasse", "Höchstgeschwindigkeit", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_P_2" },
  { key: "p31", short: "P 3.1", serial: "1601", tender: true, axles: "1B n2", since: 1884, afterPeriod: false, length: 14.892, weight: 72.0, power: 400, maxSpeed: 90, tractiveEffort: null, coal: 4.0, water: 12.0, built: 685, use: "Personenzüge im Flachland", info: "Meistgebaute preußische Personenzuglok der 1880er und 1890er Jahre nach Musterblatt M III-1. Auch vor leichten Schnellzügen eingesetzt.", assumed: ["Dienstmasse"], source: "https://de.wikipedia.org/wiki/Preußische_P_3.1" },
  { key: "p32", short: "P 3.2", serial: "1731", tender: true, axles: "1B n2v", since: 1887, afterPeriod: false, length: 15.218, weight: 73.0, power: 420, maxSpeed: 90, tractiveEffort: null, coal: 5.0, water: 10.5, built: 140, use: "Personenzüge im Flachland", info: "Verbundvariante der P 3.1 mit Zweizylinder-Verbundtriebwerk nach von Borries.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_P_3" },
  { key: "p41", short: "P 4.1", serial: "1827", tender: true, axles: "2'B n2", since: 1893, afterPeriod: false, length: 16.411, weight: 85.6, power: 420, maxSpeed: 90, tractiveEffort: 56.9, coal: 5.0, water: 15.0, built: 428, use: "Personenzüge, auch leichte Schnellzüge", info: "Personenzuglok mit vorderem Drehgestell, eng verwandt mit der S 2, aber mit kleineren Treibrädern. Werte der Bauart Hannover.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_P_4.1" },
  { key: "p42", short: "P 4.2", serial: "1903", tender: true, axles: "2'B n2v", since: 1898, afterPeriod: false, length: 17.611, weight: 91.4, power: 427, maxSpeed: 90, tractiveEffort: null, coal: 5.0, water: 16.0, built: 707, use: "Personenzüge, auch leichte Schnellzüge", info: "Verbundvariante der P 4.1 und verbreitetste preußische 2'B-Personenzuglok. Viele Exemplare blieben bis in die 1920er Jahre im Dienst.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_P_4.2" },
  { key: "p6", short: "P 6", serial: "2107", tender: true, axles: "1'C h2", since: 1902, afterPeriod: false, length: 17.608, weight: 99.3, power: 755, maxSpeed: 90, tractiveEffort: null, coal: 5.0, water: 16.0, built: 272, use: "Personen- und Eilgüterzüge im Hügelland", info: "Heißdampf-Personenzuglok mit drei Kuppelachsen für schwere Personenzüge. Wegen unruhigen Laufs bald von der P 8 abgelöst.", assumed: ["Dienstmasse", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_P_6" },
  { key: "p7", short: "P 7", serial: "2108", tender: true, axles: "2'C n4v", since: 1899, afterPeriod: false, length: 18.05, weight: 102.8, power: 700, maxSpeed: 90, tractiveEffort: null, coal: 5.0, water: 16.0, built: 18, use: "schwere Personenzüge im Hügelland", info: "Vierzylinder-Verbundlok Bauart Grafenstaden, eine der ersten 2'C-Loks in Preußen. Nur in kleiner Stückzahl beschafft.", assumed: ["Dienstmasse", "Leistung", "Vorräte"], source: "https://de.wikipedia.org/wiki/Preußische_P_7" },
  { key: "p8", short: "P 8", serial: "2401", tender: true, axles: "2'C h2", since: 1906, afterPeriod: false, length: P8_LENGTH, weight: 129.7, power: 868, maxSpeed: 100, tractiveEffort: 113, coal: 7.0, water: 21.5, built: 3438, use: "Personenzüge und Eilzüge auf allen Strecken", info: "Meistgebaute preußische Personenzuglok, robust und vielseitig. Sie fuhr Personen-, Eil- und auch Schnellzüge.", assumed: ["Länge über Puffer (Grafikmodell)"], source: "https://de.wikipedia.org/wiki/Preußische_P_8" },
  { key: "p10", short: "P 10", serial: "2109", tender: true, axles: "1'D1' h3", since: 1922, afterPeriod: true, length: 22.89, weight: 175.5, power: 1192, maxSpeed: 110, tractiveEffort: 169, coal: 7.0, water: 31.5, built: 260, use: "schwere Schnellzüge im Mittelgebirge", info: "Drillingslok mit vier Kuppelachsen, noch nach preußischen Grundsätzen entworfen, aber erst ab 1922 für die Reichsbahn gebaut.", assumed: [], source: "https://de.wikipedia.org/wiki/DR-Baureihe_39" },
];

const passenger = personenzugRows.find((r) => r.key === 'p42')!;
export const passengerRows: [LocomotiveRow, 'mecklenburg' | 'oldenburg'][] = [
  [
    {
      ...passenger,
      key: 'p42m',
      short: 'VII',
      serial: '204',
      since: 1903,
      built: 31,
    },
    'mecklenburg',
  ],
  [
    {
      ...passenger,
      key: 'p42o',
      serial: '175',
      since: 1907,
      built: 8,
      water: 20,
      weight: 95.4,
      assumed: ['Dienstmasse', 'Tender', 'Länge über Puffer', 'Vorräte'],
      source: 'https://de.wikipedia.org/wiki/Oldenburgische_P_4.2',
    },
    'oldenburg',
  ],
];

export const rollwagen: LocomotiveRow = {
  key: 'xiih2',
  short: 'XII H2',
  serial: '651',
  tender: true,
  axles: '2′C h2',
  since: 1910,
  afterPeriod: false,
  length: XIIH2.half * 2,
  weight: 111,
  power: 956,
  maxSpeed: 80,
  tractiveEffort: 95.6,
  coal: 5,
  water: 16,
  built: 169,
  use: 'Personenzüge im Hügelland',
  info: 'Sächsischer Rollwagen der ersten Lieferung mit zweiachsigen Tenderdrehgestellen.',
  assumed: ['Dienstmasse', 'Länge über Puffer'],
  source: 'https://dingler.bbaw.de/articles/ar326055.html',
};

const hartmann: LocomotiveRow = {
  key: 'viiiv1',
  short: 'VIII V1',
  serial: '146',
  tender: true,
  axles: '2′B n2v',
  since: 1896,
  afterPeriod: false,
  length: VIIIV1.length,
  weight: 91,
  power: 500,
  maxSpeed: 85,
  tractiveEffort: null,
  coal: 5,
  water: 15,
  built: 32,
  use: 'Schnell- und Eilzüge',
  info: 'Zweizylinder-Verbundlok von Hartmann mit dreiachsigem Tender.',
  assumed: ['Dienstmasse', 'Leistung', 'Vorräte'],
  source: 'https://de.wikipedia.org/wiki/Sächsische_VIII_V_1',
};
const xiht: LocomotiveRow = {
  key: 'xiht',
  short: 'XI HT',
  serial: '2001',
  tender: false,
  axles: 'E h2t',
  since: 1908,
  afterPeriod: false,
  length: 12.2,
  weight: 77.3,
  power: 633,
  maxSpeed: 45,
  tractiveEffort: null,
  coal: 3,
  water: 8,
  built: 18,
  use: 'Schwere Güterzüge und Steigungen',
  info: 'Fünffach gekuppelte Hartmann-Tenderlok der ersten Serie von 1908/09.',
  assumed: ['Vorräte'],
  source: 'https://de.wikipedia.org/wiki/Sächsische_XI_HT',
};
const svt: LocomotiveRow = {
  key: 'svt',
  short: 'V T',
  serial: '616',
  tender: false,
  axles: 'C n2t',
  since: 1878,
  afterPeriod: false,
  length: 9.276,
  weight: 40.6,
  power: 260,
  maxSpeed: 40,
  tractiveEffort: 52,
  coal: 1.5,
  water: 5,
  built: 30,
  use: 'Leichte Güterzüge und Rangieren',
  info: 'Hartmann-Tenderlok Berggeist der frühen Bauform.',
  assumed: ['Leistung', 'Vorräte', 'Zugkraft'],
  source: 'https://www.loco-info.com/locomotive/14642?lng=de&t=',
};
export const saxonRows = [hartmann, rollwagen, xiht, svt];
