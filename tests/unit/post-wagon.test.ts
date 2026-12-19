import { postalStop } from '../../src/test-levels/levels/e2e-post-bahnsteig';
import { placedPwPostDoors } from '../../src/rendering/pwpost-model';
import {
  coachPlatformDoors,
  COACH_DOOR_SECONDS,
} from '../../src/rendering/compartment-coach-platform';
import { endFittings } from '../../src/rendering/goods-wagon-frame';
import { placedPw4 } from '../../src/rendering/pw4-model';
import { pw4IsAxle } from '../../src/rendering/pw4-wheels';
import { expect, it } from 'vitest';
import { placedPostParts, POST } from '../../src/rendering/post-model';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';
import { assemblyFaces } from '../../src/rendering/modular/mesh';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import { vehicleTailAnchors } from '../../src/rendering/vehicle-tail-anchors';
import { wagonPersonnelAnchor } from '../../src/rendering/personnel-wagon-anchors';
import { postLevel } from '../../src/test-levels/levels/e2e-post';
import { nearest } from '../../src/simulation/geometry';

it('keeps the postal body, brake cabin and four door pairs on a rigid two-axle frame', () => {
  const closed = placedPostParts();
  const xs = assemblyFaces(closed).flatMap((f) => f.points.map((p) => p.x));
  expect(Math.max(...xs) - Math.min(...xs)).toBeCloseTo(12);
  expect(closed.filter((p) => p.id.startsWith('post:axle:'))).toHaveLength(2);
  expect(closed.some((p) => p.id === 'post:cab')).toBe(true);
  expect(closed.some((p) => p.id.includes(':brakes:'))).toBe(true);
  const opened = placedPostParts(0, 1, true, 1);
  const doors = opened.filter((p) => p.id.startsWith('post:door:'));
  expect(doors).toHaveLength(8);
  for (const door of doors) {
    const shut = closed.find((p) => p.id === door.id)!;
    expect(door.position).toEqual(shut.position);
    expect(door.angle !== shut.angle).toBe(door.id.startsWith('post:door:1:'));
    expect(assemblyAnchor(opened, door.id, 'hinge')).toEqual(
      assemblyAnchor(closed, 'post', door.id.replace('post:door:', 'hinge:')),
    );
  }
  expect(closed.some((p) => p.id.startsWith('post-parcel:'))).toBe(false);
  expect(opened.some((p) => p.id.startsWith('post-parcel:'))).toBe(true);
});

it('tracks both postal axles, shunting steps and end signs in both orientations', () => {
  const s = postLevel(),
    parts = placedPostParts();
  for (const pose of renderVehiclePoses(s)) {
    if (!pose.id.startsWith('post-')) continue;
    const v = s.vehicles[pose.id];
    for (const end of [-1, 1] as const) {
      const axle = transform(
        point((end * POST.axleBase) / 2),
        point(pose.x, pose.y),
        pose.angle,
      );
      expect(
        nearest(s.network.edges.bogen.geometry, axle).separation,
      ).toBeLessThan(0.05);
      expect(wagonPersonnelAnchor(v, end)).toEqual(
        assemblyAnchor(parts, 'post', 'shunter:' + end),
      );
      const tail = vehicleTailAnchors(v, end);
      expect(tail.disc.y).toBe(-end * 0.875);
      expect(tail.upper).toEqual(
        [-1, 1].map((side) =>
          assemblyAnchor(parts, 'post', `tail:${end}:${side}`),
        ),
      );
    }
  }
});

it('turns the two postal bogies independently of the 2874 body and doors', () => {
  const straight = placedPw4('postal'),
    curved = placedPw4('postal', 0, 1, true, [-0.09, 0.07]);
  const axles = curved.filter(pw4IsAxle);
  expect(axles).toHaveLength(4);
  expect(new Set(axles.map((a) => a.angle))).toEqual(new Set([-0.09, 0.07]));
  expect(curved.filter((p) => p.id.startsWith('pw4:gangway:'))).toHaveLength(2);
  for (const p of straight.filter((p) => p.id.includes(':postal-door:'))) {
    const open = curved.find((a) => a.id === p.id)!;
    expect(open.position).toEqual(p.position);
    expect(open.angle).not.toBe(p.angle);
  }
  for (const end of [-1, 1]) {
    const key = 'couplingTrigger:' + end;
    expect(assemblyAnchor(curved, 'pw4', key)).toEqual(
      assemblyAnchor(straight, 'pw4', key),
    );
  }
});

it('recesses the 2874 timber floor between the dark frame rails', () => {
  const parts = placedPw4('postal');
  const extent = (id: string) =>
    assemblyFaces(parts.filter((p) => p.id === 'pw4:' + id)).flatMap(
      (f) => f.points,
    );
  const deck = extent('floor'),
    frame = extent('frame');
  expect(Math.max(...deck.map((p) => Math.abs(p.y)))).toBeCloseTo(1.32);
  expect(Math.max(...frame.map((p) => Math.abs(p.y)))).toBeCloseTo(1.45);
  expect(Math.max(...frame.map((p) => p.z))).toBeCloseTo(1.3);
});

it('uses only the stairs at the cab end and retains the opposite shunting step', () => {
  const parts = placedPostParts();
  const fittings = (end: number) =>
    parts.find((p) => p.id === 'post:end:' + end)!.shapes;
  expect(fittings(-1)).toEqual(endFittings(-1, false, false));
  expect(fittings(1)).toEqual(endFittings(1));
});

it('opens both pairs and the cab only toward the platform, including reversed cars', () => {
  const s = postalStop();
  const c = s.consists.find((c) => c.id === s.passenger!.consistId)!;
  const poses = renderVehiclePoses(s).filter((p) =>
    ['personenwagen-1', 'personenwagen-2'].includes(p.id),
  );
  expect(poses).toHaveLength(2);
  for (const pose of poses) {
    for (const fraction of [1, 0.5, 0]) {
      s.passenger!.phase = 'departing';
      c.doorHold = s.time + COACH_DOOR_SECONDS * fraction;
      const { door, doorSide } = coachPlatformDoors(s, pose);
      expect(door).toBeCloseTo(fraction);
      expect(doorSide * Math.cos(pose.angle)).toBeCloseTo(-1);
      const parts = placedPwPostDoors(pose.angle, door, doorSide, true);
      expect(parts).toHaveLength(10);
      const body = placedPostParts(pose.angle, door, true, doorSide, door);
      for (const part of parts) {
        const match = body.find(
          (p) => p.id === part.id.replace('pwpost:', 'post:'),
        )!;
        expect(match.position).toEqual(part.position);
        expect(match.angle).toBeCloseTo(part.angle);
        const side = Number(part.id.split(':')[2]);
        expect(part.angle !== pose.angle).toBe(
          side === doorSide && fraction > 0,
        );
        if (part.id.includes(':cab-door:') && side === doorSide)
          expect(part.angle - pose.angle).toBeCloseTo(
            (-side * fraction * Math.PI) / 2,
          );
      }
    }
  }
  expect(placedPwPostDoors(0, 1, 1)).toHaveLength(8);
});
