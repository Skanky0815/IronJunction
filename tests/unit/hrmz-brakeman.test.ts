import { expect, it } from 'vitest';
import type { TransferTrip } from '../../src/shared/types';
import { wagonCurve } from '../helpers/wagon-levels';
import { reverseConsist } from '../../src/simulation/engine-coupling';
import { trainBrakemen } from '../../src/simulation/train-brakemen';
import { renderVehiclePoses } from '../../src/rendering/render-vehicle-poses';
import {
  vehicleBrakemanParts,
  vehicleBrakemanPose,
} from '../../src/rendering/vehicle-brakeman';
import { placedHrmz } from '../../src/rendering/hrmz-model';
import { hrmzTrackPair } from '../../src/rendering/hrmz-track-pair';
import { brakeCabMount } from '../../src/rendering/brake-cab-interior';
import {
  assemblyAnchor,
  point,
  transform,
} from '../../src/rendering/modular/assembly';

it('hält den Bremser im Haus des einzelnen Fahrwerks im Bogen und beim Richtungswechsel', () => {
  const { s, c } = wagonCurve('e2e-wagen-hrmz');
  c.movementMode = 'train';
  const cabs = c.vehicleIds.filter((id) => s.vehicles[id].brakeCab);
  s.transfers.trips.push({
    consistId: c.id,
    phase: 'ordered',
    formation: { brakemen: cabs },
  } as unknown as TransferTrip);
  const local = brakeCabMount(placedHrmz(0, 0, false, true))!;
  const before = new Map<string, ReturnType<typeof point>>();
  for (const reversed of [false, true]) {
    if (reversed) reverseConsist(s, c);
    const poses = renderVehiclePoses(s);
    const crews = trainBrakemen(s, c);
    expect(crews.map((m) => m.vehicleId).sort()).toEqual([...cabs].sort());
    expect(cabs.length).toBeGreaterThan(0);
    for (const { vehicleId, toward } of crews) {
      const v = s.vehicles[vehicleId];
      const pose = vehicleBrakemanPose(
        s,
        v,
        poses.find((p) => p.id === vehicleId)!,
      );
      const head = assemblyAnchor(
        vehicleBrakemanParts(v, toward),
        'personnel:brakeman',
        'head',
      )!;
      const actual = transform(head, point(pose.x, pose.y), pose.angle);
      const rear = hrmzTrackPair(s, v).rear;
      const expected = transform(local.eye, point(rear.x, rear.y), rear.angle);
      for (const axis of ['x', 'y', 'z'] as const) {
        expect(actual[axis]).toBeCloseTo(expected[axis], 7);
        if (reversed)
          expect(actual[axis]).toBeCloseTo(before.get(vehicleId)![axis], 7);
      }
      before.set(vehicleId, actual);
    }
  }
});
