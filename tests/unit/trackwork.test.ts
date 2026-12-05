import archivedNetwork from '../../src/persistence/fixtures/network-v3.json';
import type { Network } from '../../src/shared/types';
import { pathOutward } from '../../src/simulation/trackwork-paths';
import { describe, it, expect } from 'vitest';
import {
  circularArc,
  composite,
  derivative,
  line,
  nearest,
  offsetSample,
  parallelOffset,
  sample,
} from '../../src/simulation/geometry';
import { createWorld } from '../../src/simulation/world';
import {
  geometryIssues,
  findCrossings,
  outward,
  TRACK_GAUGE,
} from '../../src/simulation/trackwork';
import { routeTo } from '../../src/simulation/track';

it('ordnet bei Links- und Rechtsweichen + dem geraden Strang und − dem gebogenen Zweig zu', () => {
  const { network: n } = createWorld();
  expect(new Set(n.turnouts.map((t) => t.side))).toEqual(new Set([-1, 1]));
  for (const sw of n.switches) {
    const straight = n.edges[sw.branches[0]],
      curved = n.edges[sw.branches[1]];
    const delta = (a: number, b: number) =>
      Math.atan2(Math.sin(a - b), Math.cos(a - b));
    expect(
      Math.abs(
        delta(
          outward(straight, sw.nodeId, 8).angle,
          outward(straight, sw.nodeId, 0).angle,
        ),
      ),
      sw.id,
    ).toBeLessThan(1e-8);
    expect(
      Math.abs(
        delta(
          outward(curved, sw.nodeId, 8).angle,
          outward(curved, sw.nodeId, 0).angle,
        ),
      ),
      sw.id,
    ).toBeGreaterThan(0.001);
  }
});
describe('tangentiale Gleisgeometrie und Schienenbauteile', () => {
  it('misst einen zusammengesetzten Kreisbogen präzise und erhält Tangenten an Segmentgrenzen', () => {
    const g = composite([
      ...circularArc({ x: 0, y: 200 }, 200, -Math.PI / 2, Math.PI / 2),
      line({ x: 200, y: 200 }, { x: 200, y: 300 }),
    ]);
    expect(g.length).toBeCloseTo(Math.PI * 100 + 100, 2);
    expect(g.minRadius).toBeGreaterThan(199);
    expect(g.minRadius).toBeLessThan(201);
    expect(sample(g, 0).angle).toBeCloseTo(0, 8);
    expect(sample(g, g.length).angle).toBeCloseTo(Math.PI / 2, 8);
    for (let i = 1; i < g.samples.length; i++)
      expect(g.samples[i].distance).toBeGreaterThan(g.samples[i - 1].distance);
  });
  it('bildet parallele Gleise mit gleichen Endtangenten und konstantem Schienenabstand', () => {
    const g = composite(parallelOffset({ x: 0, y: 0 }, 0, 130, -18));
    expect(sample(g, g.length).x).toBeCloseTo(130, 7);
    expect(sample(g, g.length).y).toBeCloseTo(-18, 7);
    expect(sample(g, 0).angle).toBeCloseTo(0, 7);
    expect(sample(g, g.length).angle).toBeCloseTo(0, 7);
    expect(g.minRadius).toBeGreaterThan(239);
    for (let d = 0; d < g.length; d += 3) {
      const a = offsetSample(g, d, -TRACK_GAUGE / 2),
        b = offsetSample(g, d, TRACK_GAUGE / 2);
      expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(TRACK_GAUGE, 8);
    }
    const p = sample(g, g.length * 0.73),
      hit = nearest(g, p);
    expect(hit.distance).toBeCloseTo(g.length * 0.73, 3);
    expect(hit.separation).toBeLessThan(0.001);
  });
  it('prüft Radien und sämtliche Bahnhof-/Weichentangenten', () => {
    const { network: n } = createWorld();
    expect(geometryIssues(n)).toEqual([]);
    expect(n.edges.g2.geometry.minRadius).toBeGreaterThan(190 - 1e-3);
    expect(n.edges.g3.geometry.minRadius).toBeGreaterThan(190 - 1e-3);
    for (const e of Object.values(n.edges))
      for (let i = 1; i < e.geometry.segments.length; i++) {
        const a = derivative(e.geometry.segments[i - 1], 1),
          b = derivative(e.geometry.segments[i], 0);
        expect(Math.atan2(a.y, a.x)).toBeCloseTo(Math.atan2(b.y, b.x), 7);
      }
  });
  it('leitet Herzstücke von sich schneidenden inneren Schienen und Freimeldebereiche dahinter ab', () => {
    const { network: n } = createWorld();
    for (const t of n.turnouts) {
      const sw = n.switches.find((sw) => sw.id === t.switchId)!;
      const a = pathOutward(
          n,
          n.edges[sw.branches[0]],
          sw.nodeId,
          t.frogDistances[0],
          (t.side * TRACK_GAUGE) / 2,
        ),
        b = pathOutward(
          n,
          n.edges[sw.branches[1]],
          sw.nodeId,
          t.frogDistances[1],
          (-t.side * TRACK_GAUGE) / 2,
        );
      expect(Math.hypot(a.x - t.frog.x, a.y - t.frog.y)).toBeLessThan(0.003);
      expect(Math.hypot(b.x - t.frog.x, b.y - t.frog.y)).toBeLessThan(0.003);
      for (let i = 0; i < 2; i++)
        expect(t.clearance[sw.branches[i]]).toBeGreaterThanOrEqual(
          Math.min(
            t.frogDistances[i] + 5,
            n.edges[sw.branches[i]].geometry.length,
          ),
        );
    }
  });
  it('erkennt Kreuzungen im archivierten Netz ohne eine topologische Abbiegeverbindung', () => {
    const n = structuredClone(archivedNetwork) as unknown as Network;
    n.crossings = findCrossings(n);
    expect(n.crossings).toHaveLength(1);
    const c = n.crossings[0];
    expect(c.members.map((m) => m.edgeId)).toEqual(['east', 'works']);
    for (const m of c.members) {
      const p = sample(n.edges[m.edgeId].geometry, m.distance);
      expect(p.x).toBeCloseTo(c.point.x, 5);
      expect(p.y).toBeCloseTo(c.point.y, 5);
      expect(m.low).toBeLessThan(m.distance);
      expect(m.high).toBeGreaterThan(m.distance);
    }
    expect(
      routeTo(n, { edgeId: 'east', distance: 300, direction: 1 }, 'works', 300),
    ).toBeNull();
  });
});
