import { RESISTANCE } from '../../simulation/motion-constants';
import { type vehiclePoses } from '../../simulation/track';
import type { Consist, GameState } from '../../shared/types';
import { curveSqueal } from './curve-squeal';
import { placeSound, type Ears, type Placement } from './sound-ears';

export type RollingTrain = {
  id: string;
  speed: number;
  braking: number;
  curve: number;
  length: number;
  placement: Placement;
};
type Pose = ReturnType<typeof vehiclePoses>[number];
type Heard = { pose: Pose; placement: Placement };

export { axlesOf } from './rolling-axles';
const NEAR_VEHICLES = 2;
const FULL_BRAKE = 0.5;
const STEADY = 0.005;
export const brakeForce = (c: Pick<Consist, 'speed' | 'acceleration'>) =>
  c.speed > 0 && c.acceleration < -RESISTANCE - STEADY
    ? Math.min(1, -c.acceleration / FULL_BRAKE)
    : 0;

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
    if (placement.gain) train.heard.push({ pose, placement });
  }
  return [...rolling.values()]
    .filter(({ heard }) => heard.length)
    .map(({ c, heard }) => hearTrain(state, c, heard));
}
