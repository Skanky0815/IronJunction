import { describe, expect, it } from 'vitest';
import {
  tongueTravel,
  tongueBranchTravel,
  TONGUE_FOLLOW_DELAY,
  TONGUE_DURATION,
} from '../../src/rendering/tracks/tongue-motion';
import { tongueModel } from '../../src/rendering/tracks/tongue-model';
import { turnoutStudyNetwork } from '../../src/rendering/tracks/turnout-study-network';

describe('Mechanischer Stellvorgang', () => {
  it('bewegt in beide Richtungen stetig zwischen den Endlagen', () => {
    const n = turnoutStudyNetwork(1, true),
      sw = n.switches[0];
    const reverse = { ...sw, active: sw.branches[0] };
    let last = 0;
    for (let i = 0; i <= 20; i++) {
      const time = (i * TONGUE_DURATION) / 20;
      const travel = tongueTravel(sw, time);
      expect(travel).toBeGreaterThanOrEqual(last);
      expect(travel - last).toBeLessThan(0.08);
      expect(tongueTravel(reverse, TONGUE_DURATION - time)).toBeCloseTo(travel);
      last = travel;
    }
    expect(last).toBe(1);
    expect(tongueTravel(reverse, TONGUE_DURATION)).toBe(0);
  });

  it.each([-1, 1] as const)(
    'verschiebt beide Stangenanschlüsse gemeinsam und hält die Zungenwurzeln fest, Richtung %s',
    (side) => {
      const n = turnoutStudyNetwork(side),
        sw = n.switches[0];
      const rest = [0, 1].map((branch) => tongueModel(n, sw, branch, 0));
      for (const travel of [0.25, 0.5, 0.75, 1]) {
        const moving = [0, 1].map((branch) =>
          tongueModel(n, sw, branch, travel),
        );
        const offsets = moving.map(
          (m, i) => m.attachment.y - rest[i].attachment.y,
        );
        expect(Math.abs(offsets[0] - offsets[1])).toBeLessThan(0.001);
        expect(offsets.every((dy) => dy * side < 0)).toBe(true);
        moving.forEach((m, i) => {
          expect(m.heel.x).toBeCloseTo(rest[i].heel.x);
          expect(m.heel.y).toBeCloseTo(rest[i].heel.y);
        });
      }
    },
  );
  it('lässt die schließende Zunge nachziehen und kehrt ohne Sprung um', () => {
    const n = turnoutStudyNetwork(1, true),
      sw = n.switches[0];
    const reverse = { ...sw, active: sw.branches[0] };
    const time = TONGUE_FOLLOW_DELAY / 2;
    expect(tongueBranchTravel(sw, time, 0)).toBeGreaterThan(0);
    expect(tongueBranchTravel(sw, time, 1)).toBe(0);
    for (const t of [0, 0.1, 0.4, 0.8, TONGUE_DURATION])
      for (const branch of [0, 1])
        expect(tongueBranchTravel(sw, t, branch)).toBeCloseTo(
          tongueBranchTravel(reverse, TONGUE_DURATION - t, branch),
        );
  });
});
