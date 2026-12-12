import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { pairRoutes } from '../../src/ui/route/route-pairs';

describe('opposing route knebels', () => {
  it('keeps main and shunting routes distinct on the same station track', () => {
    const { network } = createWorld();
    const pairs = pairRoutes(network, routeCatalog(network, 'Fw'));
    const trackTwo = (signal: string) =>
      pairs.find(
        (pair) =>
          pair.forward.signalId === signal && pair.forward.edgeId === 'g1',
      );
    expect(trackTwo('A')?.backward?.signalId).toBe('Q2');
    expect(trackTwo('SpW')?.backward?.signalId).toBe('Sp2w');
  });

  it('preserves every route exactly once, including alternatives and unpaired routes', () => {
    const { network } = createWorld();
    for (const box of network.interlockings) {
      const routes = routeCatalog(network, box.id);
      const paired = pairRoutes(network, routes).flatMap((pair) => [
        pair.forward,
        ...(pair.backward ? [pair.backward] : []),
      ]);
      expect(paired.map((route) => route.id).sort()).toEqual(
        routes.map((route) => route.id).sort(),
      );
    }
  });
});
