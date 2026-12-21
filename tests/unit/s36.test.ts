import { expect, it } from 'vitest';
import { level } from '../../src/test-levels/levels/e2e-s36-schnellzug';
import { vehiclePartPoses } from '../../src/simulation/vehicle-part-poses';
import { S36 } from '../../src/shared/s36-geometry';
import { waterFillingAnchors } from '../../src/shared/vehicle-service-anchors';
import { sandFillingAnchors } from '../../src/shared/vehicle-sand-anchors';
import { coalFillingAnchors } from '../../src/shared/coal-service-anchors';
import { s36Anchors } from '../../src/rendering/s36-anchors';
import { s9Lamps } from '../../src/rendering/s9-game-lamps';
import { drive } from '../../src/rendering/s36-gear';
import { placedS36 } from '../../src/rendering/s36-model';
import { s36Bogies } from '../../src/rendering/world-view-s36';
import {
  assemblyAnchor,
  transform,
} from '../../src/rendering/modular/assembly';

it.each([1, -1] as const)(
  'keeps S 3/6 inlets on the right part of the curved express facing %i',
  (facing) => {
    const s = level.build(),
      v = s.vehicles['s36-3673'];
    v.facing = facing;
    expect(s.consists[0].vehicleIds).toHaveLength(7);
    const [engine, tender] = vehiclePartPoses(s, v.id);
    expect(engine.angle).not.toBeCloseTo(tender.angle, 3);
    for (const [key, anchors] of Object.entries({
      water: waterFillingAnchors,
      coal: coalFillingAnchors,
      sand: sandFillingAnchors,
    })) {
      const points = anchors(v.model, engine, { engine, tender });
      expect(points).toHaveLength(key === 'water' ? 2 : 1);
      for (const a of points) {
        const unit = key === 'sand' ? 'engine' : 'tender';
        expect(a.part).toBe(unit);
        const pose = unit === 'engine' ? engine : tender;
        const parts = placedS36(pose.angle, false, 0, 'green', {}, unit);
        const name =
          key === 'water'
            ? a.id === 'water-left'
              ? 'water:-1'
              : 'water:1'
            : key;
        const q = assemblyAnchor(parts, 's36', name)!;
        expect(q.x + pose.x).toBeCloseTo(a.position.x, 7);
        expect(q.y + pose.y).toBeCloseTo(a.position.y, 7);
        expect(q.z).toBeCloseTo(a.position.z, 7);
      }
    }
  },
);
it('steers both tender trucks and carrying axles independently of the drivers', () => {
  const s = level.build(),
    v = s.vehicles['s36-3673'];
  const [engine, tender] = vehiclePartPoses(s, v.id);
  const bogies = {
    ...s36Bogies(s, v, { ...engine, partId: 'engine' }),
    ...s36Bogies(s, v, { ...tender, partId: 'tender' }),
  };
  for (const [a, b] of [
    [S36.front, S36.rear],
    [S36.leading, S36.trailing],
  ])
    expect(bogies[a].yaw * bogies[b].yaw).toBeLessThan(0);
  const parts = placedS36(0, true, 1, 'green', { bogies });
  const angle = (x: number) =>
    parts.find((q) => q.id === 's36:axle:' + x)!.angle;
  expect(angle(9.1)).toBe(angle(6.95));
  expect(angle(9.1)).not.toBeCloseTo(0, 4);
  expect(angle(3.32)).toBe(0);
  expect(parts.filter((q) => q.id.startsWith('s36:axle:'))).toHaveLength(10);
});
it('keeps the third lamp on the opening door and moves both covers and the crank', () => {
  const closed = placedS36(0.42),
    opened = placedS36(0.42, false, 1, 'green', { door: 1, water: 1, sand: 1 });
  const find = (id: string) => opened.find((q) => q.id === 's36:' + id)!;
  const door = find('smokebox-door');
  const lamp = find('lamp:1:0');
  expect(lamp.position).toEqual(
    transform(lamp.origin, door.position, door.angle),
  );
  expect(lamp.position.x).toBeCloseTo(
    assemblyAnchor(opened, 's36', 'lamp:1:0')!.x,
    8,
  );
  for (const id of [
    'hatch:water:-1',
    'hatch:water:1',
    'hatch:sand',
    'rods:1',
  ]) {
    const q = find(id);
    expect(q.shapes).not.toEqual(closed.find((r) => r.id === q.id)!.shapes);
  }
});

it('keeps the S 3/6 valve gear continuous on both sides through a revolution', () => {
  const distance = (a: typeof S36.coal, b: typeof S36.coal) =>
    Math.hypot(a.x - b.x, a.z - b.z);
  let previous = s36Anchors(0, true, {});
  for (let i = 1; i <= 720; i++) {
    const current = s36Anchors((i * Math.PI) / 360, true, {});
    for (const side of [-1, 1]) {
      const at = (key: string) => current[key + ':' + side];
      expect(distance(at('upper'), at('joint'))).toBeCloseTo(
        drive.combinationLength,
        6,
      );
      expect(distance(at('lower'), at('union'))).toBeCloseTo(0.5, 5);
      for (const name of ['upper', 'slide', 'lower']) {
        expect(distance(at(name), previous[name + ':' + side])).toBeLessThan(
          0.005,
        );
      }
    }
    previous = current;
  }
});

it.each([1, -1] as const)(
  'matches lamps, couplers and drawbar ends on the curve facing %i',
  (facing) => {
    const s = level.build(),
      v = s.vehicles['s36-3673'];
    v.facing = facing;
    const poses = vehiclePartPoses(s, v.id);
    const lights: { x: number; y: number; z: number; red: boolean }[] = [];
    s9Lamps(
      (p, _angle, red) => lights.push({ ...p, red }),
      v,
      'train',
      s,
      true,
    );
    expect(lights).toHaveLength(4);
    const joints = poses.map((pose) => {
      const unit = pose.partId === 'engine' ? 'engine' : 'tender';
      const end = unit === 'engine' ? 1 : -1;
      const parts = placedS36(pose.angle, false, 0, 'green', {}, unit);
      const anchor = (key: string) => {
        const q = assemblyAnchor(parts, 's36', key)!;
        return { ...q, x: q.x + pose.x, y: q.y + pose.y };
      };
      for (const side of [-1, 1]) {
        const q = anchor('light:' + end + ':' + side);
        expect(lights).toContainEqual({
          x: expect.closeTo(q.x, 6),
          y: expect.closeTo(q.y, 6),
          z: q.z,
          red: end !== facing,
        });
        const buffer = anchor('buffer:' + end + ':' + side);
        const trigger = anchor('couplingTrigger:' + end);
        expect(
          Math.hypot(trigger.x - buffer.x, trigger.y - buffer.y),
        ).toBeCloseTo(0.875);
      }
      return anchor('drawbar:' + unit);
    });
    const [a, b] = joints;
    expect(Math.hypot(a.x - b.x, a.y - b.y)).toBeCloseTo(
      S36.joint - S36.tenderFront,
      1,
    );
  },
);
