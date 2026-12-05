import { describe, expect, it } from 'vitest';
import {
  FROG_DISTANCE,
  slipModel,
} from '../../src/rendering/tracks/slip/slip-profiles';
import {
  checkRoute,
  inside,
  slipMaterial,
  unguardedRuns,
} from '../../src/rendering/tracks/slip/slip-check';
import {
  divergence,
  tongueHeel,
  tongueOutline,
  tongueToe,
} from '../../src/rendering/tracks/slip/slip-tongues';
import {
  HALF_GAUGE,
  SLIP_TOE,
  routePoint,
} from '../../src/rendering/tracks/slip/slip-routes';

const variants = ['ekw', 'dkw'] as const;

describe('EKW und DKW 49-190-1:9', () => {
  it('legt Herzstücke, Bogenanfänge und Zungen wie die Vorlage', () => {
    expect(FROG_DISTANCE).toBeCloseTo(12.95, 1);
    expect(SLIP_TOE).toBeCloseTo(10.52, 1);
    for (const t of slipModel('dkw').tongues.filter((t) =>
      ['A', 'B'].includes(t.stock.id),
    )) {
      const toe = tongueToe(t);
      expect(Math.abs(divergence(t, toe).stockS)).toBeCloseTo(9.0, 0);
      expect(tongueHeel(t, toe) - toe).toBeGreaterThan(5);
    }
  });

  for (const variant of variants)
    it(`hält in der ${variant.toUpperCase()} alle Spurkranzrillen frei und trägt jede Lauffläche`, () => {
      const model = slipModel(variant);
      for (const r of model.routes) {
        const report = checkRoute(model, r.id);
        expect(report.conflicts, `${variant} ${r.id}`).toEqual([]);
        expect(report.longestGap, `${variant} ${r.id}`).toBe(0);
      }
    });

  it('erkennt eine falsche Zungenstellung als gesperrte Rille', () => {
    const model = slipModel('ekw'),
      a = model.routes.find((r) => r.id === 'A')!,
      wrong = slipMaterial(model, 'C1');
    const blocked = Array.from(
      { length: 400 },
      (_, i) => a.start + i * 0.09,
    ).some((s) =>
      wrong.some((x) => inside(x, routePoint(a, s, -HALF_GAUGE + 0.02))),
    );
    expect(blocked).toBe(true);
  });

  it('führt die Räder an den spitzen Herzstücken und begrenzt die ungeführte Länge an den stumpfen', () => {
    for (const variant of variants) {
      const model = slipModel(variant);
      for (const r of model.routes)
        for (const run of unguardedRuns(model, r.id)) {
          expect(
            Math.abs((run.from + run.to) / 2),
            `${variant} ${r.id}`,
          ).toBeLessThan(1);
          expect(run.to - run.from).toBeLessThan(0.45);
        }
    }
  });

  it('legt geschlossene Zungen an die Backenschiene und hält offene Innenzungen getrennt', () => {
    const model = slipModel('dkw');
    for (const t of model.tongues)
      expect(divergence(t, tongueToe(t)).delta).toBeLessThan(0.007);
    const material = slipMaterial(model, 'A').filter((s) =>
      s.id.startsWith('tongue'),
    );
    for (const a of material)
      for (const b of material.filter((x) => x !== a))
        expect(
          a.outline.some((p) => inside(b, p)),
          `${a.id} / ${b.id}`,
        ).toBe(false);
    expect(tongueOutline(model.tongues[0], false).length).toBeGreaterThan(10);
  });
});
