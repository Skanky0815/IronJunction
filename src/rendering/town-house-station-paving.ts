import {
  plazaPaving,
  plazaOvalCurb,
  plazaIslandPaving,
} from './town-house-oval';
import { stationWalkShapes } from './town-house-station-walk';
import { box } from './platform-primitives';
import {
  SETTLEMENT,
  SETTLEMENT_PLAZAS,
  SETTLEMENT_HOUSES,
} from './settlement-layout';

const FORECOURT = [
  [534.5, 292],
  [603, 292],
  [603, 294.5],
  [580.5, 294.5],
  [580.5, 300],
  [806, 300],
  [806, 317],
  [534.5, 317],
];
export function stationPavingShapes() {
  const { street: s, lane: l } = SETTLEMENT;
  return [
    paving(470, 219, 202, 12),
    paving(s.x - s.width / 2, s.from, s.width, s.to - s.from),
    paving(l.from, l.y - l.width / 2, l.to - l.from, l.width),
    plazaJunction(),
    ...plazaPaving(FORECOURT),
    ...plazaOvalCurb(),
    ...plazaIslandPaving(),
    ...bakerySidewalk(),
    ...stationWalkShapes(),
  ];
}
function plazaJunction() {
  const p = SETTLEMENT_PLAZAS.find((p) => p.id === 'kreuzung')!;
  return box(
    p.left,
    p.top,
    0.008,
    p.right - p.left,
    p.bottom - p.top,
    0.017,
    0x8e8d80,
    'paving',
  );
}
function bakerySidewalk() {
  const site = SETTLEMENT_HOUSES.find((site) => site.variant === 'bakery')!;
  const left = SETTLEMENT.street.x + SETTLEMENT.street.width / 2;
  const right = 598.2,
    y = site.y - site.depth / 2 - site.yard;
  return [
    box(left, y, 0.02, right - left, 2.5, 0.1, 0xa1a8a6, 'townPaving'),
    box(left, y, 0.02, right - left, 0.14, 0.14, 0x69716e, 'townPaving'),
  ];
}

const paving = (x: number, y: number, width: number, depth: number) =>
  box(x, y, 0.008, width, depth, 0.017, 0x8e8d80, 'paving');
