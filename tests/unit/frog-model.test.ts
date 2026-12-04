import { turnoutEquipmentAnchors } from '../../src/rendering/tracks/turnout-anchors';
import { turnoutTrackAnchors } from '../../src/rendering/tracks/turnout-track-anchors';
import { describe, expect, it } from 'vitest';
import {
  frogModel,
  FROG_GROOVE,
  FROG_REACH,
  FROG_PROFILE,
} from '../../src/rendering/tracks/frog-model';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';
import { outward, TRACK_GAUGE } from '../../src/simulation/trackwork';

const model = (side: 1 | -1) => {
  const n = turnoutStudyNetwork(side);
  return frogModel(n, n.switches[0]);
};

describe('Herzstückgeometrie', () => {
  it('spiegelt Spitze, Flügel und Radlenker zwischen Links- und Rechtsweiche', () => {
    const left = model(-1),
      right = model(1);
    const points = (m: ReturnType<typeof model>) => [
      ...m.nose,
      ...m.head,
      ...m.rails.flatMap((r) => r.points),
    ];
    const a = points(left),
      b = points(right);
    expect(a).toHaveLength(b.length);
    a.forEach((p, i) => {
      expect(p.x).toBeCloseTo(b[i].x);
      expect(p.y).toBeCloseTo(-b[i].y);
    });
  });

  it.each([-1, 1] as const)(
    'schließt ohne Sprung an die Fahrschienen an, Richtung %s',
    (side) => {
      const n = turnoutStudyNetwork(side),
        sw = n.switches[0],
        t = n.turnouts[0];
      const m = frogModel(n, sw);
      for (const r of m.rails.filter((r) => r.kind === 'core')) {
        const d = t.frogDistances[r.branch] + (FROG_REACH + 0.25);
        const p = outward(
          n.edges[sw.branches[r.branch]],
          sw.nodeId,
          d,
          ((r.branch === 0 ? side : -side) * TRACK_GAUGE) / 2,
        );
        const end = r.points.at(-1)!;
        expect(end.x).toBeCloseTo(p.x);
        expect(end.y).toBeCloseTo(p.y);
      }
    },
  );

  it.each([-1, 1] as const)(
    'lässt zwischen Flügel und Kern eine offene Spurrille, Richtung %s',
    (side) => {
      const n = turnoutStudyNetwork(side),
        sw = n.switches[0],
        t = n.turnouts[0];
      for (const rail of frogModel(n, sw).rails.filter(
        (r) => r.kind === 'wing',
      )) {
        const other = 1 - rail.branch;
        const inner = ((other === 0 ? side : -side) * TRACK_GAUGE) / 2;
        const core = outward(
          n.edges[sw.branches[other]],
          sw.nodeId,
          t.frogDistances[other] + 1.6,
          inner,
        );
        const wing = rail.points.at(-2)!;
        expect(
          Math.hypot(core.x - wing.x, core.y - wing.y) -
            (FROG_PROFILE.core.width + FROG_PROFILE.wing.width) / 2,
        ).toBeCloseTo(FROG_GROOVE);
      }
    },
  );
  it('hält die Spitze am Gleisanker, unabhängig von der Stellstangenseite', () => {
    const n = turnoutStudyNetwork(1),
      sw = n.switches[0];
    const before = frogModel(n, sw);
    const anchor = turnoutTrackAnchors(n, sw).frog;
    expect(before.nose[0]).toEqual({ x: anchor.x, y: anchor.y });
    expect(before.head[0]).toEqual({ x: anchor.x, y: anchor.y });
    turnoutEquipmentAnchors(n, sw, 'left');
    turnoutEquipmentAnchors(n, sw, 'right');
    expect(frogModel(n, sw)).toEqual(before);
  });
});
