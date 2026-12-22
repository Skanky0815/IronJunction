import {
  cylinderBar,
  type AirBrake,
  type BrakeTiming,
} from '../shared/cab-profile';
import type { Cab, Consist, GameState } from '../shared/types';
import { brakeEquipment } from './freight-brakes';
import { SERVICE_BRAKE } from './motion-constants';

function approach(value: number, target: number, change: number) {
  if (Math.abs(target - value) <= change + 1e-10) return target;
  return value + Math.sign(target - value) * change;
}

function step(
  range: number,
  timing: BrakeTiming,
  applying: boolean,
  dt: number,
) {
  return (
    (range * dt) / (applying ? timing.applySeconds : timing.releaseSeconds)
  );
}

export function brakeSetting(
  brakes: AirBrake,
  current: number,
  requested: number,
) {
  return brakes.release === 'single' && requested < current ? 0 : requested;
}

export function tickBrakes(cab: Cab, brakes: AirBrake, dt: number) {
  const { pipeBar, serviceDropBar, cylinderBar: max } = brakes;
  const pipe = pipeBar - serviceDropBar * (cab.brake / 100);
  cab.pipeBar = approach(
    cab.pipeBar,
    pipe,
    step(serviceDropBar, brakes.pipe, pipe < cab.pipeBar, dt),
  );
  const train = max * Math.min(1, (pipeBar - cab.pipeBar) / serviceDropBar);
  const direct = max * (cab.locoBrake / 100);
  cab.trainBar = approach(
    cab.trainBar,
    train,
    step(max, brakes.train, train > cab.trainBar, dt),
  );
  cab.directBar = approach(
    cab.directBar,
    direct,
    step(max, brakes.direct, direct > cab.directBar, dt),
  );
}

export function brakeDeceleration(s: GameState, c: Consist, max: number) {
  const cab = c.cab!;
  const cylinder = cylinderBar(cab);
  if (!cylinder) return 0;
  let total = 0,
    effort = 0;
  for (const id of c.vehicleIds) {
    const v = s.vehicles[id];
    const mass = v.weight + v.load;
    total += mass;
    if (id === cab.locomotiveId) effort += mass * cylinder;
    else if (brakeEquipment(v).automaticWeight > 0)
      effort += mass * cab.trainBar;
  }
  return SERVICE_BRAKE * (effort / (total * max));
}

export function validBrakes(cab: Cab, brakes: AirBrake) {
  const { pipeBar, serviceDropBar, cylinderBar: max } = brakes;
  return (
    Number.isFinite(cab.pipeBar) &&
    cab.pipeBar >= pipeBar - serviceDropBar &&
    cab.pipeBar <= pipeBar &&
    [cab.trainBar, cab.directBar].every(
      (value) => Number.isFinite(value) && value >= 0 && value <= max,
    )
  );
}
