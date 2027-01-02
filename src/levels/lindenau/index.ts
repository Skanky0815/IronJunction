import { PLACES } from '../regions/falkenried/places';
import { regionalLines } from '../network/regional';
import { forestUnits } from '../network/branch-passenger';
import type { LevelData } from '../catalog';
import { store, ALL_DAY } from '../industry-kit';
import { settlement, frontage, sideStreets } from '../settlement';
import { sharedGreetings } from '../greetings';
import { regionalCrew } from '../voices';
import { lindenauLines } from '../network/timetable';
import { serviceLines } from '../network/service-lines';
import { layout, links } from './plan';
const lots = [70, 103, 140, 191, 228, 270];
const houses = [
  'farm',
  'croft',
  'bakery',
  'croft',
  'double-rear',
  'farm',
] as const;
const lanes = [
  [-50, -35, 420, -35, 420, -29, -50, -29],
  [162, -30, 168, -30, 168, -6, 162, -6],
  ...sideStreets(lots, -48, -34),
];
const lines = [
  {
    id: 'Talbahn',
    consist: 'tal',
    head: 180,
    track: 'L1',
    direction: 'west' as const,
    route: lindenauLines.valley,
    dwell: 90,
  },
  {
    id: 'Waldbahn',
    units: forestUnits,
    consist: 'wald',
    head: 180,
    track: 'L2',
    direction: 'west' as const,
    route: lindenauLines.forest,
    dwell: 120,
  },
];
const regional = regionalLines(lines);
import { yard } from './yard';
export const lindenau: LevelData = {
  yard,
  id: 'lindenau',
  neighbour: {
    tracks: 3,
    dwell: 600,
    reserves: {
      falkenried: [
        { track: 'L5', key: 'omk', number: 60301 },
        { track: 'L4', key: 'smlru', number: 60302 },
        { track: 'L4', key: 'g', number: 60303 },
      ],
    },
  },
  layout,
  links,
  voices: {
    ...regionalCrew,
    greetings: sharedGreetings,
    drivers: {
      lt3: 'otto-krueger',
      'tal-lok': 'max-hoffmann',
      'wald-lok': 'ernst-vogel',
    },
  },
  timetable: { named: regional.named },
  timing: { direction: 'west', approach: 200, goods: 200 },
  stock: {
    through: {},
    lines: {
      passenger: { ...serviceLines.passenger, destination: 'Lindenau' },
    },
    primary: 'lt3',
    platforms: [{ length: 160 }],
    serviceCondition: 100,
    coachCondition: 100,
    trains: [
      {
        id: 'c1',
        position: { edge: 'L3', head: 88, status: 'Bereit' },
        units: [{ id: 'lt3', engine: 'Preußische T 3', number: 'T 3 · 6214' }],
      },
      {
        id: 'holz',
        position: { edge: 'L3', head: 57, status: 'Bereit' },
        units: [{ id: 'holz-01', wagon: 'omk', number: 'Omk 46101' }],
      },
      ...regional.trains,
    ],
  },
  stockDisplays: [],
  map: {
    loadingHits: [{ id: 'holzplatz', inner: 2.7, outer: 7.5 }],
    terrain: {},
    interlockingBuildings: { Lf: { variant: 'compact' } },
    scenery: settlement({
      farmland: {
        fields: [
          [-80, 56, 94, 56, 87, 185, -95, 180],
          [105, 56, 311, 56, 340, 185, 98, 185],
          [38, -66, 287, -66, 294, -184, 22, -165],
        ],
        roads: lanes.map((coords) => [coords, 0.008]),
        drives: [],
      },
      blocks: [
        { houses: frontage(lots, -51, houses) },
        { houses: [['shed', 195, 44, Math.PI]] },
        {
          paving: [
            [165, -24, 42, 12],
            [232, 31, 35, 5],
          ],
        },
        {
          trees: {
            count: 34,
            x: 12,
            step: 11,
            y: -24,
            stagger: 3,
            gap: [165, 24],
            scale: 0.84,
          },
        },
        { trees: { count: 52, x: -42, step: 9, y: 57, wave: 4, scale: 1.1 } },
      ],
    }),
    objects: [{ kind: 'station', size: 'small', site: { x: 165, y: -14 } }],
    platforms: lines.map(({ track }, i) => ({
      tracks: [track],
      surface: 'gravel',
      center: { x: 165, y: i ? 15.8 : -3.8 },
      segments: 16,
      furniture: [
        { kind: 'lamp', offsets: [10, 80, 150], dy: 0 },
        { kind: 'bench', offsets: [40, 120], dy: 0 },
      ],
    })),
  },
  camera: {
    fit: { point: { x: 165, y: 3 } },
    overview: { point: { x: 165, y: 3 }, scale: 5 },
    boxes: ['Lf'],
    keys: { Lf: '2' },
  },
  station: {
    id: 'li',
    name: 'Lindenau',
    trackIds: ['L1', 'L2'],
    freightTrackIds: [],
    navigation: { sections: [], firstIndustry: 'L3' },
  },
  message: 'Lindenau · Talbahn und Waldbahn',
  interlockingMode: 'automatic',
  paused: true,
  kind: 'Abzweigbahnhof',
  menu: {
    order: 3,
    unfinished: true,
    title: 'Lindenau · Abzweigbahnhof',
    description:
      'Die Talbahn nach Falkenried und die Waldbahn nach Kleinwalde teilen sich die Strecke nach Rosenburg.',
    region: 'preussen',
    connections: 'Falkenried, Kleinwalde, Rosenburg',
    complexity: 'Niedrig',
  },
  loading: {
    L3: {
      plate: 'Holzplatz',
      loadingCrew: true,
      bounds: { kind: 'end', from: 4, to: 32 },
      hint: 'am Holzplatz',
    },
  },
  sites: [
    {
      id: 'holzplatz',
      name: 'Holzplatz',
      siding: 'L3',
      external: false,
      contact: 'hannes-brink',
      workGangs: 1,
      loadingSide: 1,
      stores: [store('Rundholz', 'output', [30, 20, 0, 0])],
      recipes: [],
      hours: ALL_DAY,
      loading: ALL_DAY,
    },
  ],
  partners: [
    {
      id: 'falkenried',
      name: 'Falkenried',
      contact: PLACES.falkenried.dispatcher,
      external: true,
      siding: null,
      stores: [store('Rundholz', 'input', [50, 0, 10, 20])],
      recipes: [],
      hours: ALL_DAY,
      loading: ALL_DAY,
    },
  ],
  freight: {
    initial: [
      {
        site: 'holzplatz',
        neighbour: 'falkenried',
        commodity: 'Rundholz',
        amount: 10,
      },
    ],
    demand: 'manifest',
    interval: 60,
    local: [],
    startProduction: false,
    report: [],
  },
  duties: regional.duties,
  depot: null,
  shunting: { extra: ['L4', 'L5'], pullOut: [] },
  interlocking: {
    numbering: { Lf: 'identifier' },
    columns: ['L1', 'L2'],
    short: {
      valleyWest: 'Falkenried',
      forestWest: 'Kleinwalde',
      eastLine: 'Rosenburg',
    },
  },
};
