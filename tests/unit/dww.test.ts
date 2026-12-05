import { describe, expect, it } from 'vitest';
import { junctionModel } from '../../src/rendering/tracks/slip/junction-model';
import {
  checkRoute,
  inside,
  slipMaterial,
  unguardedRuns,
} from '../../src/rendering/tracks/slip/slip-check';
import { dwwFrogs } from '../../src/rendering/tracks/slip/dww-model';
import {
  divergence,
  tongueHeel,
  tongueToe,
} from '../../src/rendering/tracks/slip/slip-tongues';
import {
  HALF_GAUGE,
  routePoint,
} from '../../src/rendering/tracks/slip/slip-routes';

describe('Dreiwegweiche 190-1:9', () => {
  const model = junctionModel('dww');

  it('versetzt das zweite Zungenpaar hinter die Wurzeln des ersten', () => {
    const [first, second] = model.switches,
      heels = model.tongues
        .filter((t) => t.switchId === first.id)
        .map((t) => tongueHeel(t));
    expect(second.stock.at).toBeGreaterThan(Math.max(...heels));
    for (const t of model.tongues)
      expect(divergence(t, tongueToe(t)).delta).toBeLessThan(0.007);
  });

  it('bildet ein Mittelherzstück und zwei äußere Herzstücke', () => {
    const frogs = dwwFrogs(model.routes).map((f) => [
      `${f.a.route.id}${f.a.side}/${f.b.route.id}${f.b.side}`,
      f.a.route.point(f.sa).x,
    ]);
    expect(frogs.map((f) => f[0])).toEqual(['C1-1/C21', 'C1-1/A1', 'C21/A-1']);
    expect(frogs[0][1]).toBeLessThan(frogs[1][1] as number);
  });

  it('hält auf allen drei Fahrwegen die Spurkranzrillen frei, trägt jede Lauffläche und führt an jedem Herzstück', () => {
    for (const r of model.routes) {
      const report = checkRoute(model, r.id);
      expect(report.conflicts, r.id).toEqual([]);
      expect(report.longestGap, r.id).toBe(0);
      expect(unguardedRuns(model, r.id), r.id).toEqual([]);
    }
  });

  it('sperrt die Rille bei falscher Zungenstellung', () => {
    const a = model.routes.find((r) => r.id === 'A')!,
      wrong = slipMaterial(model, 'C2');
    const blocked = Array.from({ length: 300 }, (_, i) => i * 0.05).some((s) =>
      wrong.some((x) => inside(x, routePoint(a, s, -HALF_GAUGE + 0.02))),
    );
    expect(blocked).toBe(true);
  });
});
