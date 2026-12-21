import type { Settlement } from '../levels/scenery';
import type { Point } from '../shared/types';
import { ESTATE, ESTATE_ENTRANCES } from './worker-estate-layout';
import { ABORT, ABORT_DOORS } from './village-outbuildings';
import { BAKERY } from './village-bakery';
import { SCHOOL_BUILDING } from './village-school-building';
import { WORKER_HOUSE, houseUnitCenters } from './worker-house-layout';
import type { WorkerHouseVariant } from './worker-house-layout';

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
  plan: Settlement,
  variant: WorkerHouseVariant,
  side: Side,
  edge: number,
  along: number,
): SettlementHouse {
  const depth = houseDepth(variant),
    yard = ESTATE_LIKE.includes(variant) ? plan.estateYard : plan.yard,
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

export const settlementHouses = (plan: Settlement) =>
  plan.fronts.map((args) => facing(plan, ...args));
export function settlementStreets(plan: Settlement): Point[][] {
  return [
    ...plan.streets.map(({ x, y, width, depth, approach = 0 }) => [
      { x, y: y - approach },
      { x: x + width, y: y - approach },
      { x: x + width, y: y + depth },
      { x, y: y + depth },
    ]),
    ...plan.plazas.map((p) => [
      { x: p.left, y: p.top },
      { x: p.right, y: p.top },
      { x: p.right, y: p.bottom },
      { x: p.left, y: p.bottom },
    ]),
  ];
}
function toiletSite(p: Point) {
  return { x: p.x, y: p.y + ABORT.depth / 2 };
}

export function settlementFurniture(
  plan: Settlement,
): (Settlement['furniture'][number] & {
  front?: Pick<SettlementHouse, 'doors' | 'yard' | 'depth'>;
})[] {
  if (!plan.toilet) return plan.furniture;
  return [
    ...plan.furniture,
    {
      variant: 'abort',
      ...toiletSite(plan.toilet),
      angle: Math.PI,
      front: { doors: ABORT_DOORS, yard: plan.yard, depth: ABORT.depth },
    },
  ];
}
