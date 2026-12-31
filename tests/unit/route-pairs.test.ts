import { describe, expect, it } from 'vitest';
import { startStation } from '../../src/simulation/district';
import { createWorld } from '../../src/simulation/world';
import { routeCatalog } from '../../src/simulation/detected-routes';
import { pairRoutes, routeColumns } from '../../src/ui/route/route-pairs';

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
    expect(trackTwo('A')?.backward?.partnerSignalId).toBe('Sp2w');
    expect(trackTwo('SpW')).toBeDefined();
    expect(trackTwo('SpW')?.backward).toBeUndefined();
  });

  it('groups the main and industry routes of each station track in Fo', () => {
    const { network } = createWorld();
    const pairs = pairRoutes(network, routeCatalog(network, 'Fo'));
    const columns = routeColumns(pairs);
    expect(columns.flat()).toHaveLength(pairs.length);
    for (const [i, column] of columns.slice(0, 5).entries()) {
      expect(column.map((pair) => pair.forward.path[0].edgeId)).toEqual(
        Array(3).fill('g' + i),
      );
      expect(column.slice(1).map((pair) => pair.forward.edgeId)).toEqual([
        'sawLead',
        'mineLead',
      ]);
    }
  });

  it('fills the route columns without gaps on every station', () => {
    for (const station of ['falkenried', 'westhafen'] as const) {
      const { network } = startStation(station, false);
      for (const box of network.interlockings) {
        const pairs = pairRoutes(network, routeCatalog(network, box.id));
        const sizes = routeColumns(pairs).map((column) => column.length);
        expect(sizes.reduce((sum, size) => sum + size, 0)).toBe(pairs.length);
        expect(Math.max(0, ...sizes)).toBeLessThanOrEqual(3);
        if (sizes.length)
          expect(Math.max(...sizes) - Math.min(...sizes)).toBeLessThan(2);
      }
    }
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
