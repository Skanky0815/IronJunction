import { markings } from './markings';
import { terrain } from './terrain';
import { scenery } from './scenery';
import { objects } from './objects';
import { harbourDisplays } from './stock-displays';
import { HARBOUR_GREETINGS } from './greetings';
import { sharedGreetings } from '../greetings';
import { regionalCrew } from '../voices';
import { harbourTimetable } from '../network/timetable';
import { crossingServices } from '../network/line-slots';
import { PLATFORM_P1, X } from './layout';
import { diamonds, layout, platformWater } from './plan';
import { westhafenLinks } from '../network/rail-network';
import { westhafenLoading } from './loading';
import { throughTrains } from '../network/through-trains';
import { serviceLines } from '../network/service-lines';
import { passengerEngine, passengerOrder, baggage } from '../stock';
import type { LevelData } from '../catalog';
import { HARBOUR_SITES, WESTHAFEN_INDUSTRIES, FALKENRIED } from './industries';
import { depotIndustry } from '../industry-kit';
import { exchange } from '../network/exchange';
import { harbourTable, treatment } from '../depot';
const platforms = { west: 'p1', east: 'p2' };
const loop = {
  head: ['p3k', 13],
  via: 'u1',
  neck: ['p3neck', 30],
  unloading: [
    ['wu1', 'u1p4'],
    ['wp3', 'p3'],
  ],
  headSwitches: [
    ['wp3', 'u1p3'],
    ['wu1', 'u1p3'],
  ],
  loopSwitches: [['sa', 'u1o3']],
  returning: [
    ['wp3', 'p3'],
    ['sa', 'u1d'],
  ],
} as const;

