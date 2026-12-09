import { PLAZA_OVAL } from './town-house-oval-layout';
import type { Point } from '../shared/types';
import { ESTATE, ESTATE_ENTRANCES } from './worker-estate-layout';
import { ABORT, ABORT_DOORS } from './village-outbuildings';
import { BAKERY } from './village-bakery';
import { SCHOOL_BUILDING } from './village-school-building';
import { WORKER_HOUSE, houseUnitCenters } from './worker-house-layout';
import type { WorkerHouseVariant } from './worker-house-layout';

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

export type SettlementHouse = {
  variant: WorkerHouseVariant;
  x: number;
  y: number;
  angle: number;
  doors: number[];
  yard: number;
  depth: number;
};

const SHOPS: WorkerHouseVariant[] = [
  'grocer',
  'bakery',
  'post',
  'inn',
  'smithy',
  'firehouse',
  'school',
];
type Side = 'n' | 's' | 'w' | 'e';
const ANGLES: Record<Side, number> = {
  n: 0,
  s: Math.PI,
  w: -Math.PI / 2,
  e: Math.PI / 2,
};

const ESTATE_LIKE = ['estate', 'inn', 'school'];

function houseDepth(variant: WorkerHouseVariant) {
  if (variant === 'school') return 2 * SCHOOL_BUILDING.half.y;
  return ESTATE_LIKE.includes(variant) ? ESTATE.depth : WORKER_HOUSE.depth;
}

function houseDoors(variant: WorkerHouseVariant) {
  if (variant === 'bakery') return [BAKERY.door];
  if (SHOPS.includes(variant)) return [0];
  if (ESTATE_LIKE.includes(variant)) return ESTATE_ENTRANCES;
  return houseUnitCenters(variant === 'single-rear' ? 1 : 2);
}

function facing(
  variant: WorkerHouseVariant,
  side: Side,
  edge: number,
  along: number,
): SettlementHouse {
  const depth = houseDepth(variant),
    yard = ESTATE_LIKE.includes(variant)
      ? SETTLEMENT.estateYard
      : SETTLEMENT.yard,
    off = (side === 'n' || side === 'w' ? -1 : 1) * (yard + depth / 2);
  const vertical = side === 'w' || side === 'e';
  return {
    variant,
    x: vertical ? edge + off : along,
    y: vertical ? along : edge + off,
    angle: ANGLES[side],
    doors: houseDoors(variant),
    yard,
    depth,
  };
}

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

export const INN_SITE = facing('inn', 'w', 535, 306.5);

export const SETTLEMENT_HOUSES: SettlementHouse[] = [
  ...ROAD_ROW.map(([v, x]) => facing(v, 's', SETTLEMENT.road, x)),
  ...LANE_ROW.map(([v, x]) => facing(v, 's', laneSouth, x)),
  INN_SITE,
  facing('post', 'n', SETTLEMENT.lane.y - SETTLEMENT.lane.width / 2, 620),
  facing('school', 'n', SETTLEMENT.roadNorth, 506),
  facing('firehouse', 'n', SETTLEMENT.lane.y - SETTLEMENT.lane.width / 2, 661),
];

export function settlementStreets(): Point[][] {
  const { street: s, lane: l } = SETTLEMENT,
    hs = s.width / 2,
    hl = l.width / 2;
  return [
    [
      { x: s.x - hs, y: s.from - 2 },
      { x: s.x + hs, y: s.from - 2 },
      { x: s.x + hs, y: s.to },
      { x: s.x - hs, y: s.to },
    ],
    [
      { x: l.from, y: l.y - hl },
      { x: l.to, y: l.y - hl },
      { x: l.to, y: l.y + hl },
      { x: l.from, y: l.y + hl },
    ],
    ...[...SETTLEMENT_PLAZAS, SCHOOL_YARD].map((p) => [
      { x: p.left, y: p.top },
      { x: p.right, y: p.top },
      { x: p.right, y: p.bottom },
      { x: p.left, y: p.bottom },
    ]),
  ];
}

const STREET_MOUTH_X = 703;

export const SETTLEMENT_TREES = [
  {
    kind: 'maple' as const,
    x: PLAZA_OVAL.x - 8,
    y: PLAZA_OVAL.y,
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

const plazaSouth = SETTLEMENT_PLAZAS[1].bottom;
export const TOILET_SITE = {
  x: 541,
  y: plazaSouth + SETTLEMENT.yard + ABORT.depth / 2 + 5,
};
export const SETTLEMENT_FURNITURE: {
  variant: WorkerHouseVariant;
  x: number;
  y: number;
  angle: number;
  z?: number;
  front?: Pick<SettlementHouse, 'doors' | 'yard' | 'depth'>;
}[] = [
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
  {
    variant: 'abort',
    ...TOILET_SITE,
    angle: Math.PI,
    front: { doors: ABORT_DOORS, yard: SETTLEMENT.yard, depth: ABORT.depth },
  },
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
