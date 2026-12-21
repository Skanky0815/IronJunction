import { tutorial } from './tutorial';
import { trackGroup } from '../markings';
import { scenery } from './scenery';
import { source } from '../stock-displays';
import { greetings } from './greetings';
import { regionalCrew } from '../voices';
import { localMixed } from '../network/timetable';
import { layout } from './plan';
import { KLEINWALDE_AREAS } from '../industry-areas';
import type { Guide } from '../../simulation/level-services';
import { kleinwaldeLinks, KW_LINE } from '../network/rail-network';
import { kleinwaldeLoading } from './loading';
import { passengerEngine, coaches } from '../stock';
import type { LevelData } from '../catalog';
import { LINDENAU } from '../industry-kit';
import { KLEINWALDE_INDUSTRIES } from './industries';
export { KW_LINE };
export const branch = {
  arrival: localMixed.arrival,
  departure: localMixed.departure,
  track: '1 · Bahnsteig',
  inbound: 'PmG',
  outbound: 'T 11',
  tutorial: 'P',
  note: 'Personenzug mit Güterwagen · Die Abfahrt richtet sich nach dem Ende der Rangierarbeit und der Freigabe am Signal P.',
  area: 'kleinwalde-timetable',
  departureHint:
    'Die T 11 muss als Zugfahrt auf Gleis 1 Richtung Lindenau stehen.',
  direction: -1,
  engine: passengerEngine.id,
  platform: 'platform',
  signal: 'P',
  portal: KW_LINE,
  coaches: 2,
} satisfies Guide;

