import { S3, S4, S51, S52, S6, S10, S101 } from '../../shared/s3-geometry';
import { t13Model, t13Layouts } from '../../shared/t13-layout';
import { RESISTANCE } from '../../simulation/motion-constants';
import { COUPLER_GAP, type vehiclePoses } from '../../simulation/track';
import type { Consist, GameState, Vehicle } from '../../shared/types';
import { curveSqueal } from './curve-squeal';
import { placeSound, type Ears, type Placement } from './sound-ears';

export type RollingVehicle = {
  id: string;
  meters: number;
  axles: readonly number[];
  share: number;
};
export type RollingTrain = {
  id: string;
  speed: number;
  braking: number;
  curve: number;
  length: number;
  placement: Placement;
  vehicles: RollingVehicle[];
};
type Pose = ReturnType<typeof vehiclePoses>[number];
type Heard = { id: string; pose: Pose; placement: Placement };

export const RAIL_METERS = 15;
const NEAR_VEHICLES = 2;
const FULL_BRAKE = 0.5;
const STEADY = 0.005;
const BOGIE_LENGTH = 15;
const BOGIE_INSET = 3.2;
const BOGIE_HALF_BASE = 1.1;
const WAGON_BASE = 0.26;
const DRIVER_SPACING = 2.6;

const express = new Map([
  ['Preußische S 3', S3],
  ['Preußische S 4', S4],
  ['Preußische S 5.1', S51],
  ['Preußische S 5.2', S52],
  ['Preußische S 6', S6],
  ['Preußische S 10', S10],
  ['Preußische S 10.1', S101],
]);

function modelAxles(model: string, facing: number) {
  const key = t13Model(model);
  if (key) return t13Layouts[key].axles.map((x) => x * facing);
  const g = express.get(model);
  if (g)
    return [...g.tenderAxles, ...g.drivers, ...g.leading].map(
      (x) => (x + g.shift) * facing,
    );
}

export function axlesOf(
  v: Pick<Vehicle, 'kind' | 'length'> &
    Partial<Pick<Vehicle, 'model' | 'facing'>>,
): number[] {
  if (v.kind === 'locomotive') {
    const actual = v.model && modelAxles(v.model, v.facing ?? 1);
    if (actual) return actual;
    const count = Math.max(3, Math.round(v.length / DRIVER_SPACING) - 1);
    const middle = (count - 1) / 2;
    return Array.from({ length: count }, (_, i) =>
      i === middle ? 0 : (i - middle) * DRIVER_SPACING,
    );
  }
  if (v.length < BOGIE_LENGTH)
    return [-v.length * WAGON_BASE, v.length * WAGON_BASE];
  const bogie = v.length / 2 - BOGIE_INSET;
  return [-bogie, bogie].flatMap((at) => [
    at - BOGIE_HALF_BASE,
    at + BOGIE_HALF_BASE,
  ]);
}

export const brakeForce = (c: Pick<Consist, 'speed' | 'acceleration'>) =>
  c.speed > 0 && c.acceleration < -RESISTANCE - STEADY
    ? Math.min(1, -c.acceleration / FULL_BRAKE)
    : 0;

function rollingVehicles(state: GameState, c: Consist, near: Heard[]) {
  const first = state.vehicles[c.vehicleIds[0]];
  let front = first.mileage * 1000 + first.length / 2;
  const vehicles: RollingVehicle[] = [];
  for (const id of c.vehicleIds) {
    const vehicle = state.vehicles[id];
    const heard = near.find((entry) => entry.id === id);
    if (heard) {
      vehicles.push({
        id,
        meters: front - vehicle.length / 2,
        axles: axlesOf(vehicle),
        share: heard.placement.gain / near[0].placement.gain,
      });
      if (vehicles.length === near.length) break;
    }
    front -= vehicle.length + COUPLER_GAP;
  }
  return vehicles;
}

function hearTrain(state: GameState, c: Consist, heard: Heard[]): RollingTrain {
  const near = heard
    .toSorted((a, b) => b.placement.gain - a.placement.gain)
    .slice(0, NEAR_VEHICLES);
  const { placement } = near[0];
  return {
    id: c.id,
    speed: c.speed,
    braking: brakeForce(c),
    curve: Math.max(
      ...near.map(({ pose }) => curveSqueal(state.network, pose, c.speed)),
    ),
    length: c.vehicleIds.length,
    placement,
    vehicles: rollingVehicles(state, c, near),
  };
}

export function audibleTrains(
  state: GameState,
  ears: Ears,
  poses: readonly Pose[],
): RollingTrain[] {
  const rolling = new Map(
    state.consists
      .filter((c) => c.speed > 0 && !c.offstage)
      .map((c) => [c.id, { c, heard: [] as Heard[] }]),
  );
  for (const pose of poses) {
    const train = rolling.get(pose.consistId);
    if (!train) continue;
    const placement = placeSound(ears, pose);
    if (placement.gain) train.heard.push({ id: pose.id, pose, placement });
  }
  return [...rolling.values()]
    .filter(({ heard }) => heard.length)
    .map(({ c, heard }) => hearTrain(state, c, heard));
}
