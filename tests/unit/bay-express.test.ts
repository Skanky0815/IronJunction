import { expect, it } from 'vitest';
import { level } from '../../src/test-levels/levels/e2e-bay-schnellzug';
import {
  expressTrackGangways,
  expressTrackPose,
} from '../../src/rendering/express-coach-track';
import {
  expressAnchors,
  expressSeatSlots,
} from '../../src/rendering/express-coach-anchors';
import {
  placedExpressCoach,
  placedExpressDoors,
} from '../../src/rendering/express-coach-model';
import { expressVehicleVariant } from '../../src/rendering/express-coach-vehicle';
import { point, transform } from '../../src/rendering/modular/assembly';

for (const [key, pivot, base, length] of [
  ['bay01', 6, 2.5, 18.79],
  ['bay08', 6.6, 3.5, 19.725],
  ['bay11', 6.25, 3.5, 19.125],
] as const) {
  it(
    key + ' places the two bogies and their axles at the drawing dimensions',
    () => {
      const s = level.build(),
        v = s.vehicles[key],
        pose = expressTrackPose(s, v);
      expect(expressVehicleVariant(v)).toBe(key);
      expect(v.length).toBe(length);
      expect(
        Math.hypot(pose.front.x - pose.rear.x, pose.front.y - pose.rear.y),
      ).toBeCloseTo(2 * pivot, 4);
      expect(pose.front.angle).not.toBeCloseTo(pose.rear.angle, 3);
      const parts = placedExpressCoach(key),
        anchors = expressAnchors(key);
      for (const end of [-1, 1]) {
        expect(anchors['coupling:' + end].x).toBeCloseTo((end * length) / 2);
        expect(anchors['bogie:' + end].x).toBe(end * pivot);
        for (const axle of [-1, 1]) {
          expect(
            parts.find((p) => p.id === 'express:bogie:' + end + ':axle:' + axle)
              ?.position.x,
          ).toBeCloseTo(end * pivot + (axle * base) / 2);
        }
      }
      const seats = expressSeatSlots(key);
      expect(seats).toHaveLength(key === 'bay11' ? 64 : 28);
      for (const seat of seats) {
        expect(anchors[seat.id]).toEqual(seat.position);
        expect(seat.position.y).toBeGreaterThan(-0.54);
      }
    },
  );
  it(key + ' opens only the requested side and keeps both hinges fixed', () => {
    for (const side of [-1, 1]) {
      const closed = placedExpressDoors(key, 0, 0, side);
      const open = placedExpressDoors(key, 0, 1, side);
      expect(open).toHaveLength(4);
      for (const door of open) {
        expect(door.position).toEqual(
          closed.find((p) => p.id === door.id)?.position,
        );
        expect(Math.abs(door.angle)).toBeCloseTo(
          door.id.endsWith(':' + side) ? Math.PI * 0.48 : 0,
        );
      }
    }
  });
}
it('joins the opposite-facing coaches on the curve at the same seam', () => {
  const s = level.build();
  const seams = ['bay01', 'bay08'].map((id) => {
    const v = s.vehicles[id],
      pose = expressTrackPose(s, v);
    const connection = expressTrackGangways(s, v)[-1]!;
    return transform(connection.seam, point(pose.x, pose.y), pose.angle);
  });
  expect(seams[0].x).toBeCloseTo(seams[1].x, 6);
  expect(seams[0].y).toBeCloseTo(seams[1].y, 6);
});
