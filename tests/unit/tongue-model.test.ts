import { describe, expect, it } from 'vitest';
import { tongueModel } from '../../src/rendering/tracks/tongue-model';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';
import { outward, TRACK_GAUGE } from '../../src/simulation/trackwork';

describe('Zungen der Weichenprobe', () => {
  it.each([-1, 1] as const)(
    'schließt in beiden Stellungen hinten an die Schiene an, Richtung %s',
    (side) => {
      for (const active of [false, true]) {
        const n = turnoutStudyNetwork(side, active),
          sw = n.switches[0];
        for (const branch of [0, 1]) {
          const model = tongueModel(n, sw, branch);
          const inner = ((branch === 0 ? side : -side) * TRACK_GAUGE) / 2;
          const expected = outward(
            n.edges[sw.branches[branch]],
            sw.nodeId,
            n.turnouts[0].tongueLength + 0.3,
            inner,
          );
          expect(model.heel.x).toBeCloseTo(expected.x);
          expect(model.heel.y).toBeCloseTo(expected.y);
          expect(model.closed).toBe(sw.active === sw.branches[branch]);
        }
      }
    },
  );

  it('spiegelt die Spitzen und hält die Öffnung zwischen null und 22 Zentimetern', () => {
    for (const branch of [0, 1]) {
      const a = turnoutStudyNetwork(-1),
        b = turnoutStudyNetwork(1);
      const left = tongueModel(a, a.switches[0], branch);
      const right = tongueModel(b, b.switches[0], branch);
      expect(left.tip.x).toBeCloseTo(right.tip.x);
      expect(left.tip.y).toBeCloseTo(-right.tip.y);
      const other = turnoutStudyNetwork(1, true);
      const moved = tongueModel(other, other.switches[0], branch);
      const travel = Math.hypot(
        moved.tip.x - right.tip.x,
        moved.tip.y - right.tip.y,
      );
      expect(travel).toBeGreaterThan(0.15);
      expect(travel).toBeLessThan(0.22);
    }
  });
});
