import {
  isModeledVehicle,
  containsVehicle,
} from '../../src/rendering/vehicle-layout';
import { expect, it } from 'vitest';
import { expressGameSetup } from '../../src/review/express-game-setup';
import {
  expressTrackPose,
  expressTrackGangways,
} from '../../src/rendering/express-coach-track';
import {
  isExpressVehicle,
  expressVehicleVariant,
} from '../../src/rendering/express-coach-vehicle';
import { point, transform } from '../../src/rendering/modular/assembly';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { validateSave } from '../../src/persistence/save';
it.each([false, true])(
  'keeps real coach pivots and connected seams aligned, curve %s',
  (curve) => {
    const s = expressGameSetup(curve);
    expect(validateSave(structuredClone(s))).toEqual(s);
    const train = s.consists.find(
      (c) => c.id === (curve ? 'uebergabe' : 'c1'),
    )!;
    const cars = train.vehicleIds
      .map((id) => s.vehicles[id])
      .filter(isExpressVehicle);
    expect(cars.map(expressVehicleVariant)).toEqual([
      'c4u',
      'bc4u',
      'ab4u',
      'b4u',
    ]);
    cars.forEach((v, i) => {
      const pose = expressTrackPose(s, v),
        connections = expressTrackGangways(s, v);
      expect(
        Math.hypot(pose.front.x - pose.rear.x, pose.front.y - pose.rear.y),
      ).toBeCloseTo(13, 4);
      expect(vehicleTailAnchors(v, -1).evidence).toBe('model');
      expect(wagonPersonnelAnchor(v, -1)).not.toBeNull();
      if (!i) expect(connections[v.facing]).toBeUndefined();
      if (!i) return;
      const a = cars[i - 1],
        previous = expressTrackPose(s, a),
        other = expressTrackGangways(s, a)[-a.facing]!;
      const left = transform(
        other.seam,
        point(previous.x, previous.y),
        previous.angle,
      );
      const right = transform(
        connections[v.facing]!.seam,
        point(pose.x, pose.y),
        pose.angle,
      );
      expect(Math.hypot(left.x - right.x, left.y - right.y)).toBeLessThan(1e-8);
    });
  },
);
it('collapses gangways when adjacent coaches are separated into another consist', () => {
  const s = expressGameSetup();
  const train = s.consists.find((c) => c.id === 'c1')!;
  const ids = train.vehicleIds.splice(3);
  s.consists.push({ ...train, id: 'getrennt', vehicleIds: ids });
  const last = s.vehicles[train.vehicleIds.at(-1)!];
  expect(expressTrackGangways(s, last)[-last.facing]).toBeUndefined();
});
it('routes all purchased corridor coaches through the central model and raised body hit area', () => {
  const s = expressGameSetup();
  for (const v of Object.values(s.vehicles).filter(isExpressVehicle)) {
    const pose = { ...expressTrackPose(s, v), id: v.id, offstage: false };
    expect(isModeledVehicle(v)).toBe(true);
    expect(containsVehicle(v, pose, { x: pose.x, y: pose.y - 2 }, 0)).toBe(
      true,
    );
  }
});
