import { kleinwalde } from '../../src/simulation/kleinwalde';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import {
  trackBedPlan,
  trackBedPolygon,
} from '../../src/rendering/tracks/track-bed-model';
import { sample } from '../../src/simulation/geometry';

const network = createWorld().network;

describe('Gleisbett entlang der Netzgeometrie', () => {
  it('bettet jedes Gleis einschließlich beider Äste der neuen Anschlussweiche durchgehend ein', () => {
    const plan = trackBedPlan(network);
    for (const edge of Object.values(network.edges))
      expect(
        plan.some(
          (s) =>
            s.geometry === edge.geometry &&
            s.low === 0 &&
            s.high === edge.geometry.length &&
            s.alpha === 1,
        ),
        edge.id,
      ).toBe(true);
  });

  it('verwendet Sand im Bahnhof und Schotter außerhalb mit einem abgestuften Einfahrtsübergang', () => {
    const plan = trackBedPlan(network);
    for (const id of ['g1', 'g2', 'g3', 'g4', 'ab2', 'cd'])
      expect(
        plan.find((s) => s.geometry === network.edges[id].geometry)?.kind,
        id,
      ).toBe('sand');
    for (const id of ['ef', 'mineLead', 'mine', 'mineSiding', 'saw'])
      expect(
        plan.find((s) => s.geometry === network.edges[id].geometry)?.kind,
        id,
      ).toBe('ballast');
    for (const id of ['west', 'de']) {
      const transition = plan.filter(
        (s) => s.geometry === network.edges[id].geometry && s.kind === 'sand',
      );
      expect(transition[0].alpha).toBeGreaterThan(0.95);
      expect(transition.at(-1)!.alpha).toBeLessThan(0.05);
      const d = id === 'west' ? transition[0].high : transition[0].low;
      const end = sample(network.edges[id].geometry, d);
      const toe = network.nodes[id === 'west' ? 'a' : 'd'].point;
      expect(Math.hypot(end.x - toe.x, end.y - toe.y)).toBeLessThan(0.001);
    }
  });

  it('liefert auch auf Kurven endliche Bandpolygone mit Platz für die Schwellenenden', () => {
    for (const s of trackBedPlan(network)) {
      const polygon = trackBedPolygon(s);
      expect(polygon.length).toBeGreaterThanOrEqual(8);
      expect(polygon.every(Number.isFinite)).toBe(true);
      const width = Math.hypot(
        polygon[0] - polygon.at(-2)!,
        polygon[1] - polygon.at(-1)!,
      );
      expect(width).toBeGreaterThan(4);
      expect(s.low).toBeGreaterThanOrEqual(0);
      expect(s.high).toBeLessThanOrEqual(s.geometry.length);
    }
  });
});

it('wechselt in Kleinwalde vor W1 von Schotter auf Sand', () => {
  const { network } = kleinwalde();
  const plan = trackBedPlan(network);
  for (const edge of Object.values(network.edges)) {
    const base = plan.find(
      (s) => s.geometry === edge.geometry && s.alpha === 1,
    );
    expect(base?.kind, edge.id).toBe(edge.id === 'line' ? 'ballast' : 'sand');
  }
  const line = network.edges.line.geometry;
  const transition = plan.filter(
    (s) => s.geometry === line && s.kind === 'sand',
  );
  expect(Math.max(...transition.map((s) => s.high))).toBeCloseTo(line.length);
  expect(Math.min(...transition.map((s) => s.low))).toBeCloseTo(
    line.length - 12,
  );
});
