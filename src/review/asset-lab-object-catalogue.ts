import { VEGETATION_VARIANTS } from '../rendering/vegetation-model';
import type { Definition } from './asset-lab-catalogue';
type Kind = NonNullable<Definition['object']>['type'];
const signalRows = [
  ['semaphore1', 'Hauptsignal · einflügelig'],
  ['semaphore2', 'Hauptsignal · zweiflügelig'],
  ['ground', 'Gleissperrsignal'],
  ['groundLow', 'Formsperrsignal · Zwerg'],
  ['groundMast', 'Formsperrsignal · Mast'],
  ['distant', 'Vorsignal'],
];
const markerRows = [
  ['clearance', 'Grenzzeichen · rund'],
  ['zoneStone', 'Ladezonenstein'],
  ['stop', 'Haltetafel'],
  ['shuntLimit', 'Rangierhalttafel'],
  ['bufferStop', 'Länderbahn-Prellbock · Haltscheibe'],
  ['bufferStopBare', 'Länderbahn-Prellbock · ohne Haltscheibe'],
];
const TRACK_ROWS = [
  ['straight', 'Gerade 20 m'],
  ['curve', 'Bogen R 200 m'],
  ['track3d-straight', '3D · Gerade 20 m'],
  ['track3d-curve', '3D · Bogen R 200 m'],
];
const TURNOUT_IDS = [
  'W01',
  'W02',
  'W03',
  'W04',
  'W05',
  'W06',
  'W08',
  'W09',
  'W12',
  'W13',
  'W18',
];
function rows(
  prefix: string,
  type: Kind,
  items: string[][],
  category: 'track' | 'nature' = 'track',
): Record<string, Definition> {
  return Object.fromEntries(
    items.map(([variant, label]) => [
      `${prefix}:${variant}`,
      {
        label: `${category === 'track' ? 'Gleis' : 'Natur'} · ${label}`,
        prefix: 'A',
        category,
        object: { type, variant },
      },
    ]),
  );
}
export function objectCatalogue(): Record<string, Definition> {
  return {
    ...sleeperCatalogue(),
    ...tailCatalogue(),
    ...rows('bed', 'bed', [
      ['sand', 'Sandbett · Bahnhof'],
      ['ballast', 'Schotterbett · leicht rostig'],
    ]),
    ...rows('signal', 'signal', signalRows),
    ...rows('marker', 'marker', markerRows),
    ...rows('track', 'track', TRACK_ROWS),
    ...rows(
      'turnout',
      'turnout',
      TURNOUT_IDS.map((id) => [id, `Weiche ${id}`]),
    ),
    ...rows('lantern', 'switch', [
      ['left', 'Weichenlaterne links'],
      ['right', 'Weichenlaterne rechts'],
      ['hand-left', 'Handweiche · Stellbock links'],
      ['hand-right', 'Handweiche · Stellbock rechts'],
    ]),
    ...natureCatalogue(),
  };
}
function natureCatalogue(): Record<string, Definition> {
  return Object.fromEntries(
    Object.entries(VEGETATION_VARIANTS).map(([variant, item]) => {
      const type: Kind = item.kind === 'forest' ? 'forest' : 'tree';
      return [
        `${type}:${variant}`,
        {
          label: `Natur · ${item.kind === 'forest' ? 'Mischwald' : item.label}`,
          prefix: 'A',
          category: 'nature',
          object: { type, variant },
        },
      ];
    }),
  );
}

function sleeperCatalogue(): Record<string, Definition> {
  return {
    ...rows('turnout', 'turnout', [
      ['study-left', 'Weichenprobe · links mit Doppelschwellen'],
      ['study-wye', 'Y-Weiche · symmetrische Außenbogenweiche'],
      ['study-right', 'Weichenprobe · rechts mit Doppelschwellen'],
      ['drive-covered', 'Mechanischer Weichenantrieb · Schutzkasten'],
      ['drive-open', 'Mechanischer Weichenantrieb · offen'],
      ['wire-route', 'Doppeldrahtzug · mit Umlenkung und Spannwerk'],
      ['wire-tensioner', 'Doppeldrahtzug · Einzelspannwerk'],
      ['wire-channel', 'Doppeldrahtzug · Schutzkanal mit Deckeln'],
      ['wire-duct', 'Doppeldrahtzug · flache Unterführung'],
      ['wire-underpass', 'Drahtzugunterführung · Gleisquerung mit Schotter'],
      ['wire-guide-bundle', 'Doppeldrahtzug · Gruppenführung (8 Leitungen)'],
      ['wire-guide', 'Doppeldrahtzug · Führungsrollen'],
      ['wire-corner', 'Doppeldrahtzug · Umlenkung mit Schutzkasten'],
      ['wire-corner-open', 'Doppeldrahtzug · Umlenkung offen'],
    ]),
    ...rows('sleeper', 'sleeper', [
      ['single', 'Holzschwelle · einzeln'],
      ['double', 'Holzschwelle · Doppelschwelle'],
      ['track-single', 'Schwellenprobe · Einzelschwellen'],
      ['track-double', 'Schwellenprobe · Doppelschwellenstoß'],
    ]),
  };
}

function tailCatalogue() {
  return rows('tail', 'tail', [
    ['upper', 'Zugschluss · Oberwagentafel · Tageszeichen'],
    ['disc', 'Zugschluss · runde Schlussscheibe'],
    ['g10-rear', 'Zugschluss · G10 hinten'],
    ['g10-front', 'Zugschluss · G10 vorn'],
    ['omk-rear', 'Zugschluss · Om hinten'],
    ['coach-rear', 'Zugschluss · Abteilwagen hinten'],
    ['pw3-rear', 'Zugschluss · Pw3 hinten'],
  ]);
}
