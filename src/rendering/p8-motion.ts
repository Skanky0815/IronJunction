import { t11CrankPin, t11Crosshead, t11ValveLink } from './t11-kinematics';
import { P8 } from './p8-spec';
export const P8_MOTION = {
  axles: P8.axles,
  radius: P8.radius,
  pivotX: 3.22 + P8.gearShift,
  pivotZ: 1.43,
  connectingLength: 3.02 + P8.gearShift - (P8.axles[1] - 1.35),
  pistonZ: 1.02,
  unionZ: 0.98,
  slideZ: 1.6,
  eccentricLength: 1.97 + P8.gearShift - (P8.axles[1] - 1.35),
  combinationLength: 1.3,
};
export const P8_CROSSHEAD = {
  rear: 3.98 + P8.gearShift,
  front: P8.cylinderRear,
  bottom: 1.25,
  top: 1.38,
  deck: 1.785,
  piston: 0.9,
  red: P8.red,
  green: P8.green,
  steel: P8.gearSteel,
};
export const p8Pin = (x: number, side: number) =>
  t11CrankPin(x, side, -0.3, P8_MOTION);
export const p8Crosshead = (side: number) =>
  t11Crosshead(side, -0.3, P8_MOTION);
export const p8ValveLink = (side: number) =>
  t11ValveLink(side, -0.3, P8_MOTION);