export const kleinwalde: LevelData = {
  id: 'kleinwalde',
  neighbour: { tracks: 1, dwell: 600 },
  voices: { ...regionalCrew, greetings, drivers: { 't11-01': 'max-hoffmann' } },
  timetable: { manual: localMixed },
  stock: {
    through: {},
    lines: {},
    primary: passengerEngine.id,
    platforms: [{ length: 70 }],
    serviceCondition: 100,
    coachCondition: 100,
    trains: [
      {
        id: 'c1',
        position: { edge: 'line', fromEnd: 850, status: 'Bereit zur Einfahrt' },
        mode: 'train',
        units: [
          passengerEngine,
          coaches[0],
          coaches[1],
          {
            id: 'wagen-04',
            wagon: 'g',
            number: 'G 41204',
            brakeCab: true,
            load: 8,
          },
          { id: 'wagen-05', wagon: 'g', number: 'G 41205' },
          {
            id: 'wagen-03',
            wagon: 'omk',
            number: 'Omk 41203',
            brakeCab: true,
            load: 10,
          },
        ],
      },
    ],
  },
  stockDisplays: [
    {
      id: 'kleinwalde',
      building: 'kleinwaldeBuilding',
      model: 'ramp',
      sources: [
        { slot: 'logs', ...source('kwLogs', 'Rundholz') },
        { slot: 'freight', ...source('kwRamp', 'Stückgut') },
        { slot: 'potatoes', ...source('kwRamp', 'Kartoffeln') },
        { slot: 'grain', ...source('kwRamp', 'Getreidesäcke') },
        { slot: 'coal', ...source('kwCoal', 'Kohle') },
      ],
    },
  ],
  map: {
    terrain: {},
    interlockingBuildings: { Kwf: { variant: 'compact' } },
    markings: {
      tracks: [
        ...trackGroup('station', 'platform', 'loop', 'head'),
        { id: 'loading', group: 'station', fraction: 0.2 },
      ],
    },
    scenery,
    bed: { base: 'sand', exceptions: ['line'], transitions: { line: 'end' } },
    yardFills: [
      [
        { x: 300, y: 1 },
        { x: 374, y: 1 },
        { x: 365, y: 16 },
        { x: 300, y: 16 },
      ],
      [
        { x: 285, y: 16 },
        { x: 350, y: 16 },
        { x: 350, y: 26 },
        { x: 285, y: 24 },
      ],
    ],
    objects: [
      { kind: 'station', size: 'small', site: { x: 270, y: -13 } },
      {
        kind: 'ramp',
        id: 'kleinwalde',
        track: 'kwRamp',
        timber: {
          track: 'loading',
          offset: 2.1,
          depth: 6,
          piles: [
            { x: 5, y: 1.7, rows: 3, halfLength: 4 },
            { x: 11.5, y: 1.7, rows: 2, halfLength: 1.8 },
            { x: 7, y: 4.4, rows: 2, halfLength: 3 },
            { x: 12.5, y: 4.4, rows: 2, halfLength: 2 },
          ],
        },
        bunker: { track: 'kwCoal', offset: 1.4, inset: 1 },
      },
    ],
    platforms: [
      {
        tracks: ['platform'],
        surface: 'gravel',
        center: { x: 270, y: -3.8 },
        segments: 7,
        furniture: [
          { kind: 'lamp', offsets: [10, 60], dy: -1 },
          { kind: 'bench', offsets: [20, 50], dy: -1 },
        ],
      },
    ],
  },
  camera: {
    rotation: 0,
    approach: {
      edge: 'line',
      span: 230,
      inset: 20,
      limit: 400,
      start: -40,
      transition: 140,
      margin: 124,
      extraMargin: 42,
      shift: 34,
      extraShift: 40,
    },
    fit: { point: { x: 270, y: -8 } },
    start: { edge: 'line', fromEnd: 830, span: 175 },
    overview: { point: { x: 270, y: 3 }, scale: 5 },
    boxes: ['Kwf'],
    areas: KLEINWALDE_AREAS,
    keys: { Kwf: '2', kwRamp: '7', kwCoal: '8', kwLogs: '9' },
  },
  layout,
  station: {
    id: 'kw',
    name: 'Kleinwalde',
    trackIds: ['platform', 'line'],
    freightTrackIds: [],
    navigation: {
      sections: [],
      firstIndustry: 'kwRamp',
    },
  },
  message: 'Kleinwalde · PmG vor Vorsignal Va.',
  interlockingMode: 'manual',
  paused: true,
  kind: 'Endbahnhof',
  menu: {
    preview: 'kleinwalde.webp',
    order: 0,
    tutorial: { id: 'albrecht', label: 'Tutorial starten' },
    startLabel: 'Freie Übung starten',
    title: 'Kleinwalde · Endbahnhof',
    description:
      'Setze die T 11 um und stelle die Güterwagen an den Ladeplätzen zu. Im Tutorial begleitet dich Albrecht von Hagen von der Einfahrt bis zur Abfahrt.',
    region: 'preussen',
    connections: 'Laderampe, Ladestraße, Holzplatz',
    complexity: 'Niedrig',
  },
  links: kleinwaldeLinks,
  loading: kleinwaldeLoading,
  sites: KLEINWALDE_INDUSTRIES,
  partners: [LINDENAU],
  freight: {
    initial: [
      {
        site: 'kwRamp',
        neighbour: 'lindenau',
        commodity: 'Stückgut',
        wagons: ['wagen-04'],
      },
      {
        site: 'kwCoal',
        neighbour: 'lindenau',
        commodity: 'Kohle',
        wagons: ['wagen-03'],
      },
      {
        site: 'kwRamp',
        neighbour: 'lindenau',
        commodity: 'Getreidesäcke',
        amount: 8,
      },
      {
        site: 'kwRamp',
        neighbour: 'lindenau',
        commodity: 'Kartoffeln',
        amount: 8,
      },
      {
        site: 'kwLogs',
        neighbour: 'lindenau',
        commodity: 'Rundholz',
        amount: 12,
      },
    ],
    demand: 'manifest',
    assignment: 'automatic',
    interval: 1,
    local: [],
    parked: false,
    startProduction: true,
    collectionHint: 'Wagen für die Rückfahrt abholen.',
    deliveryClearance: { kwCoal: 1, loading: 1, kwRamp: 1 },
    placement: {
      kwCoal: 'an die Ladestraße zwischen Holzplatz und Rampe stellen.',
      loading: 'zwischen die Grenzsteine stellen.',
      kwRamp: 'vollständig an die Rampenkante stellen.',
    },
    shortage: {
      Rundholz:
        'Nach dem Entladen den offenen Kohlewagen zum Holzplatz ziehen.',
      Kartoffeln:
        'Der gedeckte Wagen übernimmt die Kartoffeln nach der Stückgutentladung.',
    },
    report: ['loading', 'kwRamp'],
  },
  tutorial,
  duties: [{ kind: 'manual', guide: branch }],
  depot: null,
  shunting: { extra: ['loop'], pullOut: ['Ra-Kw', 'Sh-head'] },
  interlocking: {
    numbering: { Kwf: 'identifier' },
    columns: ['platform'],
    short: { line: 'Lindenau' },
  },
};
