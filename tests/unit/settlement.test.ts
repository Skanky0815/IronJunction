import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  SETTLEMENT,
  SCHOOL_AREA,
  CHURCH_AREA,
  SETTLEMENT_AREA,
  SETTLEMENT_HOUSES,
  SETTLEMENT_PLAZAS,
  SETTLEMENT_TREES,
  SETTLEMENT_FURNITURE,
  SETTLEMENT_LAMPS,
  settlementStreets,
} from '../../src/rendering/settlement-layout';
import { placedWorkerHouseParts } from '../../src/rendering/worker-house-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import type { SettlementHouse } from '../../src/rendering/settlement-layout';
import { nearestSample } from '../../src/rendering/terrain/track-index';
import { ESTATE } from '../../src/rendering/worker-estate-layout';
import { houseWidth } from '../../src/rendering/worker-house-layout';

const GARDEN = 10;
const inSchoolArea = (p: { x: number; y: number }) =>
  p.x > SCHOOL_AREA.left &&
  p.x < SCHOOL_AREA.right &&
  p.y > SCHOOL_AREA.top &&
  p.y < SCHOOL_AREA.bottom;
const inChurchArea = (p: { x: number; y: number }) =>
  p.x > CHURCH_AREA.left &&
  p.x < CHURCH_AREA.right &&
  p.y > CHURCH_AREA.top &&
  p.y < CHURCH_AREA.bottom;
const insideArea = (p: { x: number; y: number }) =>
  p.x > SETTLEMENT_AREA.left &&
  p.x < SETTLEMENT_AREA.right &&
  p.y > SETTLEMENT_AREA.top &&
  p.y < SETTLEMENT_AREA.bottom;

function footprint(h: SettlementHouse) {
  const width =
    h.variant === 'estate'
      ? ESTATE.width
      : houseWidth(['single-rear', 'firehouse'].includes(h.variant) ? 1 : 2);
  const local = [
    [-width / 2, -h.depth / 2 - GARDEN],
    [width / 2, h.depth / 2 + h.yard],
  ];
  const c = Math.cos(h.angle),
    s = Math.sin(h.angle);
  const corners = [
    [local[0][0], local[0][1]],
    [local[1][0], local[0][1]],
    [local[1][0], local[1][1]],
    [local[0][0], local[1][1]],
  ].map(([x, y]) => ({ x: h.x + x * c - y * s, y: h.y + x * s + y * c }));
  return {
    left: Math.min(...corners.map((p) => p.x)),
    right: Math.max(...corners.map((p) => p.x)),
    top: Math.min(...corners.map((p) => p.y)),
    bottom: Math.max(...corners.map((p) => p.y)),
  };
}

const overlap = (
  a: ReturnType<typeof footprint>,
  b: ReturnType<typeof footprint>,
) =>
  a.left < b.right - 0.01 &&
  b.left < a.right - 0.01 &&
  a.top < b.bottom - 0.01 &&
  b.top < a.bottom - 0.01;

describe('settlement layout', () => {
  it('places houses with front yards and rear gardens without overlaps', () => {
    const boxes = SETTLEMENT_HOUSES.map(footprint);
    boxes.forEach((a, i) =>
      boxes.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)),
    );
  });

  it('turns every front door towards a street edge', () => {
    const laneSouth = SETTLEMENT.lane.y + SETTLEMENT.lane.width / 2;
    const streetEdges = [-1, 1].map(
      (s) => SETTLEMENT.street.x + (s * SETTLEMENT.street.width) / 2,
    );
    for (const h of SETTLEMENT_HOUSES) {
      const off = h.depth / 2 + h.yard,
        frontX = h.x - Math.sin(h.angle) * off,
        frontY = h.y + Math.cos(h.angle) * off;
      const onRow = [SETTLEMENT.road, SETTLEMENT.roadNorth, laneSouth].some(
          (y) => Math.abs(frontY - y) < 0.01,
        ),
        onStreet = streetEdges.some((x) => Math.abs(frontX - x) < 0.01);
      expect(onRow || onStreet).toBe(true);
    }
  });

  it('keeps houses, streets and plazas clear of the tracks', () => {
    const network = createWorld().network;
    for (const h of SETTLEMENT_HOUSES) {
      const box = footprint(h);
      for (const p of [
        { x: box.left, y: box.bottom },
        { x: box.right, y: box.bottom },
      ])
        expect(nearestSample(network, p).gap).toBeGreaterThan(8);
    }
    const abort = SETTLEMENT_FURNITURE.find((f) => f.variant === 'abort')!;
    expect(nearestSample(network, abort).gap).toBeGreaterThan(8);
    const yard = SETTLEMENT_PLAZAS.find((p) => p.id === 'bahnhofshof')!;
    for (const outline of settlementStreets().filter(
      (o) => o[0].x !== yard.left || o[0].y !== yard.top,
    ))
      for (const p of outline)
        expect(nearestSample(network, p).gap).toBeGreaterThan(5);
  });

  it('plants the plaza trees on the plazas', () => {
    for (const t of SETTLEMENT_TREES)
      expect(
        inChurchArea(t) ||
          SETTLEMENT_PLAZAS.some(
            (p) =>
              t.x > p.left && t.x < p.right && t.y > p.top && t.y < p.bottom,
          ),
      ).toBe(true);
  });

  it('stands the furniture on the plazas and the lamps beside the street', () => {
    const onPlaza = (p: { x: number; y: number }) =>
      SETTLEMENT_PLAZAS.some(
        (q) => p.x > q.left && p.x < q.right && p.y > q.top && p.y < q.bottom,
      );
    const beside = (f: { variant: string; x: number; y: number }) =>
      f.variant === 'abort'
        ? f.y > SETTLEMENT_PLAZAS[1].bottom
        : f.variant === 'milk'
          ? insideArea(f) && f.y - SETTLEMENT.road < SETTLEMENT.yard + 0.5
          : insideArea(f);
    for (const f of SETTLEMENT_FURNITURE)
      expect(
        f.variant === 'churchyard'
          ? inChurchArea(f)
          : ['pond', 'abort', 'milk'].includes(f.variant)
            ? beside(f)
            : ['bar', 'flag-reich', 'flag-prussia'].includes(f.variant)
              ? inSchoolArea(f)
              : onPlaza(f),
      ).toBe(true);
    const half = SETTLEMENT.street.width / 2;
    for (const lamp of SETTLEMENT_LAMPS)
      expect(
        Math.abs(lamp.x - SETTLEMENT.street.x) > half || onPlaza(lamp),
      ).toBe(true);
  });

  it('builds finite geometry for the village furniture', () => {
    for (const variant of [
      'pump',
      'advert',
      'memorial',
      'grocer',
      'bakery',
      'post',
      'inn',
      'smithy',
      'firehouse',
      'pond',
      'school',
      'bar',
      'flag-reich',
      'flag-prussia',
      'abort',
      'milk',
      'goods-shed',
      'church',
      'churchyard',
    ] as const) {
      const faces = assemblyFaces(placedWorkerHouseParts(variant));
      expect(faces.length).toBeGreaterThan(10);
      for (const f of faces)
        for (const p of f.points)
          expect(Number.isFinite(p.x + p.y + p.z)).toBe(true);
    }
  });
});
