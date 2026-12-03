import { expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { nearest, sample } from '../../src/simulation/geometry';
import { FOULING_SEPARATION } from '../../src/simulation/trackwork';
import { HARP_SPACING, MAIN_TO_HARP } from '../../src/simulation/world-network';

const { network } = createWorld();
const HISTORICAL_MINIMUM = 4.5;
const WIDEST_VEHICLE = 3.15;

function yAt(edgeId: string, x: number) {
  const geometry = network.edges[edgeId].geometry;
  return sample(geometry, nearest(geometry, { x, y: 340 }).distance).y;
}

it('hält Bahnhofsgleise mit Sollabständen parallel und über dem historischen Mindestmaß', () => {
  expect(MAIN_TO_HARP).toBe(8);
  expect(HARP_SPACING).toBe(5);
  for (let x = 500; x <= 880; x += 20) {
    const [g1, g2, g3, g4] = ['g1', 'g2', 'g3', 'g4'].map((id) => yAt(id, x));
    expect(g1 - g2).toBeCloseTo(MAIN_TO_HARP, 6);
    expect(g2 - g3).toBeCloseTo(HARP_SPACING, 6);
    expect(g3 - g4).toBeCloseTo(HARP_SPACING, 6);
    expect(Math.min(g2 - g3, g3 - g4)).toBeGreaterThanOrEqual(
      HISTORICAL_MINIMUM,
    );
    expect(HARP_SPACING - WIDEST_VEHICLE).toBeGreaterThan(1.5);
  }
});

it('setzt das Grenzzeichen dorthin, wo die Gleismitten 3,5 m auseinander liegen', () => {
  expect(FOULING_SEPARATION).toBe(3.5);
  for (const turnout of network.turnouts) {
    const sw = network.switches.find((s) => s.id === turnout.switchId)!;
    const [normal, diverging] = sw.branches.map((id) => network.edges[id]);
    const clear = turnout.clearance[diverging.id] - 5;
    if (clear >= diverging.geometry.length - 5) continue;
    const at = (edge: typeof normal, d: number) =>
      sample(
        edge.geometry,
        edge.from === sw.nodeId ? d : edge.geometry.length - d,
      );
    const p = at(normal, clear),
      q = at(diverging, clear);
    expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThanOrEqual(3.5);
    const before = Math.hypot(
      at(normal, clear - 0.5).x - at(diverging, clear - 0.5).x,
      at(normal, clear - 0.5).y - at(diverging, clear - 0.5).y,
    );
    expect(before).toBeLessThan(3.5);
  }
});
