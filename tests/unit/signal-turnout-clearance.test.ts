import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { startStation } from '../../src/simulation/district';
import type { Network } from '../../src/shared/types';
import { sample } from '../../src/simulation/geometry';

const TOE_CLEARANCE = 5;
const network = createWorld().network;

function placements(network: Network) {
  return network.signals.flatMap((s) =>
    network.switches.flatMap((sw) => {
      const e = network.edges[s.position.edgeId];
      if (e.from !== sw.nodeId && e.to !== sw.nodeId) return [];
      const leaving = (s.position.direction === 1) === (e.from === sw.nodeId);
      if (sw.hand && leaving) return [];
      const layout = network.turnouts.find((t) => t.switchId === sw.id)!,
        branch = sw.branches.includes(e.id);
      return [
        {
          label: `${s.id} an ${sw.id}`,
          distance:
            e.from === sw.nodeId
              ? s.position.distance
              : e.geometry.length - s.position.distance,
          minimum: branch ? layout.fouling : TOE_CLEARANCE,
        },
      ];
    }),
  );
}

describe('Mindestabstand Signal–Weiche', () => {
  it.each([
    ['Falkenried', network],
    ['Westhafen', startStation('westhafen', false).network],
  ])('hält in %s Abstand zu Grenzzeichen und Weichenspitze', (_, station) => {
    const list = placements(station);
    expect(list.length).toBeGreaterThan(30);
    for (const p of list)
      expect(p.distance, p.label).toBeGreaterThanOrEqual(p.minimum);
  });

  it('stellt die Gleissperrsignale der Westharfe auf gleicher Höhe auf', () => {
    const xs = ['Sp3w', 'Sp4w', 'Sp5w'].map((id) => {
      const s = network.signals.find((x) => x.id === id)!;
      return sample(
        network.edges[s.position.edgeId].geometry,
        s.position.distance,
      ).x;
    });
    for (const x of xs) expect(x).toBeCloseTo(xs[1], 0);
  });
});
