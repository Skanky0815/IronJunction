import { it, expect } from 'vitest';
import { westhafen } from '../../src/simulation/westhafen';
import { turnTable, tickTable } from '../../src/simulation/turntable';
import { transitions } from '../../src/simulation/track';
import { railPoint, nearestRail } from '../../src/rendering/track-projection';
import { setViewAngle } from '../../src/rendering/modular/assembly';

it('verriegelt fünf Stände und sperrt die Zufahrt beim Drehen', () => {
  const s = westhafen();
  const n = s.network;
  expect(
    n.crossings.filter((c) =>
      c.members.some((m) =>
        ['coal', 'coal2', 'bwz', 'shed', 'table', 'bwCoalLead'].includes(
          m.edgeId,
        ),
      ),
    ),
  ).toEqual([]);
  const c = s.consists.find((c) => c.id === 'hafenlok')!;
  c.path = [{ edgeId: 'table', direction: 1 }];
  c.head = 25;
  expect(() => turnTable(s, { stall: 2 })).toThrow();
  c.head = 19;
  for (const stall of [1, 2, 3, 4, 5]) {
    turnTable(s, { stall });
    expect(transitions(n, c.path[0])).toEqual([]);
    expect(() => turnTable(s, { stall: 1 })).toThrow();
    for (let i = 0; i < 420; i++) tickTable(s, 0.05);
    expect(transitions(n, c.path[0])).toEqual([
      { edgeId: 'stall' + stall, direction: 1 },
    ]);
    expect(transitions(n, { edgeId: 'shed', direction: 1 }).length).toBe(
      stall === 3 ? 1 : 0,
    );
  }
});

it('trifft Hochgleise und Rampen aus beiden Richtungen', () => {
  const n = westhafen().network;
  for (const a of [Math.PI / 4, (5 * Math.PI) / 4]) {
    setViewAngle(a, Math.PI / 5);
    for (const id of ['p1', 'p3', 'gx', 'gu']) {
      const g = n.edges[id].geometry;
      const d = g.length * 0.65;
      const hit = nearestRail(g, railPoint(g, d));
      expect(hit.distance).toBeCloseTo(d, 1);
    }
  }
});
