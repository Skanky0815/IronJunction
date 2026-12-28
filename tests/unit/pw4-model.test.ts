import { axlesOf } from '../../src/ui/sound/rolling-axles';
import { saxBaggagePreview } from '../../src/review/sax-baggage-preview';
import { describe, expect, it } from 'vitest';
import { placedPw4 } from '../../src/rendering/pw4-model';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { pw4VehicleVariant } from '../../src/rendering/pw4-vehicle';
import { expressTrackGangways } from '../../src/rendering/express-coach-track';
import { bogieTrackPose } from '../../src/rendering/cc-track-pose';
import { level } from '../../src/test-levels/levels/pw4-kurve';
import { PW4 } from '../../src/rendering/pw4-spec';
import { pw4BodyHalf, pw4RoofHalf } from '../../src/rendering/pw4-roof-profile';
describe('Pw4ü construction and track connections', () => {
  it.each(['gangway', 'plain', 'sax241a', 'sax241b'] as const)(
    'has usable anchors and four independently moving doors for %s',
    (v) => {
      const closed = placedPw4(v),
        opened = placedPw4(v, 0, 1);
      expect(
        closed.filter((p) => p.id.includes(':sliding-door:')),
      ).toHaveLength(4);
      for (const e of [-1, 1]) {
        for (const name of [
          `coupling:${e}`,
          `couplingTrigger:${e}`,
          `shunter:${e}`,
          `bogie:${e}`,
          ...[-1, 1].flatMap((s) => [
            `tail:${e}:${s}`,
            `buffer:${e}:${s}`,
            `boarding:${e}:${s}`,
          ]),
        ]) {
          expect(assemblyAnchor(closed, 'pw4', name)).toBeDefined();
        }
      }
      for (const p of opened.filter((p) => p.id.includes(':sliding-door:'))) {
        expect(
          p.position.x - closed.find((c) => c.id === p.id)!.position.x,
        ).toBeCloseTo(PW4.doorTravel);
      }
      expect(
        closed.filter((p) => p.id.startsWith('pw4:gangway:')),
      ).toHaveLength(v === 'plain' ? 0 : 2);
    },
  );
  it('shares each curved gangway seam with its actual neighbour and excludes the plain van', () => {
    const s = level.build(),
      ids = s.consists[0].vehicleIds;
    const index = ids.findIndex(
      (id) => pw4VehicleVariant(s.vehicles[id]) === 'gangway',
    );
    const a = s.vehicles[ids[index]],
      b = s.vehicles[ids[index + 1]];
    const pa = bogieTrackPose(s, a, PW4.bogie),
      pb = bogieTrackPose(s, b, 6.5);
    const ca = expressTrackGangways(s, a)[-a.facing],
      cb = expressTrackGangways(s, b)[b.facing];
    const sa = transform(ca!.seam, point(pa.x, pa.y), pa.angle);
    const sb = transform(cb!.seam, point(pb.x, pb.y), pb.angle);
    expect(sa.x).toBeCloseTo(sb.x, 8);
    expect(sa.y).toBeCloseTo(sb.y, 8);
    expect(expressTrackGangways(s, a)[a.facing]).toBeUndefined();
    const plainIndex = ids.findIndex(
      (id) => pw4VehicleVariant(s.vehicles[id]) === 'plain',
    );
    expect(expressTrackGangways(s, s.vehicles[ids[plainIndex]])).toEqual({});
    for (const id of [ids[plainIndex - 1], ids[plainIndex + 1]]) {
      const neighbour = s.vehicles[id];
      const end =
        id === ids[plainIndex - 1] ? -neighbour.facing : neighbour.facing;
      expect(expressTrackGangways(s, neighbour)[end]).toBeUndefined();
    }
  });
  it('provides actual tail anchors at the body and right buffer and keeps metric roof taper', () => {
    const s = level.build();
    for (const v of Object.values(s.vehicles).filter((v) =>
      pw4VehicleVariant(v),
    )) {
      for (const e of [-1, 1] as const) {
        const anchors = vehicleTailAnchors(v, e);
        expect(anchors.evidence).toBe('model');
        expect(anchors.upper).toHaveLength(2);
        expect(
          anchors.upper.every(
            (p) => Number.isFinite(p.x) && Math.abs(p.y) < PW4.endHalfWidth,
          ),
        ).toBe(true);
        expect(anchors.disc.y).toBe(-e * 0.875);
      }
    }
    expect(pw4RoofHalf(PW4.end) - pw4BodyHalf(PW4.end)).toBeCloseTo(0.14);
    expect(pw4RoofHalf(0)).toBeGreaterThan(pw4RoofHalf(PW4.end));
  });
});

it.each(['sax241a', 'sax241b'] as const)(
  'matches %s rail joint sounds to the four model axles',
  (key) => {
    const wheels = placedPw4(key)
      .filter((p) => p.id.includes(':axle:'))
      .map((p) => p.position.x)
      .sort((a, b) => a - b);
    expect(wheels).toEqual([-7.25, -4.75, 4.75, 7.25]);
    expect(axlesOf(saxBaggagePreview(key)).sort((a, b) => a - b)).toEqual(
      wheels,
    );
  },
);
