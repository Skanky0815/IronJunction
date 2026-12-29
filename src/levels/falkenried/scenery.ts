import { views } from './scenery-views';
import {
  freightClearings,
  freightDrives,
  freightSites,
  freightTrees,
  outskirtsFields,
} from './freight-street';
import { worksDrives, worksSites, worksTrees } from './works-yards';
import { fringeDrives, fringeSites, fringeTrees } from './town-fringes';
import { westDrives, westSites, westTrees } from './west-depot';
import { forestBelts } from './woodlots';
import {
  ruralFields,
  ruralDrives,
  ruralClearings,
  ruralSites,
} from './countryside';
import type { Roads } from '../roads';
import { DEPOT_APRON, millSite } from './objects';
import { findQuarrySite } from '../../simulation/quarry-site';
import { southTrees, southFurniture, market, parkPaths } from './south-town';
import { urban } from './town';
import { districtPaving } from './town-paving';
import type { Scenery, Frontage } from '../scenery';
import type { WorkerHouseVariant } from '../../rendering/worker-house-layout';
import type { Point } from '../../shared/types';
import { routes, FIELD_AREAS, TOWN_AREA } from './landscape';
import { WORKER_HOUSE_SITES, WORKER_HOUSE_AREA } from './worker-sites';
const FIELDS = [
  ...outskirtsFields,
  ...ruralFields,
  [234, 255, 288, 243, 295, 281, 239, 288],
  [15, 55, 390, 35, 410, 195, 32, 220],
  [50, 630, 400, 630, 455, 865, 0, 865],
  [880, 640, 1380, 670, 1500, 880, 820, 880],
];

export { PLAZA_OVAL } from './square';
import { PLAZA_OVAL, PIT, TOWN_MEADOW_AREAS } from './square';
export const SETTLEMENT = {
  road: 231,
  roadNorth: 219,
  street: { x: 569, width: 7, from: 231, to: 292 },
  lane: { y: 262, width: 5, from: 470, to: 668 },
  yard: 2.5,
  estateYard: 3,
};

type Rect = { left: number; top: number; right: number; bottom: number };
export const SETTLEMENT_PLAZAS: (Rect & { id: string })[] = [
  { id: 'kreuzung', left: 557, top: 252, right: 581, bottom: 272 },
  { id: 'vorplatz', left: 535, top: 292, right: 603, bottom: 314 },
  { id: 'ladestrasse', left: 603, top: 300, right: 806, bottom: 317 },
  { id: 'strassenkurve', left: 806, top: 300, right: 833, bottom: 311 },
  { id: 'freiladestrasse', left: 806, top: 311, right: 905, bottom: 320.3 },
  { id: 'bahnhofshof', left: 535, top: 314, right: 666, bottom: 329.5 },
];
export const SCHOOL_YARD: Rect = {
  left: 493,
  top: 187,
  right: 520,
  bottom: 204,
};
export const SCHOOL_AREA: Rect = {
  left: 486,
  top: 184,
  right: 526,
  bottom: 219,
};
export const CHURCH_AREA: Rect = {
  left: 612,
  top: 182,
  right: 660,
  bottom: 219,
};
export const SETTLEMENT_AREA: Rect = {
  left: 465,
  top: 231,
  right: 806,
  bottom: 316,
};

const laneSouth = SETTLEMENT.lane.y + SETTLEMENT.lane.width / 2;
const ROAD_ROW: [WorkerHouseVariant, number][] = [
  ['estate', 486],
  ['single-rear', 504],
  ['double-rear', 518],
  ['double-rear', 534],
  ['grocer', 553],
  ['bakery', 585],
  ['double-rear', 604],
  ['single-rear', 619],
  ['double-rear', 634],
  ['estate', 656],
];
const LANE_ROW: [WorkerHouseVariant, number][] = [
  ['smithy', 472],
  ['single-rear', 504],
  ['double-rear', 520],
  ['double-rear', 534],
  ['single-rear', 600],
  ['double-rear', 615],
  ['double-rear', 631],
];

const STREET_MOUTH_X = 703;

