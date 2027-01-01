import type { LocomotiveRow } from './locomotive-rows';
import { schnellzugRows } from './locomotive-rows-s';
const base = schnellzugRows.find((r) => r.key === 's101')!;
export const elsassCompounds: [LocomotiveRow, 'elsass'][] = [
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
