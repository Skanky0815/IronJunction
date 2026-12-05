import { slipOfSwitch } from '../../src/rendering/tracks/slip/slip-map-frame';
import { slipDriveModel } from '../../src/rendering/tracks/slip/slip-map-equipment';
import { describe, expect, it } from 'vitest';
import { createWorld } from '../../src/simulation/world';
import { signalWirePlacement } from '../../src/rendering/signal-wire-placement';
import { wireRuns } from '../../src/rendering/wire-route-model';
import type { WireRun } from '../../src/rendering/wire-route-model';
import { wireStrands } from '../../src/rendering/wire-route-strands';
import { wireRouteSpans } from '../../src/rendering/wire-route-segments';
import { mechanicalDriveModel } from '../../src/rendering/tracks/mechanical-drive-model';
import { turnoutDriveSide } from '../../src/rendering/tracks/turnout-anchors';
import { transform, point } from '../../src/rendering/modular/assembly';

describe('Karten-Drahtzugwege', () => {
  it('verbindet alle zugeordneten Geräte genau einmal und lässt Handweichen örtlich', () => {
    const n = createWorld().network,
      runs = wireRuns(n);
    const keys = runs.map((r) => `${r.kind}:${r.id}`);
    expect(new Set(keys).size).toBe(keys.length);
    for (const sw of n.switches) {
      const run = runs.find((r) => r.kind === 'switch' && r.id === sw.id);
      if (sw.hand) {
        expect(run).toBeUndefined();
        continue;
      }
      expect(run).toBeDefined();
      const model = slipOfSwitch(n, sw.id)
        ? slipDriveModel(n, sw, null)
        : mechanicalDriveModel(n, sw, turnoutDriveSide(n, sw), null);
      const ends = [model.anchors.wireIn, model.anchors.wireOut].map((p) =>
        transform(p, model.origin, model.yaw),
      );
      expect(wireStrands(run!).map((s) => s.at(-1))).toEqual(ends);
    }
    for (const sig of n.signals) {
      const matching = runs.filter(
        (r) => r.kind === 'signal' && r.id === sig.id,
      );
      expect(matching).toHaveLength(1);
      expect(wireStrands(matching[0]).map((s) => s.at(-1))).toEqual(
        signalWirePlacement(n, sig).ports,
      );
    }
  });

  it('hält die Leitungsgeometrie beim Umstellen einer Weiche ortsfest', () => {
    const n = createWorld().network,
      before = wireRuns(n);
    const sw = n.switches.find((s) => !s.hand)!;
    sw.active = sw.active === sw.branches[0] ? sw.branches[1] : sw.branches[0];
    expect(wireRuns(n)).toEqual(before);
    expect(
      before.every((r) =>
        wireStrands(r).every((s) =>
          s.every((p) => [p.x, p.y, p.z].every(Number.isFinite)),
        ),
      ),
    ).toBe(true);
  });

  it('fasst nahe Gleisquerungen zusammen und deckt auch parallele Gleisnähe ab', () => {
    const run: WireRun = {
      id: 'W',
      kind: 'switch',
      boxId: 'Fw',
      bank: null,
      bankYaw: 0,
      length: 12,
      baySegment: -1,
      ports: [point(), point()],
      points: [point(0, -6), point(0, 6)],
    };
    const tracks = [
      [point(-4, 0), point(4, 0)],
      [point(-4, 2), point(4, 2)],
    ];
    const spans = wireRouteSpans(run, tracks);
    const ducts = spans.filter((s) => s.kind === 'duct');
    expect(ducts).toHaveLength(1);
    expect(ducts[0].a.y).toBeLessThan(-1.3);
    expect(ducts[0].b.y).toBeGreaterThan(3.3);
    expect(spans.reduce((sum, s) => sum + s.length, 0)).toBeCloseTo(12, 9);
    const parallel = { ...run, points: [point(-5, 1), point(5, 1)] };
    expect(
      wireRouteSpans(parallel, tracks).some((s) => s.kind === 'duct'),
    ).toBe(true);
  });
});
