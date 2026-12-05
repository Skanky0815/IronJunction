import { describe, it, expect } from 'vitest';
import { geometry, sample } from '../../src/simulation/geometry';
import { createWorld } from '../../src/simulation/world';
import { routeTo, transitions } from '../../src/simulation/track';
describe('metrische Gleisgeometrie', () => {
  it('misst Bogenlänge statt Sehne und sampelt Endpunkte', () => {
    const g = geometry([
      { x: 0, y: 0 },
      { x: 0, y: 100 },
      { x: 100, y: 100 },
      { x: 100, y: 0 },
    ]);
    expect(g.length).toBeGreaterThan(190);
    expect(sample(g, 0).x).toBe(0);
    expect(sample(g, g.length).x).toBeCloseTo(100);
    expect(sample(g, g.length / 2).y).toBeCloseTo(75, 1);
  });
  it('erlaubt an Weichen nur Stamm und aktiven Zweig', () => {
    const { network: n } = createWorld();
    expect(transitions(n, { edgeId: 'ab', direction: 1 })).toEqual([
      { edgeId: 'ab2', direction: 1 },
    ]);
    n.switches[1].active = 'g2w';
    n.switches[0].active = 'ab';
    expect(transitions(n, { edgeId: 'ab', direction: 1 })).toEqual([
      { edgeId: 'g2w', direction: 1 },
    ]);
    expect(transitions(n, { edgeId: 'ab2', direction: -1 })).toEqual([]);
    expect(transitions(n, { edgeId: 'g2w', direction: -1 })).toEqual([
      { edgeId: 'ab', direction: -1 },
    ]);
  });
  it('findet nur richtungs- und weichenkonforme Fahrwege', () => {
    const { network: n } = createWorld();
    const start = { edgeId: 'west', distance: 160, direction: 1 as const };
    expect(routeTo(n, start, 'g2', 200)).toBeNull();
    n.switches[1].active = 'g2w';
    n.switches[0].active = 'ab';
    expect(routeTo(n, start, 'g2', 200)?.legs.map((l) => l.edgeId)).toEqual([
      'west',
      'ab',
      'g2w',
      'g2',
    ]);
    expect(routeTo(n, start, 'west', 100)).toBeNull();
  });
});
