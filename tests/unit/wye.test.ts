import { expect, it } from 'vitest';
import { symmetricTurnout } from '../../src/levels/track-curves';
import { composite, sample } from '../../src/simulation/geometry';
import {
  geometryIssues,
  clearanceMarker,
  isSymmetricTurnout,
  symmetricBranch,
} from '../../src/simulation/trackwork';
import {
  turnoutStudyNetwork,
  wyeStudyNetwork,
} from '../../src/rendering/tracks/turnout-study-network';
import { turnoutJunction } from '../../src/rendering/tracks/turnout-junction';
import { mapTurnoutSleepers } from '../../src/rendering/tracks/map-turnout-sleepers';
import {
  checkRoute,
  unguardedRuns,
} from '../../src/rendering/tracks/slip/slip-check';
import { lanternSymbolParts } from '../../src/rendering/switch-lantern-symbols';

it.each([0, Math.PI - 0.02, -1.3])(
  'spiegelt die Äste an der Einfahrt mit Winkel %s',
  (heading) => {
    const point = { x: 18, y: -56 };
    const arms = symmetricTurnout({ point, heading });
    const a = composite(arms.left.segments);
    const b = composite(arms.right.segments);
    expect(a.length).toBeCloseTo(b.length, 6);
    const offset = (p: typeof point) =>
      (p.y - point.y) * Math.cos(heading) - (p.x - point.x) * Math.sin(heading);
    for (const distance of [2, 10, 25, 50, a.length]) {
      const left = offset(sample(a, distance));
      expect(left).toBeLessThan(0);
      expect(offset(sample(b, distance))).toBeCloseTo(-left, 6);
    }
    expect(arms.right.end.heading - arms.left.end.heading).toBeCloseTo(
      Math.atan(1 / 12),
      7,
    );
  },
);

it('trägt und führt beide Fahrwege der Y-Weiche bis hinter das Herzstück', () => {
  const n = wyeStudyNetwork();
  const sw = n.switches[0];
  expect(geometryIssues(n, [])).toEqual([]);
  const m = turnoutJunction(n, sw)!;
  expect(m.routes).toHaveLength(2);
  for (const route of m.routes) {
    const report = checkRoute(m, route.id);
    expect(report.conflicts).toEqual([]);
    expect(report.longestGap).toBeLessThanOrEqual(0.05);
    expect(unguardedRuns(m, route.id)).toEqual([]);
  }
  expect(m.frog.sa).toBeCloseTo(m.frog.sb, 3);
  expect(clearanceMarker(n, sw.id).y).toBeCloseTo(0, 5);
});

it('richtet durchgehende Schwellen an der Winkelhalbierenden aus', () => {
  const n = wyeStudyNetwork();
  const shared = mapTurnoutSleepers(n, n.switches[0]).filter(
    (s) => Object.keys(s.contacts).length === 2,
  );
  expect(shared.length).toBeGreaterThan(50);
  for (const s of shared) {
    expect(s.point.y).toBeCloseTo(0, 6);
    expect(s.yaw).toBeCloseTo(0, 6);
    expect(s.contacts.left).toBeCloseTo(s.contacts.right, 4);
    expect(s.low).toBeCloseTo(-s.high, 4);
  }
});

it('zeigt zur Spitze zwei entgegengesetzte Pfeile und rückwärts die Scheibe', () => {
  for (const right of [false, true]) {
    const n = wyeStudyNetwork(right);
    expect(symmetricBranch(n, n.switches[0])).toBe(right ? 'right' : 'left');
  }
  for (const side of [-1, 1] as const) {
    const n = turnoutStudyNetwork(side);
    expect(isSymmetricTurnout(n, n.switches[0])).toBe(false);
    const [front, back, branch, rear] = lanternSymbolParts(side, 'wye');
    const opposite = lanternSymbolParts(side === 1 ? -1 : 1);
    expect(front.shapes).toEqual(opposite[2].shapes);
    expect(front.shapes).not.toEqual(branch.shapes);
    expect(back.shapes).toEqual(rear.shapes);
  }
});
