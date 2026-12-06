import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  SETTLEMENT,
  SETTLEMENT_HOUSES,
  SETTLEMENT_PLAZAS,
  SETTLEMENT_TREES,
  settlementStreets,
} from '../../src/rendering/settlement-layout';
import type { SettlementHouse } from '../../src/rendering/settlement-layout';
import { nearestSample } from '../../src/rendering/terrain/track-index';
import { ESTATE } from '../../src/rendering/worker-estate-layout';
import { houseWidth } from '../../src/rendering/worker-house-layout';

const GARDEN = 10;

function footprint(h: SettlementHouse) {
  const width =
    h.variant === 'estate'
      ? ESTATE.width
      : houseWidth(h.variant === 'single-rear' ? 1 : 2);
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
    for (const h of SETTLEMENT_HOUSES) {
      const frontY = h.y + Math.cos(h.angle) * (h.depth / 2 + h.yard);
      expect(
        [SETTLEMENT.road, laneSouth].some((y) => Math.abs(frontY - y) < 0.01),
      ).toBe(true);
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
    for (const outline of settlementStreets())
      for (const p of outline)
        expect(nearestSample(network, p).gap).toBeGreaterThan(5);
  });

  it('plants the plaza trees on the plazas', () => {
    for (const t of SETTLEMENT_TREES)
      expect(
        SETTLEMENT_PLAZAS.some(
          (p) => t.x > p.left && t.x < p.right && t.y > p.top && t.y < p.bottom,
        ),
      ).toBe(true);
  });
});