import { yard, neighbour } from './yard';
export const westhafen: LevelData = {
  yard,
  id: 'westhafen',
  neighbour,
  voices: {
    ...regionalCrew,
    greetings: { ...sharedGreetings, ...HARBOUR_GREETINGS },
    drivers: {
      'hafen-t16': 'max-hoffmann',
      't11-01': 'max-hoffmann',
      'p8-01': 'ernst-vogel',
    },
  },
  timetable: harbourTimetable,
  counter: {
    services: crossingServices,
    platform: {
      track: 'p4',
      direction: 1,
      offset: 20,
      exit: 'east',
      lead: 180,
    },
  },
  stock: {
    through: {
      ...throughTrains,
      goods: {
        ...throughTrains.goods,
        pool: undefined,
        alternate: undefined,
        cars: exchange.formation,
      },
    },
    lines: {
      passenger: { ...serviceLines.passenger, destination: 'Westhafen' },
      express: {
        ...serviceLines.express,
        consistId: 'express',
        destination: 'Westhafen',
      },
      rapid: {
        ...serviceLines.rapid,
        consistId: 'rapid',
        destination: 'Westhafen',
      },
      special: {
        ...serviceLines.special,
        consistId: 'special',
        destination: 'Westhafen',
      },
      goods: {
        ...serviceLines.goods,
        consistId: 'goods',
        destination: 'Westhafen',
      },
    },
    primary: 'hafen-t16',
    platforms: [{ strip: 'Ib' }, { strip: 'IIb' }],
    serviceCondition: 100,
    coachCondition: 100,
    trains: [
      {
        id: 'personenzug',
        position: {
          edge: 'p3',
          marker: 'H-P3',
          direction: -1,
          status: 'Bereit zum Umsetzen',
        },
        units: [passengerEngine, baggage, ...passengerOrder],
      },
      {
        id: 'hafenlok',
        position: { edge: 'ha', head: 55, status: 'Bereit zum Rangieren' },
        units: [
          {
            id: 'hafen-t16',
            engine: 'Preußische T 16.1',
            number: 'T 16.1 · 8158',
          },
        ],
      },
      {
        id: 'offene',
        position: { edge: 'g1', head: 105, status: 'Bereit' },
        units: [
          { id: 'wagen-01', wagon: 'omk', number: 'Omk 60202' },
          { id: 'wagen-02', wagon: 'omk', number: 'Omk 60203' },
        ],
      },
      {
        id: 'fischwagen',
        position: { edge: 'k1', head: 90, status: 'Am Fischschuppen' },
        units: [{ id: 'hafen-nm', wagon: 'nm', number: 'Nm 60201' }],
      },
      {
        id: 'holz',
        position: { edge: 'f1', head: 55, status: 'Am Holzlager' },
        units: [{ id: 'hafen-sml', wagon: 'smlru', number: 'Sml (Ru) 60204' }],
      },
      {
        id: 'lebensmittel',
        position: {
          edge: 'f2',
          fromEnd: 80,
          status: 'Am Lebensmittelschuppen',
        },
        units: [
          { id: 'wagen-04', wagon: 'g', number: 'G 60205', brakeCab: true },
        ],
      },
      {
        id: 'fracht',
        position: { edge: 'l1', fromEnd: 75, status: 'Am Frachtkai' },
        units: [{ id: 'wagen-05', wagon: 'g', number: 'G 60206' }],
      },
    ],
  },
  stockDisplays: harbourDisplays,
  map: {
    cranes: [
      {
        kind: 'sand',
        id: 'sand',
        track: 'shed',
        offset: 82,
        fromEnd: true,
        label: 'Sandturm Bw',
        industry: 'bw',
      },
      {
        kind: 'water',
        id: 'depot',
        track: 'shed',
        offset: 53,
        fromEnd: true,
        label: 'Wasserkran Bw',
        apron: true,
      },
      {
        kind: 'coal',
        id: 'bw',
        track: 'shed',
        offset: 39,
        fromEnd: true,
        label: 'Bekohlung Bw',
        store: 'bw',
        focus: true,
        apron: true,
      },
      {
        kind: 'water',
        id: 'platform',
        track: platformWater.tracks[0],
        secondTrack: platformWater.tracks[1],
        offset: platformWater.distance,
      },
    ],
    terrain,
    markings,
    diamonds,
    interlockingBuildings: {
      Wo: { variant: 'bridge', angle: -Math.PI / 2 },
      Ww: { variant: 'compact' },
      Aw: { variant: 'compact' },
      Ao: { variant: 'compact' },
      Gw: { variant: 'compact' },
      Go: { variant: 'compact' },
    },
    objects,
    bed: {
      base: 'ballast',
      exceptions: [],
      transitions: {},
      limits: [
        { node: 'x2a', offset: -10, edges: ['p1wk', 'p2wk'] },
        {
          node: 'gh',
          turnoutEdge: 'gw',
          offset: -12,
          edges: ['gw', 'gx'],
          reverse: ['gx'],
        },
      ],
    },
    scenery,
    platforms: [
      {
        strip: 'Ia',
        surface: 'paved',
        westEnd: 'open',
        furniture: [{ kind: 'bench', offsets: [30], repeat: 40 }],
      },
      {
        strip: 'Ib',
        surface: 'paved',
        westEnd: 'open',
        furniture: [
          { kind: 'bench', offsets: [30], repeat: 40, angle: Math.PI },
        ],
      },
      {
        strip: 'IIb',
        surface: 'paved',
        westEnd: { segments: 3 },
        furniture: [
          { kind: 'lamp', offsets: [20, 60, 100] },
          { kind: 'bench', offsets: [28, 68, 108] },
        ],
      },
    ],
    loadingHits: HARBOUR_SITES.map((id) => ({
      id,
      inner: 2.7,
      outer: id === 'l1' ? 3.4 : 7.5,
    })),
  },
  camera: {
    fit: { point: { x: 85, y: 25 }, width: 215, minimum: 5 },
    depotSite: 'bw',
    boxes: ['Ww', 'Wo', 'Aw', 'Ao', 'Gw', 'Go'],
    keys: {
      bw: '4',
      Ww: '2',
      Wo: '3',
      Aw: '5',
      Ao: '6',
      Gw: '7',
      Go: '8',
      g4: '9',
    },
  },
  layout,
  station: {
    platforms: [
      {
        id: 'Ia',
        name: 'Bahnsteig Ia · P1',
        west: X.platformWest,
        east: 240,
        y: PLATFORM_P1 - 4,
      },
      {
        id: 'Ib',
        name: 'Bahnsteig Ib / IIa · P2 und P3',
        west: X.platformWest,
        east: 240,
        y: 12,
      },
      { id: 'IIb', name: 'Bahnsteig IIb', west: 20, east: 185, y: 29 },
    ],

    id: 'westhafen',
    name: 'Westhafen',
    navigation: {
      jumps: [
        { id: 'bw', label: 'Bw', edgeId: 'shed', distance: 162, scale: 3.8 },
      ],
    },
    trackIds: ['p1', 'p2', 'p3', 'p4'],
    freightTrackIds: [],
  },
  message: 'Westhafen · T 11 an P3, T 16.1 auf dem Ausziehgleis im Hafen.',
  timetableMessage:
    'Westhafen · Personenzüge enden auf P3. Die Hafenlok steht auf dem Ausziehgleis.',
  interlockingMode: 'automatic',
  paused: true,
  kind: 'Personenbahnhof und Hafenbahn',
  menu: {
    preview: 'westhafen.webp',
    order: 2,
    title: 'Westhafen · Hafenbahn',
    description:
      'Die T 11 setzt am Kopfbahnhof über U1 um. Halte die Durchgangsgleise frei und rangiere mit der T 16.1 am Kai.',
    region: 'preussen',
    connections: 'Großstadt, Rosenburg und Falkenried',
    complexity: 'Hoch',
  },
  links: westhafenLinks,
  loading: westhafenLoading,
  sites: [...WESTHAFEN_INDUSTRIES, depotIndustry(8), FALKENRIED],
  freight: {
    initial: [],
    demand: 'stock',
    assignment: 'both',
    interval: 60,
    local: ['g4', 'bw'],
    parked: true,
    startProduction: true,
    report: [],
  },
  timing: {
    direction: 'west',
    approach: 180,
    goods: 240,
  },
  duties: [
    {
      kind: 'turn',
      dwell: 120,
      slots: 2,
      service: 'passenger',
      consist: 'personenzug',
      track: 'p3',
      loop,
    },
    { kind: 'stop', service: 'express', ...platforms, dwell: 180 },
    { kind: 'stop', service: 'rapid', ...platforms, dwell: 180 },
    { kind: 'exchange', service: 'goods', yard: exchange },
    { kind: 'stop', service: 'special', ...platforms, dwell: 60 },
  ],
  depot: {
    service: treatment,
    table: harbourTable,
  },
  shunting: { extra: ['g1', 'g2', 'g3', 'g4', 'g5', 'g6'], pullOut: [] },
  interlocking: {
    numbering: { Wo: 'listed' },
    handLimits: { hz2: 1, bwz: 1, rw: 1 },
    names: {
      hz2: 'Hafen',
      bwz: 'Bw',
      rw: 'Reinigung',
      gx: 'GX West',
      ga: 'GA Ost',
      p5: 'Nebenstrecke',
      p5e: 'Falkenried',
      p5link: 'Anschluss P2',
      gw: 'GW West',
      gu: 'GU Ost',
      p3o: 'P3 Ost',
      p4curve: 'P4 Ost',
    },
    via: { ksR: 'EKW' },
    columns: [
      'p1',
      'p2',
      'p3',
      'p4',
      'g1',
      'g2',
      'g3',
      'g4',
      'g5',
      'g6',
      'r1',
      'r2',
      'r3',
    ],
  },
};
