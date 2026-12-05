import { expect, it } from 'vitest';
import { pathOutward } from '../../src/simulation/trackwork-paths';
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
    const gap = (d: number) => {
      const p = pathOutward(network, normal, sw.nodeId, d),
        q = pathOutward(network, diverging, sw.nodeId, d);
      return Math.hypot(p.x - q.x, p.y - q.y);
    };
    expect(gap(turnout.fouling), sw.id).toBeGreaterThanOrEqual(3.5);
    expect(gap(turnout.fouling - 0.5), sw.id).toBeLessThan(3.5);
  }
});
