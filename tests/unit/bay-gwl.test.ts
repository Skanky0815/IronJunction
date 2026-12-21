import { expect, it } from 'vitest';
import { gwl } from '../../src/shared/bay-local-spec';
import { gwlStand } from '../../src/shared/shunter-platforms';
import { placedGwl } from '../../src/rendering/bay-gwl';
import { localDoors } from '../../src/rendering/bay-local-motion';
import { rideStyle } from '../../src/rendering/shunter-ride';
import { shunterAnchor } from '../../src/rendering/shunter-anchors';
import { cargoDoorStates } from '../../src/simulation/cargo-doors';
import { cargoDoorState } from '../../src/test-levels/kit-cargo-doors';
import { servedBrake } from '../../src/simulation/freight-brakes';
import { cargoSpec } from '../../src/simulation/wagon-classes';
import {
  workerSpot,
  workOrders,
} from '../../src/rendering/world-view-unload-workers';
import { vehiclePoses } from '../../src/simulation/track';
import { sample } from '../../src/simulation/geometry';
import { assemblyFaces } from '../../src/rendering/modular/mesh';

function setup() {
  const s = cargoDoorState(),
    o = s.orders[0],
    v = s.vehicles[o.vehicleId];
  Object.assign(v, {
    model: gwl.name,
    length: gwl.length,
    weight: 9,
    brakeCab: false,
  });
  o.commodity = 'Expressgut';
  return { s, o, v };
}
it('locates both decks and wheelsets and requires a staffed handbrake', () => {
  const { v } = setup();
  const parts = placedGwl(0, false),
    a = parts[0].anchors!;
  expect(servedBrake(v, [])).toBe(0);
  expect(servedBrake(v, [v.id])).toBe(8);
  for (const e of [-1, 1] as const) {
    expect(rideStyle(v, e)).toBe('deck');
    expect(shunterAnchor(v, e)).toEqual(gwlStand(e));
    expect(a['couplingTrigger:' + e].x).toBe(e * 4.312);
    expect(a['axle:' + e].x).toBe(e * 2.25);
    expect(
      parts.find((p) => p.id === 'local:axle:' + Number(e > 0))!.position.x,
    ).toBe(e * 2.25);
    expect(a['loading:0:' + e].x).toBe(0);
  }
});
it.each([-1, 1])(
  'keeps the loading door on side %i independent of platform gates',
  (doorSide) => {
    for (const yaw of [0, 0.54, Math.PI]) {
      const parts = placedGwl(yaw, false);
      const changes = (door: number, load: number) =>
        localDoors(parts, {
          door,
          doorSide,
          wheelAngle: 0,
          cargo: { door: load, doorSide },
        })
          .filter((p) => {
            const q = parts.find((b) => b.id === p.id)!;
            return (
              p.angle !== q.angle ||
              Math.hypot(
                p.position.x - q.position.x,
                p.position.y - q.position.y,
              ) > 0.001
            );
          })
          .map((p) => p.id);
      expect(changes(0, 1)).toEqual(['local:load:' + doorSide]);
      expect(changes(1, 0).sort()).toEqual([
        'local:door:-1',
        'local:door:1',
        'local:gate:-1:' + doorSide,
        'local:gate:1:' + doorSide,
      ]);
    }
  },
);
it.each(['load', 'unload'] as const)(
  'handles express parcels at the central door during %s',
  (operation) => {
    const { s, o, v } = setup();
    o.operation = operation;
    const poses = vehiclePoses(s),
      pose = poses.find((p) => p.id === v.id)!;
    expect(cargoSpec(v.model, 'Expressgut')).toMatchObject({
      amount: 5,
      duration: 60,
    });
    expect(cargoDoorStates(s).get(v.id)?.door).toBe(1);
    expect(workOrders(s, new Map(poses.map((p) => [p.id, p])))).toContain(o);
    const center = sample(s.network.edges[pose.edgeId].geometry, pose.distance);
    expect(workerSpot(s, o, pose)).toMatchObject({
      goods: 'parcels',
      x: center.x,
      y: center.y,
    });
  },
);
it('packs the van within the geometry budget', () => {
  const loaded = placedGwl(0, false, true);
  expect(loaded.filter((p) => p.id.startsWith('local:parcels:'))).toHaveLength(
    4,
  );
  expect(
    placedGwl(0, false).some((p) => p.id.startsWith('local:parcels:')),
  ).toBe(false);
  expect(
    assemblyFaces(loaded).reduce((n, f) => n + f.points.length, 0),
  ).toBeLessThan(35000);
});
