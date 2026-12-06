import type { Point } from '../shared/types';
import { ESTATE, ESTATE_ENTRANCES } from './worker-estate-layout';
import { ABORT, ABORT_DOORS } from './village-outbuildings';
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
];
export const SCHOOL_YARD: Rect = {
  left: 493,
  top: 189,
  right: 520,
  bottom: 207,
};
export const SCHOOL_AREA: Rect = {
  left: 486,
  top: 184,
  right: 526,
  bottom: 219,
};
export const SETTLEMENT_AREA: Rect = {
  left: 465,
  top: 231,
  right: 672,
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

function facing(
  variant: WorkerHouseVariant,
  side: Side,
  edge: number,
  along: number,
): SettlementHouse {
  const estate = ['estate', 'inn', 'school'].includes(variant),
    depth = estate ? ESTATE.depth : WORKER_HOUSE.depth,
    yard = estate ? SETTLEMENT.estateYard : SETTLEMENT.yard,
    off = (side === 'n' || side === 'w' ? -1 : 1) * (yard + depth / 2),
    doors = SHOPS.includes(variant)
      ? [0]
      : estate
        ? ESTATE_ENTRANCES
        : houseUnitCenters(variant === 'single-rear' ? 1 : 2);
  const vertical = side === 'w' || side === 'e';
  return {
    variant,
    x: vertical ? edge + off : along,
    y: vertical ? along : edge + off,
    angle: ANGLES[side],
    doors,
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
  ['smithy', 483],
  ['single-rear', 504],
  ['double-rear', 520],
  ['double-rear', 534],
  ['single-rear', 600],
  ['double-rear', 615],
  ['double-rear', 631],
  ['firehouse', 654],
];

export const SETTLEMENT_HOUSES: SettlementHouse[] = [
  ...ROAD_ROW.map(([v, x]) => facing(v, 's', SETTLEMENT.road, x)),
  ...LANE_ROW.map(([v, x]) => facing(v, 's', laneSouth, x)),
  facing('inn', 'w', SETTLEMENT.street.x - SETTLEMENT.street.width / 2, 279),
  facing('post', 'e', SETTLEMENT.street.x + SETTLEMENT.street.width / 2, 279),
  facing('school', 'n', SETTLEMENT.roadNorth, 506),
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

export const SETTLEMENT_TREES = [
  { kind: 'oak' as const, x: 562.5, y: 257.5, scale: 1.15, pose: 1 },
  { kind: 'maple' as const, x: 541, y: 297, scale: 0.95, pose: 2 },
  { kind: 'maple' as const, x: 597, y: 297, scale: 0.95, pose: 0 },
];

const plazaSouth = SETTLEMENT_PLAZAS[1].bottom;
export const SETTLEMENT_FURNITURE: {
  variant: WorkerHouseVariant;
  x: number;
  y: number;
  angle: number;
  front?: Pick<SettlementHouse, 'doors' | 'yard' | 'depth'>;
}[] = [
  { variant: 'memorial', x: 575.5, y: 266.5, angle: Math.PI * 0.75 },
  { variant: 'pump', x: 552, y: 309, angle: Math.PI },
  { variant: 'advert', x: 600, y: 309, angle: 0 },
  { variant: 'pond', x: 663, y: 284, angle: 0 },
  { variant: 'bar', x: 513, y: 196, angle: 0 },
  { variant: 'flag-reich', x: 501.5, y: 217.6, angle: 0 },
  { variant: 'flag-prussia', x: 510.5, y: 217.6, angle: 0 },
  { variant: 'milk', x: 594.5, y: 233.6, angle: Math.PI },
  {
    variant: 'abort',
    x: 541,
    y: plazaSouth + SETTLEMENT.yard + ABORT.depth / 2,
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
  { x: 537, y: 312 },
  { x: 601, y: 312 },
  { x: 560, y: 294 },
  { x: 578, y: 294 },
];
