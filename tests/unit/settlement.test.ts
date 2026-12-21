import { settlementStreets } from '../../src/rendering/settlement-layout';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  SETTLEMENT_HOUSES,
  SETTLEMENT_PLAZAS,
  SETTLEMENT_FURNITURE,
  settlement,
} from '../helpers/falkenried-settlement';
import { placedWorkerHouseParts } from '../../src/rendering/worker-house-model';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import type { SettlementHouse } from '../../src/rendering/settlement-layout';
import { nearestSample } from '../../src/rendering/terrain/track-index';
import { ESTATE } from '../../src/rendering/worker-estate-layout';
import { houseWidth } from '../../src/rendering/worker-house-layout';

const GARDEN = 10;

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

describe('settlement layout', () => {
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
    for (const outline of settlementStreets(settlement).filter(
      (o) => o[0].x !== yard.left || o[0].y !== yard.top,
    ))
      for (const p of outline)
        expect(nearestSample(network, p).gap).toBeGreaterThan(5);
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