export const SETTLEMENT_TREES = [
  {
    kind: 'maple' as const,
    x: PIT.x,
    y: PIT.y,
    scale: 0.8,
    pose: 1,
  },
  ...Array.from({ length: 17 }, (_, i) => ({
    kind: 'maple' as const,
    x: 586 + i * 13,
    y: 297.25,
    scale: 0.75,
    pose: i % 3,
  })).filter((tree) => tree.x !== STREET_MOUTH_X),
  { kind: 'oak' as const, x: 547, y: 254, scale: 1.15, pose: 1 },
  { kind: 'oak' as const, x: 617.5, y: 187.5, scale: 1.05, pose: 2 },
  { kind: 'oak' as const, x: 655, y: 213, scale: 1.1, pose: 0 },
];

const LAMP_OFFSET = SETTLEMENT.street.width / 2 + 0.9;
export const SETTLEMENT_LAMPS: Point[] = [
  { x: SETTLEMENT.street.x - LAMP_OFFSET, y: 240 },
  { x: SETTLEMENT.street.x + LAMP_OFFSET, y: 248 },
  { x: SETTLEMENT.street.x - LAMP_OFFSET, y: 278 },
  { x: SETTLEMENT.street.x + LAMP_OFFSET, y: 286 },
  { x: 533.7, y: 313 },
  { x: 533.7, y: 300 },
  { x: 601, y: 312 },
];

