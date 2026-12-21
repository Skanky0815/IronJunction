import { it, expect } from 'vitest';
import { bayPost } from '../../src/shared/bay-local-spec';
import { postStand } from '../../src/shared/shunter-platforms';
import { placedPost } from '../../src/rendering/bay-post';
import { Container } from '../../src/rendering/scene';
import {
  mountLocal,
  updateLocal,
  localDoors,
} from '../../src/rendering/bay-local-motion';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import {
  workerSpot,
  workOrders,
} from '../../src/rendering/world-view-unload-workers';
import { vehiclePoses } from '../../src/simulation/track';
import { sample } from '../../src/simulation/geometry';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

it('mounts the shunter on the sole end step or the open platform', () => {
  const s = cargoDoorState(),
    v = s.vehicles[s.orders[0].vehicleId];
  v.model = bayPost.name;
  const parts = placedPost(0, false);
  expect(parts.filter((p) => p.id.includes('shunting-step'))).toHaveLength(1);
  expect(parts.find((p) => p.id === 'local:shunting-step')!.position.x).toBe(
    -bayPost.beam,
  );
  expect(rideStyle(v, -1)).toBe('front');
  expect(rideStyle(v, 1)).toBe('deck');
  for (const e of [-1, 1] as const) {
    const beam = parts.find((p) => p.id === 'local:beam:' + e)!;
    expect(beam.position.x + e * 0.65).toBeCloseTo((e * bayPost.length) / 2);
    expect(shunterAnchor(v, e)).toEqual(postStand(e));
    expect(parts[0].anchors!['couplingTrigger:' + e].x).toBe(
      (e * bayPost.length) / 2,
    );
  }
});
it.each([-1, 1])(
  'slides only the cargo door on side %i without opening the platform',
  (doorSide) => {
    for (const yaw of [0, 0.54, Math.PI]) {
      const parts = placedPost(yaw, false);
      const moved = localDoors(parts, {
        door: 0,
        doorSide: 0,
        wheelAngle: 0,
        cargo: { door: 1, doorSide },
      });
      const changes = moved.filter((p) => {
        const q = parts.find((b) => b.id === p.id)!;
        return (
          Math.hypot(p.position.x - q.position.x, p.position.y - q.position.y) >
            0.001 || p.angle !== q.angle
        );
      });
      expect(changes.map((p) => p.id)).toEqual(['local:load:' + doorSide]);
    }
  },
);
it.each(['load', 'unload'] as const)(
  'places the parcel crew at the door for %s',
  (operation) => {
    const s = cargoDoorState(),
      o = s.orders[0],
      v = s.vehicles[o.vehicleId];
    v.model = bayPost.name;
    v.length = bayPost.length;
    o.operation = operation;
    o.commodity = 'Post';
    const poses = vehiclePoses(s),
      pose = poses.find((p) => p.id === v.id)!;
    expect(cargoSpec(v.model, 'Post')?.amount).toBe(2);
    expect(cargoDoorStates(s).get(v.id)?.door).toBe(1);
    expect(workOrders(s, new Map(poses.map((p) => [p.id, p])))).toContain(o);
    const spot = workerSpot(s, o, pose)!;
    const center = sample(
      s.network.edges[pose.edgeId].geometry,
      pose.distance + bayPost.door * pose.direction * v.facing,
    );
    expect(spot).toMatchObject({ goods: 'parcels', x: center.x, y: center.y });
  },
);
it('shows four parcel stacks only when loaded and stays within the model budget', () => {
  const stacks = (loaded: boolean) =>
    placedPost(0, false, loaded).filter((p) =>
      p.id.startsWith('local:parcels:'),
    );
  expect(stacks(false)).toHaveLength(0);
  expect(stacks(true)).toHaveLength(4);
  expect(
    assemblyFaces(placedPost(0, false, true)).reduce(
      (count, f) => count + f.points.length,
      0,
    ),
  ).toBeLessThan(35000);
});

it('redraws stationary doors and changes the load with no wheel motion', () => {
  const car = new Container();
  const motion = { door: 0, doorSide: 0, wheelAngle: 0 };
  mountLocal(car, placedPost(0, false, true), {}, true);
  expect(updateLocal(car, motion)).toBe(false);
  const opened = { ...motion, cargo: { door: 1, doorSide: 1 } };
  expect(updateLocal(car, opened)).toBe(true);
  expect(updateLocal(car, { ...opened, loaded: true })).toBe(true);
  expect(updateLocal(car, { ...opened, loaded: true })).toBe(false);
  expect(updateLocal(car, motion)).toBe(true);
  car.destroy({ children: true });
});
