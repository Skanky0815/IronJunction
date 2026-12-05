import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { turnoutJunction } from '../../src/rendering/tracks/turnout-junction';
import { junctionAttachment } from '../../src/rendering/tracks/turnout-junction-parts';
import {
  checkRoute,
  unguardedRuns,
} from '../../src/rendering/tracks/slip/slip-check';
import { slipSwitchIds } from '../../src/rendering/tracks/slip/slip-map-frame';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';

describe('Einfache Weichen aus dem Weichenkern', () => {
  const n = createWorld().network,
    slips = slipSwitchIds(n),
    plain = n.switches.filter((sw) => !slips.has(sw.id));

  it('baut jede einfache Netzweiche mit dem Herzstück an der Stelle des Netzes', () => {
    for (const sw of plain) {
      const m = turnoutJunction(n, sw)!,
        layout = n.turnouts.find((t) => t.switchId === sw.id)!;
      expect(m, sw.id).not.toBeNull();
      expect(m.frog.sb).toBeCloseTo(layout.frogDistances[0], 1);
      expect(m.frog.sa).toBeCloseTo(layout.frogDistances[1], 1);
    }
    for (const id of slips)
      expect(
        turnoutJunction(
          n,
          n.switches.find((s) => s.id === id)!,
        ),
      ).toBeNull();
  });

  it('hält beide Fahrwege frei, trägt die Laufflächen und führt am Herzstück', () => {
    for (const sw of plain) {
      const m = turnoutJunction(n, sw)!;
      for (const r of m.routes) {
        const report = checkRoute(m, r.id);
        expect(report.conflicts, `${sw.id} ${r.id}`).toEqual([]);
        expect(report.longestGap, `${sw.id} ${r.id}`).toBeLessThanOrEqual(0.05);
        expect(unguardedRuns(m, r.id), `${sw.id} ${r.id}`).toEqual([]);
      }
    }
  });

  it('unterscheidet gespiegelte Weichen mit gleichen Kantennamen', () => {
    const left = turnoutStudyNetwork(1),
      right = turnoutStudyNetwork(-1);
    expect(turnoutJunction(left, left.switches[0])!.switches[0].side).toBe(1);
    expect(turnoutJunction(right, right.switches[0])!.switches[0].side).toBe(
      -1,
    );
  });

  it('bewegt den Stangenanschluss mit der Zunge', () => {
    const sw = plain[0];
    const a = junctionAttachment(n, sw, 1, 0)!,
      b = junctionAttachment(n, sw, 1, 1)!;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeGreaterThan(0.05);
  });
});
