import { describe, expect, it } from 'vitest';
import { turnoutSleeperPlan } from '../../src/rendering/tracks/turnout-sleeper-plan';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';
import { offsetSample } from '../../src/simulation/geometry';

describe('Gemeinsamer Schwellenplan für Karte und Probe', () => {
  it('spiegelt die Weichenschwellen einschließlich der gedrehten Abzweigschwellen', () => {
    const left = turnoutSleeperPlan(turnoutStudyNetwork(-1));
    const right = turnoutSleeperPlan(turnoutStudyNetwork(1));
    expect(left).toHaveLength(right.length);
    for (let i = 0; i < left.length; i++) {
      expect(left[i].point.x).toBeCloseTo(right[i].point.x);
      expect(left[i].point.y).toBeCloseTo(-right[i].point.y);
      expect(Math.sin(left[i].yaw)).toBeCloseTo(-Math.sin(right[i].yaw));
      expect(left[i].paired).toBe(right[i].paired);
    }
  });

  it.each([-1, 1] as const)(
    'richtet die letzte Abzweigschwelle senkrecht zum abzweigenden Gleis aus, Richtung %s',
    (side) => {
      const n = turnoutStudyNetwork(side);
      const last = turnoutSleeperPlan(n)
        .filter(
          (s) =>
            Object.keys(s.contacts).length === 1 &&
            s.contacts.branch !== undefined,
        )
        .at(-1)!;
      const p = offsetSample(n.edges.branch.geometry, last.contacts.branch, 0);
      expect(last.point.x).toBeCloseTo(p.x);
      expect(last.point.y).toBeCloseTo(p.y);
      expect(last.yaw).toBeCloseTo(p.angle);
      expect(Math.abs(last.yaw)).toBeGreaterThan(0.1);
    },
  );
});
