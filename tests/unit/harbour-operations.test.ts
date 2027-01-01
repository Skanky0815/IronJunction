import { describe, it, expect } from 'vitest';
import { levels } from '../../src/test-levels/levels/hafenumschlag';
import { source } from '../../src/levels/stock-displays';
import { COAL_PIVOTS } from '../../src/levels/westhafen/stock-displays';
import { loadingTarget } from '../../src/rendering/harbour-operations';
import { dockFrame } from '../../src/rendering/westhafen-cranes';
describe('Westhafen', () => {
  it('returns empty and parks when idle', () => {
    expect(dockFrame(11, true).loaded).toBe(true);
    expect(dockFrame(26, true).loaded).toBe(false);
    expect(dockFrame(11, false)).toEqual(dockFrame(0, true));
  });
  it.each([
    ['k2', 0],
    ['k3', 6],
  ] as const)('aims at a stationary wagon on %s', (track, target) => {
    const s = levels()
      .find((l) => l.id === 'betrieb-' + track)!
      .build();
    const p = s.network.nodes.k2e.point;
    const pivot = {
      ...p,
      x: p.x + COAL_PIVOTS[1],
      z: 0.038,
      angle: 0,
      kind: 'coalFrame' as const,
      source: source('k2', 'Kohle'),
    };
    expect(loadingTarget(s, pivot, 0)).toBe(target);
    s.consists[0].head += 12;
    expect(loadingTarget(s, pivot, 1)).toBeUndefined();
  });
});
