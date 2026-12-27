import { linkedStart } from './linked-start';
import { menu } from './menu';
import { dispatchDuties } from '../network/timetable';
import { PLATFORM_TRACK, PLATFORM_Y } from './platform-loop';
import { markings } from './markings';
import { terrain } from './landscape';
import { scenery } from './scenery';
import { objects, yards } from './objects';
import { source } from '../stock-displays';
import { greetings } from './greetings';
import { regionalCrew } from '../voices';
import { easternTimetable } from '../network/timetable';
import { passengerSet, transferSet } from '../stock';
import { parcelService } from '../network/express';
import { layout } from './plan';
import { INDUSTRY_AREAS, NEIGHBOUR_LABELS } from '../industry-areas';
import { falkenriedLinks } from '../network/rail-network';
import { falkenriedLoading } from './loading';
import { throughTrains } from '../network/through-trains';
import { serviceLines } from '../network/service-lines';
import type { LevelData } from '../catalog';
import { INDUSTRIES } from './industries';
import { straightShed } from '../depot';
import { crossingServices } from '../network/line-slots';

export const falkenried: LevelData = {
  id: 'falkenried',
  linkedStart,
  neighbour: { tracks: 3, dwell: 480 },
  voices: {
    ...regionalCrew,
    greetings,
    drivers: {
      'lok-01': 'otto-krueger',
      'g8-01': 'karl-wendt',
      't11-01': 'max-hoffmann',
      'p8-01': 'ernst-vogel',
    },
  },
  timetable: easternTimetable,
  counter: { services: crossingServices },
  stock: {
    passenger: passengerSet,
    transfer: transferSet,
    through: throughTrains,
    lines: serviceLines,
    passengerDestination: 'Westhafen',
    primary: 'lok-01',
    platforms: [
      { track: 'g0', overhang: 40 },
      { track: 'g1', overhang: 40 },
    ],
    serviceCondition: 98,
    coachCondition: 94,
    trains: [
      {
        id: 'c1',
        position: { edge: 'west', head: 160, status: 'Bereit' },
        fixedPosition: {
          edge: 'shed',
          fromEnd: 20,
          status: 'Bereit · Lokschuppen',
        },
        units: [
          {
            id: 'lok-01',
            engine: 'Preußische T 3',
            number: 'T 3 · 6101',
            fill: 0.5,
            condition: 98,
          },
        ],
      },
      {
        id: 'c2',
        position: { edge: 'g2', head: 235, status: 'Abgestellt' },
        units: [
          { id: 'wagen-01', wagon: 'omk', number: 'Om 41201', condition: 97 },
          {
            id: 'wagen-02',
            wagon: 'omk',
            number: 'Om 41202',
            condition: 96,
            administration: 'bayern',
          },
          {
            id: 'wagen-03',
            wagon: 'omk',
            number: 'Om 41203',
            condition: 95,
            administration: 'baden',
            brakeCab: true,
          },
        ],
      },
      {
        id: 'c3',
        position: { edge: 'g3', head: 350, status: 'Abgestellt' },
        units: [
          {
            id: 'wagen-04',
            wagon: 'g',
            number: 'G 41204',
            condition: 94,
            brakeCab: true,
            load: 8,
          },
          {
            id: 'wagen-05',
            wagon: 'g',
            number: 'G 41205',
            condition: 93,
            administration: 'sachsen',
            load: 8,
          },
          {
            id: 'wagen-06',
            wagon: 'g',
            number: 'G 41206',
            condition: 92,
            brakeCab: true,
            load: 8,
          },
        ],
      },
    ],
  },
  stockDisplays: [
    {
      id: 'sawmill',
      building: 'sawmillBuilding',
      model: 'mill',
      logTrack: 'sawLogs',
      sources: [source('saw', 'Rundholz'), source('saw', 'Schnittholz')],
    },
    {
      id: 'sawmillSupplies',
      building: 'sawmillBuilding',
      model: 'supplies',
      sources: [source('saw', 'Stückgut')],
    },
    {
      id: 'quarry',
      building: 'quarryBuilding',
      model: 'gravel',
      sources: [source('mine', 'Schotter')],
    },
    {
      id: 'goodsShed',
      building: 'goodsShedBuilding',
      model: 'shed',
      sources: [
        source('goodsShed', 'Stückgut', 'Expressgut', 'Post', 'Seefisch'),
      ],
    },
  ],
  map: {
    cleaning: [
      { kind: 'deslag', track: 'smokebox', label: 'Bw-Gleis 4', offset: 32 },
      {
        kind: 'smokebox',
        track: 'smokebox',
        label: 'Rauchkammerplatz Süd',
        length: 28,
        offset: 0,
        stop: 'H-Bw4',
      },
    ],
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
    ],
    platforms: [
      {
        boards: 'g1',
        y: PLATFORM_Y,
        tracks: [PLATFORM_TRACK, 'g1'],
        surface: 'gravel',
        crossings: [{ x: 570, y: 350 }],
        furniture: [
          { kind: 'bench', offsets: [20, 70], dy: -0.8 },
          { kind: 'hut', offsets: [50], dy: -0.3 },
          { kind: 'lamp', offsets: [10, 30, 60, 80], dy: -0.9 },
        ],
      },
    ],
    terrain,
    markings,
    interlockingBuildings: {
      Fw: { variant: 'standard', dy: -1.2 },
      Fo: { variant: 'standard', dy: -1.2 },
      Bk: { variant: 'steep', dx: 8, dy: -5, angle: Math.PI / 2 },
      Bkw: { variant: 'complete', dx: -8, dy: -5 },
    },
    scenery,
    bed: {
      base: 'ballast',
      exceptions: [
        'g0',
        'g1w',
        'g1e',
        'g1',
        'g2',
        'g3',
        'g4',
        'g4o',
        'goodsShed',
        'ab',
        'ab2',
        'cd',
        'cd2',
        'g1x',
        'g2w',
        'ekwSlip',
        'ekwLead',
        'bwLead',
        'shed',
        'shedTwo',
        'shedLead',
        'standby',
        'coalLead',
        'smokebox',
        'dwwMid',
        'coal',
      ],
      transitions: { west: 'end', de: 'start' },
    },
    objects,
    yards,
  },
  camera: {
    start: { point: { x: 600, y: 345 } },
    boxes: ['Fw', 'Fo'],
    blocks: ['Bkw', 'Bk'],
    depotSite: 'bw',
    areas: [
      ...INDUSTRY_AREAS.filter((a) => a.id !== 'mine').map((a) => ({
        ...a,
        padding: 4,
      })),
      ...NEIGHBOUR_LABELS.map(({ id, x, y }) => ({
        id,
        x: x - 50,
        y: y - 12,
        w: 100,
        h: 24,
      })),
    ],
    keys: {
      bw: '4',
      Fw: '2',
      Fo: '3',
      Bkw: '5',
      Bk: '6',
      saw: '7',
      mine: '8',
      goodsShed: '9',
    },
  },
  layout,
  station: {
    id: 'falkenried',
    name: 'Falkenried',
    trackIds: ['g0', 'g1', 'g2', 'g3', 'g4'],
    freightTrackIds: ['g2', 'g3', 'g4'],
  },
  message: 'Betriebsstelle Falkenried ist betriebsbereit.',
  interlockingMode: 'manual',
  paused: false,
  kind: 'Rangierbahnhof',
  menu,
  runAround: { edgeId: 'g1', direction: 1 },
  links: falkenriedLinks,
  loading: falkenriedLoading,
  sites: INDUSTRIES,
  freight: {
    initial: [
      {
        site: 'saw',
        neighbour: 'lindenau',
        commodity: 'Stückgut',
        wagons: ['wagen-04', 'wagen-05', 'wagen-06'],
      },
    ],
    demand: 'stock',
    assignment: 'manual',
    interval: 60,
    local: [],
    parked: false,
    startProduction: false,
    handover: 'lindenau',
    clearance: 90,
    express: parcelService,
    pickup: 'westhafen',
    report: [],
  },
  overtaking: {
    goods: { windowSeconds: 600, priority: ['express', 'rapid', 'special'] },
  },
  duties: dispatchDuties(easternTimetable, 'westbound'),
  depot: straightShed,
  shunting: { extra: [], pullOut: [] },
  interlocking: {
    blockLabels: {
      g0: 'Gl1',
      g1: 'Gl2',
      g2: 'Gl3',
      g3: 'Gl4',
      g4: 'Gl5',
      lead: 'Strecke W',
      approachEast: 'Strecke O',
      east: 'Strecke O',
      west: 'Zufahrt W',
      de: 'Zufahrt O',
      ab: 'Harfe W1',
      ab2: 'Harfe W2',
      cd2: 'Harfe O1',
      cd: 'Harfe O2',
      ef: 'Nordweiche',
      g2w: 'Gl3 W',
      ekwLead: 'EKW',
      ekwSlip: 'EKW',
      g1x: 'Zufahrt W',
    },
    numbering: { Fo: 'identifier' },
    ends: ['bwLead', 'shed', 'shedTwo', 'standby', 'coal', 'goodsShed'],
    handLimits: { sawLead: 1, mineLead: 1 },
    homeward: { de: -1 },
    columns: ['g0', 'g1', 'g2', 'g3', 'g4', 'goodsShed'],
    separate: { bwLead: 'yard' },
    via: { ekwSlip: 'EKW' },
    short: {
      lead: 'West',
      approachEast: 'Ost',
      east: 'Ost',
      shed: 'Schuppen',
      coal: 'Kohle',
      saw: 'Säge',
      sawLead: 'Säge',
      mine: 'Werk',
      mineLead: 'Werk',
      mineSiding: 'Abstell',
    },
    names: {
      bwLead: 'Bw',
      shed: 'Lokschuppen',
      shedLead: 'Gleis 2 / Abstellung',
      standby: 'Abstellgleis',
      shedTwo: 'Lokschuppen',
      coalLead: 'Bw Süd',
      smokebox: 'Bw Gleis 4',
      coal: 'Bw-Kohle',
      saw: 'Anschl. Sägewerk',
      sawLogs: 'Anschl. Sägewerk',
      sawLead: 'Anschl. Sägewerk',
      mine: 'Anschl. Schotterwerk',
      mineSiding: 'Anschl. Schotterwerk',
      mineLead: 'Anschl. Schotterwerk',
      goodsShed: 'Güterschuppen',
      de: 'Anschl. Industrie',
    },
  },
};
