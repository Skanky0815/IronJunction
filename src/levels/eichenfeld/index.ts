import { branchYards } from '../network/branch-yards';
import { freightDemand } from '../network/timetable';
import { regionalLines } from '../network/regional';
import type { LevelData } from '../catalog';
import { sharedGreetings } from '../greetings';
import { regionalCrew } from '../voices';
import { settlement, frontage, sideStreets } from '../settlement';
import { store, ALL_DAY } from '../industry-kit';
import { passengerEngine, baggage, passengerOrder } from '../stock';
import { serviceLines } from '../network/service-lines';
import { throughTrains } from '../network/through-trains';
import { exchangeDefaults } from '../network/exchange';
import { layout, links } from './plan';
const yard = {
  ...exchangeDefaults,
  drop: 'G5',
  arrival: 'G2',
  pickup: 'G6',
  neck: 'gn',
  loadLabel: 'Kohlehandel',
  destination: 'falkenried' as const,
};
const loop = {
  head: ['kopf', 13],
  via: 'U2',
  neck: ['neck', 30],
  unloading: [
    ['k', 'P3'],
    ['j', 'P3'],
  ],
  headSwitches: [
    ['k', 'umw'],
    ['j', 'umo'],
  ],
  loopSwitches: [],
  returning: [
    ['k', 'P3'],
    ['j', 'P3'],
  ],
} as const;
const route = {
  origin: 'rosenburg',
  calls: ['eichenfeld'],
  destination: 'westhafen',
  sections: [600, 600],
  interval: 3600,
} as const;
const regional = regionalLines([
  {
    id: 'Eilbach',
    consist: 'bach',
    track: 'M1',
    head: 180,
    dwell: 120,
    direction: 'west',
    route: { ...route, numberBase: 1600, first: 28980 },
  },
  {
    id: 'Heide',
    consist: 'heide',
    track: 'M1',
    head: 260,
    dwell: 120,
    direction: 'west',
    route: { ...route, numberBase: 1700, first: 30780 },
  },
]);
const lots = [104, 146, 188, 252, 294, 336];
const roads = [
  [-72, -38, 550, -38, 550, -32, -72, -32],
  [217, -34, 223, -34, 223, -6, 217, -6],
  ...sideStreets(lots, -48, -36),
];
export const eichenfeld: LevelData = {
  id: 'eichenfeld',
  yard: branchYards.eichenfeld,
  neighbour: { tracks: 6, dwell: 480 },
  layout,
  links,
  voices: {
    ...regionalCrew,
    greetings: sharedGreetings,
    drivers: {
      et3: 'otto-krueger',
      'bach-lok': 'max-hoffmann',
      'heide-lok': 'ernst-vogel',
    },
  },
  timetable: {
    named: regional.named,
    passenger: {
      origin: 'kleinwalde',
      calls: ['eichenfeld'],
      destination: 'kleinwalde',
      numberBase: 1000,
      first: 29700,
      interval: 1800,
    },
    goods: {
      origin: 'falkenried',
      calls: ['eichenfeld'],
      destination: 'grossstadt',
      numberBase: 6800,
      demand: freightDemand,
      first: 31500,
      interval: 7200,
    },
  },
  timing: { direction: 'west', approach: 180, goods: 240 },
  stock: {
    through: {
      goods: {
        ...throughTrains.goods,
        pool: undefined,
        alternate: undefined,
        cars: yard.formation,
      },
    },
    lines: {
      passenger: { ...serviceLines.passenger, destination: 'Eichenfeld' },
      goods: {
        ...serviceLines.goods,
        consistId: 'goods',
        destination: 'Eichenfeld',
      },
    },
    primary: 'et3',
    platforms: [{ length: 220 }],
    serviceCondition: 100,
    coachCondition: 100,
    trains: [
      {
        id: 'c1',
        position: { edge: 'L', head: 48, status: 'Bereit' },
        units: [{ id: 'et3', engine: 'Preußische T 3', number: 'T 3 · 6219' }],
      },
      {
        id: 'personenzug',
        position: {
          edge: 'P3',
          marker: 'H-P3',
          direction: -1,
          status: 'Bereit zum Umsetzen',
        },
        units: [passengerEngine, baggage, ...passengerOrder],
      },
      ...regional.trains,
    ],
  },
  stockDisplays: [],
  map: {
    loadingHits: [{ id: 'kohle', inner: 2.7, outer: 7.5 }],
    terrain: {},
    interlockingBuildings: { Ef: { variant: 'compact' } },
    scenery: settlement({
      farmland: {
        fields: [
          [-80, 90, 195, 90, 166, 200, -90, 182],
          [212, 90, 520, 90, 543, 204, 182, 200],
          [48, -70, 430, -70, 452, -190, 25, -178],
        ],
        roads: roads.map((coords) => [coords, 0.008]),
        drives: [],
      },
      blocks: [
        {
          paving: [
            [220, -24, 62, 16],
            [142, 76, 170, 13],
          ],
        },
        {
          houses: frontage(lots, -50, [
            'farm',
            'double-rear',
            'bakery',
            'croft',
            'double-rear',
            'farm',
          ]),
        },
        { trees: { count: 38, x: 22, step: 11, y: 86, scale: 1.04, wave: 2 } },
        {
          trees: {
            count: 30,
            x: 46,
            step: 12,
            y: -24,
            gap: [220, 36],
            scale: 0.87,
          },
        },
        { houses: [['shed', 173, 77, Math.PI]] },
      ],
    }),
    objects: [{ kind: 'station', size: 'small', site: { x: 220, y: -14 } }],
    platforms: ['M1', 'P3'].map((track, i) => ({
      tracks: [track],
      surface: 'gravel',
      center: { x: 220, y: i ? 10.2 : -3.8 },
      segments: 22,
      furniture: [
        { kind: 'lamp', offsets: [10, 70, 150, 210], dy: 0 },
        { kind: 'bench', offsets: [50, 170], dy: 0 },
      ],
    })),
  },
  camera: {
    fit: { point: { x: 220, y: 18 } },
    overview: { point: { x: 220, y: 18 }, scale: 5 },
    boxes: ['Ef'],
    keys: { Ef: '2' },
  },
  station: {
    id: 'ef',
    name: 'Eichenfeld',
    trackIds: ['M1', 'P3'],
    freightTrackIds: [],
    navigation: { sections: [], firstIndustry: 'L' },
  },
  message: 'Eichenfeld · Hauptbahn und Nebenbahn',
  interlockingMode: 'automatic',
  paused: true,
  kind: 'Anschlussbahnhof',
  menu: {
    order: 5,
    unfinished: true,
    title: 'Eichenfeld · Anschlussbahnhof',
    description:
      'Halte Gleis 1 für beide Linien frei. Auf Gleis 3 setzt die Lok um. Stelle Kohlewagen auf G6 bereit.',
    region: 'preussen',
    connections: 'Rosenburg, Westhafen, Kleinwalde, Falkenried, Großstadt',
    complexity: 'Mittel',
  },
  loading: {
    L: {
      plate: 'Kohlehandel',
      loadingCrew: true,
      bounds: { kind: 'end', from: 130, to: 245 },
      hint: 'zum Kohlehandel',
    },
  },
  sites: [
    {
      id: 'kohle',
      name: 'Kohlehandel',
      siding: 'L',
      external: false,
      contact: 'fritz-kroll',
      loadingSide: 1,
      workGangs: 2,
      stores: [store('Kohle', 'output', [80, 60, 0, 0])],
      recipes: [],
      hours: ALL_DAY,
      loading: ALL_DAY,
    },
    {
      id: yard.destination,
      name: 'Falkenried',
      external: true,
      siding: null,
      collectionTrack: yard.pickup,
      stores: [store('Kohle', 'input', [120, 0, 30, 70])],
      recipes: [],
      hours: ALL_DAY,
      loading: ALL_DAY,
    },
  ],
  freight: {
    initial: [],
    demand: 'stock',
    assignment: 'both',
    interval: 60,
    local: [],
    parked: true,
    startProduction: true,
    report: [],
  },
  duties: [
    ...regional.duties,
    {
      kind: 'turn',
      service: 'passenger',
      consist: 'personenzug',
      track: 'P3',
      dwell: 120,
      slots: 2,
      loop,
    },
    { kind: 'exchange', service: 'goods', yard },
  ],
  depot: null,
  shunting: { extra: ['G2', 'G5', 'G6'], pullOut: [] },
  interlocking: {
    ends: ['G2', 'G5', 'G6'],
    numbering: { Ef: 'identifier' },
    columns: ['M1', 'P3', 'G2', 'G5', 'G6'],
    short: {
      mw: 'Westhafen',
      me: 'Rosenburg',
      be: 'Kleinwalde',
      gw: 'Großstadt',
      ge: 'Falkenried',
    },
  },
};
