import type { LocomotiveRow } from './locomotive-rows';
import { schnellzugRows } from './locomotive-rows-s';
const base = schnellzugRows.find((r) => r.key === 's101')!;
export const elsassCompounds: [LocomotiveRow, 'elsass'][] = [
  [
    {
      key: 's5el',
      short: 'S 5',
      serial: '501',
      tender: true,
      axles: "2'B n4v",
      since: 1902,
      afterPeriod: false,
      length: 17.65,
      weight: 98.6,
      power: 599,
      maxSpeed: 100,
      tractiveEffort: null,
      coal: 5,
      water: 18,
      built: 54,
      use: 'leichte und mittelschwere Schnellzüge',
      info: 'Vierzylinder-Verbundlok der Bauart de Glehn mit getrenntem Antrieb der beiden Kuppelachsen.',
      assumed: ['Dienstmasse mit Tender', 'Länge über Puffer'],
      source: 'https://de.wikipedia.org/wiki/Elsaß-Lothringische_A_18',
    },
    'elsass',
  ],
  [
    {
      ...base,
      key: 's101b',
      short: 'S 10.1 von Borries',
      serial: '1105',
      since: 1914,
      built: 12,
      info: 'Die E.L. 1105 bis 1116 trieben mit allen vier Zylindern die erste Kuppelachse an.',
      assumed: [
        'Baujahr',
        'Dienstmasse',
        'Tenderbauart',
        'Leistung',
        'Zugkraft',
      ],
      source: 'https://loco-info.com/locomotive/12930?lng=de&t=',
    },
    'elsass',
  ],
  [
    {
      ...base,
      key: 's101el',
      serial: '1101',
      since: 1913,
      built: 5,
      info: 'Die E.L. beschaffte die Nummern 1101 bis 1104 und 1117 mit Vierzylinder-Verbundtriebwerk der Bauart de Glehn für schwere Schnellzüge.',
      assumed: ['Dienstmasse', 'Tenderbauart', 'Leistung'],
    },
    'elsass',
  ],
];
