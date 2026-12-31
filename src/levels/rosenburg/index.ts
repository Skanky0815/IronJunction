import { branchYards } from '../network/branch-yards';
import { regionalLines } from '../network/regional';
import { forestUnits } from '../network/branch-passenger';
import type { LevelData } from '../catalog';
import { sharedGreetings } from '../greetings';
import { regionalCrew } from '../voices';
import { settlement, frontage, sideStreets } from '../settlement';
import { store, ALL_DAY } from '../industry-kit';
import { harbourTimetable, lindenauLines } from '../network/timetable';
import { serviceLines } from '../network/service-lines';
import { throughTrains } from '../network/through-trains';
import { layout, links } from './plan';
const lots = [118, 158, 198, 238, 278, 318];
const streets = [
  [-120, -38, 600, -38, 600, -32, -120, -32],
  [217, -34, 223, -34, 223, -6, 217, -6],
  ...sideStreets(lots, -48, -36),
];
const regional = regionalLines([
  {
    id: 'Talbahn',
    consist: 'rtal',
    track: 'R2',
    head: 180,
    dwell: 120,
    direction: 'west',
    route: lindenauLines.valley,
  },
  {
    id: 'Waldbahn',
    units: forestUnits,
    consist: 'rwald',
    track: 'R2',
    head: 260,
    dwell: 120,
    direction: 'west',
    route: lindenauLines.forest,
  },
]);
const { express, rapid } = harbourTimetable;
export const rosenburg: LevelData = {
  id: 'rosenburg',
  yard: branchYards.rosenburg,
  neighbour: { tracks: 6, dwell: 480 },
  layout,
  links,
  voices: {
    ...regionalCrew,
    greetings: sharedGreetings,
    drivers: {
      rt3: 'otto-krueger',
      'rtal-lok': 'max-hoffmann',
      'rwald-lok': 'ernst-vogel',
    },
  },
  timetable: {
    express,
    rapid,
    named: regional.named,
  },
  timing: { direction: 'west', approach: 180, goods: 200 },
  stock: {
    through: { express: throughTrains.express, rapid: throughTrains.rapid },
    lines: {
      passenger: { ...serviceLines.passenger, destination: 'Rosenburg' },
      express: { ...serviceLines.express, destination: 'Rosenburg' },
      rapid: { ...serviceLines.rapid, destination: 'Rosenburg' },
    },
    primary: 'rt3',
    platforms: [{ length: 220 }],
    serviceCondition: 100,
    coachCondition: 100,
    trains: [
      {
        id: 'c1',
        position: { edge: 'R3', head: 208, status: 'Bereit' },
        units: [{ id: 'rt3', engine: 'Preußische T 3', number: 'T 3 · 6218' }],
      },
      {
        id: 'pakete',
        position: { edge: 'R3', head: 179, status: 'Bereit' },
        units: [{ id: 'rg01', wagon: 'g', number: 'G 45188' }],
      },
      ...regional.trains,
    ],
  },
  stockDisplays: [],
  map: {
    loadingHits: [{ id: 'rampe', inner: 2.7, outer: 7.5 }],
    terrain: {},
    interlockingBuildings: { Rf: { variant: 'compact' } },
    scenery: settlement({
      farmland: {
        fields: [
          [-60, 62, 146, 62, 128, 172, -80, 172],
          [161, 62, 462, 62, 440, 172, 140, 172],
          [68, -70, 400, -70, 397, -175, 59, -182],
        ],
        roads: streets.map((coords) => [coords, 0.008]),
        drives: [],
      },
      blocks: [
        {
          paving: [
            [220, -24, 62, 16],
            [270, 34, 70, 13],
          ],
        },
        {
          houses: frontage(lots, -50, [
            'croft',
            'double-rear',
            'bakery',
            'farm',
            'double-rear',
            'croft',
          ]),
        },
        { trees: { count: 36, x: 30, step: 11, y: 51, wave: 4, scale: 1.1 } },
        {
          trees: {
            count: 30,
            x: 46,
            step: 12,
            y: -24,
            gap: [220, 36],
            scale: 0.84,
          },
        },
        { houses: [['shed', 279, 37, Math.PI]] },
      ],
    }),
    objects: [{ kind: 'station', size: 'small', site: { x: 220, y: -14 } }],
    platforms: ['R1', 'R2'].map((track, i) => ({
      tracks: [track],
      surface: 'gravel',
      center: { x: 220, y: i ? 15.8 : -3.8 },
      segments: 22,
      furniture: [
        { kind: 'lamp', offsets: [10, 70, 150, 210], dy: 0 },
        { kind: 'bench', offsets: [50, 170], dy: 0 },
      ],
    })),
  },
  camera: {
    fit: { point: { x: 220, y: 3 } },
    overview: { point: { x: 220, y: 3 }, scale: 5 },
    boxes: ['Rf'],
    keys: { Rf: '2' },
  },
  station: {
    id: 'rb',
    name: 'Rosenburg',
    trackIds: ['R1', 'R2'],
    freightTrackIds: [],
    navigation: { sections: [], firstIndustry: 'R3' },
  },
  message: 'Rosenburg · Hauptbahn und Regionalbahn',
  interlockingMode: 'automatic',
  paused: true,
  kind: 'Umsteigebahnhof',
  menu: {
    order: 4,
    unfinished: true,
    title: 'Rosenburg · Umsteigebahnhof',
    description:
      'Halte die Hauptbahn nach Westhafen und den Anschluss nach Lindenau frei. Bediene die Güterrampe auf Gleis 3.',
    region: 'preussen',
    connections: 'Westhafen, Lindenau, Oststadt, Großstadt',
    complexity: 'Mittel',
  },
  loading: {
    R3: {
      plate: 'Güterrampe',
      loadingCrew: true,
      bounds: { kind: 'end', from: 6, to: 63 },
      hint: 'an die Güterrampe',
    },
  },
  sites: [
    {
      id: 'rampe',
      name: 'Güterrampe',
      siding: 'R3',
      external: false,
      contact: 'fritz-kroll',
      loadingSide: 1,
      workGangs: 2,
      stores: [store('Stückgut', 'output', [40, 18, 0, 0])],
      recipes: [],
      hours: ALL_DAY,
      loading: ALL_DAY,
    },
  ],
  partners: [
    {
      id: 'lindenau',
      name: 'Lindenau',
      external: true,
      siding: null,
      stores: [store('Stückgut', 'input', [40, 0, 10, 20])],
      recipes: [],
      hours: ALL_DAY,
      loading: ALL_DAY,
    },
  ],
  freight: {
    initial: [
      {
        site: 'rampe',
        neighbour: 'lindenau',
        commodity: 'Stückgut',
        amount: 8,
      },
    ],
    demand: 'manifest',
    assignment: 'automatic',
    interval: 60,
    local: [],
    parked: false,
    startProduction: false,
    report: [],
  },
  duties: [
    ...regional.duties,
    { kind: 'stop', service: 'express', west: 'R1', east: 'R1', dwell: 180 },
    { kind: 'stop', service: 'rapid', west: 'R1', east: 'R1', dwell: 180 },
  ],
  depot: null,
  shunting: { extra: [], pullOut: [] },
  interlocking: {
    numbering: { Rf: 'identifier' },
    columns: ['R1', 'R2'],
    short: { rw: 'Westhafen', sw: 'Lindenau', se: 'Großstadt', re: 'Oststadt' },
  },
};