export const fronts: Frontage[] = [
  ...ROAD_ROW.map(([v, x]): Frontage => [v, 's', SETTLEMENT.road, x]),
  ...LANE_ROW.map(([v, x]): Frontage => [v, 's', laneSouth, x]),
  ['inn', 'w', 535, 306.5],
  ['post', 'n', SETTLEMENT.lane.y - SETTLEMENT.lane.width / 2, 620],
  ['school', 'n', SETTLEMENT.roadNorth, 506],
  ['firehouse', 'n', SETTLEMENT.lane.y - SETTLEMENT.lane.width / 2, 661],
];
export const furniture: (Point & {
  variant: WorkerHouseVariant;
  angle: number;
  z?: number;
})[] = [
  {
    variant: 'memorial',
    z: 0.12,
    x: PLAZA_OVAL.x + 0.5,
    y: PLAZA_OVAL.y,
    angle: 0,
  },
  {
    variant: 'pump',
    z: 0.12,
    x: PLAZA_OVAL.x - 4,
    y: PLAZA_OVAL.y + 2,
    angle: Math.PI,
  },
  {
    variant: 'advert',
    z: 0.12,
    x: PLAZA_OVAL.x + 6.5,
    y: PLAZA_OVAL.y + 0.5,
    angle: 0,
  },
  { variant: 'pond', x: 814, y: 251, angle: 0 },
  { variant: 'bar', x: 513, y: 196, angle: 0 },
  { variant: 'flag-reich', x: 501.5, y: 217.6, angle: 0 },
  { variant: 'flag-prussia', x: 510.5, y: 217.6, angle: 0 },
  { variant: 'flag-prussia', x: 580.5, y: 322, angle: 0 },
  { variant: 'flag-prussia', x: 585.5, y: 322, angle: 0 },
  { variant: 'milk', x: 594.5, y: 233.6, angle: Math.PI },
  { variant: 'churchyard', x: 636, y: 202.4, angle: 0 },
];
const YARDS = [
  { left: 300, top: 280, right: 1100, bottom: 440 },
  { left: -610, top: 395, right: -345, bottom: 535 },
  { left: 1460, top: 100, right: 1690, bottom: 225 },
  { left: 1575, top: 425, right: 1835, bottom: 570 },
];
const roads: Roads = (n) => {
  const quarry = findQuarrySite(n, 'mine');
  const apron = DEPOT_APRON;
  const center = {
    x: apron.reduce((t, p) => t + p.x, 0) / apron.length,
    y: apron.reduce((t, p) => t + p.y, 0) / apron.length,
  };
  return {
    routes,
    apron,
    footpaths: true,
    drives: [
      center,
      millSite,
      ...(quarry ? [{ x: quarry.x - 14, y: quarry.y - 12 }] : []),
    ],
  };
};
export const scenery: Scenery = {
  views,
  forest: true,
  forestBelts,
  farmland: {
    fields: [],
    roads: [],
    drives: [
      ...freightDrives,
      ...worksDrives,
      ...fringeDrives,
      ...westDrives,
      ...ruralDrives,
      ...parkPaths,
      [[181, 255, 187, 255, 186, 270, 182, 270], 0.016],
      [[181, 257, 230, 251, 230, 254, 181, 260], 0.013],
      [[228, 253, 231, 253, 236, 286, 233, 286], 0.012],
      [[389, 215, 422, 215, 422, 218, 389, 218], 0.013],
      [[414, 218, 418, 218, 418, 220, 414, 220], 0.012],
    ],
  },
  layout: (network) => [
    ...freightSites(network),
    ...worksSites(network),
    ...fringeSites,
    ...westSites,
    ...ruralSites(),
    ...market,
    { kind: 'farms', farms: [[184, 257]] },
    {
      kind: 'pastures',
      paddocks: [[201, 258, 26, 21]],
      stacks: [[236, 265, 2]],
    },
    {
      kind: 'allotments',
      rows: [{ x: 394, y: 214.8, z: 0.018, widths: [8, 9, 10] }],
    },
  ],
  telegraph: [
    [
      {
        edge: 'lead',
        from: 15,
        trim: 25,
        connection: {
          box: 'Fw',
          side: -1,
          poles: [
            [355, 330],
            [320, 337],
            [280, 341],
            [235, 341],
            [190, 341],
            [145, 341],
            [100, 341],
          ],
        },
      },
    ],
    [
      {
        edge: 'east',
        from: 15,
        trim: 0,
        connection: {
          box: 'Fo',
          side: 1,
          poles: [
            [1175, 341],
            [1215, 341],
            [1255, 341],
            [1290, 332],
            [1335, 341],
          ],
        },
      },
      { edge: 'approachEast', from: 0, trim: 25 },
    ],
  ],
  clearings: [
    ...FIELD_AREAS,
    ...freightClearings,
    ...ruralClearings,
    { left: 1485, top: 203, right: 1645, bottom: 233 },
    { left: 1685, top: 176, right: 1720, bottom: 200 },
    { left: 441, top: 172, right: 486, bottom: 208 },
    { left: 545, top: 599, right: 583, bottom: 631 },
    { left: 420, top: 39, right: 684, bottom: 175 },
    { left: 410, top: 532, right: 520, bottom: 604 },
    { left: 778, top: 526, right: 840, bottom: 575 },
    { left: 1080, top: 396, right: 1155, bottom: 463 },
    { left: 20, top: 401, right: 140, bottom: 427 },
    { left: 128, top: 377, right: 300, bottom: 413 },
    { left: 165, top: 247, right: 300, bottom: 294 },
    { left: 386, top: 200, right: 427, bottom: 221 },
    TOWN_AREA,
    WORKER_HOUSE_AREA,
    SETTLEMENT_AREA,
    SCHOOL_AREA,
    CHURCH_AREA,
    { left: 420, top: 370, right: 840, bottom: 540 },
    { left: 830, top: 374, right: 1160, bottom: 399 },
    ...YARDS,
  ],
  fields: FIELDS,
  roads,
  settlement: {
    meadows: TOWN_MEADOW_AREAS.map((a) => a.outline),
    detail: {
      left: SETTLEMENT_AREA.left - 10,
      top: SCHOOL_AREA.top - 6,
      right: SETTLEMENT_AREA.right + 10,
      bottom:
        Math.max(
          SETTLEMENT_AREA.bottom,
          ...TOWN_MEADOW_AREAS.flatMap((area) => area.outline.map((p) => p.y)),
        ) + 4,
    },
    fronts,
    workers: WORKER_HOUSE_SITES,
    lamps: SETTLEMENT_LAMPS,
    trees: [
      ...SETTLEMENT_TREES,
      ...southTrees,
      ...westTrees,
      ...fringeTrees,
      ...freightTrees,
      ...worksTrees,
    ],
    furniture: [...furniture, ...southFurniture],
    urban: {
      ...urban,
      paving: districtPaving(
        SETTLEMENT_PLAZAS[0],
        SETTLEMENT.street,
        SETTLEMENT.road,
      ),
    },
    streets: districtStreets(),
    plazas: [
      ...SETTLEMENT_PLAZAS,
      SCHOOL_YARD,
      { left: 676, top: 463, right: 742, bottom: 515 },
    ],
    yard: SETTLEMENT.yard,
    estateYard: SETTLEMENT.estateYard,
    toilet: { x: 541, y: SETTLEMENT_PLAZAS[1].bottom + SETTLEMENT.yard + 5 },
  },
};

function districtStreets() {
  const { street: s, lane: l } = SETTLEMENT;
  return [
    {
      x: s.x - s.width / 2,
      y: s.from,
      width: s.width,
      depth: s.to - s.from,
      approach: 2,
    },
    { x: l.from, y: l.y - l.width / 2, width: l.to - l.from, depth: l.width },
  ];
}
