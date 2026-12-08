import { t11CrankPin, t11Crosshead, t11ValveLink } from './t11-kinematics';
import { S9 } from './s9-spec';

export const S9_MOTION = {
  axles: S9.axles,
  radius: S9.radius,
  pivotX: 5.62,
  pivotZ: 1.41,
  connectingLength: 2.25,
  pistonZ: 1.0,
  unionZ: 0.96,
  slideZ: 1.6,
  eccentricLength: 0.92,
  combinationLength: 1.3,
};

export const S9_CROSSHEAD = {
  rear: 6.42,
  front: S9.cylinderRear,
  bottom: 1.23,
  top: 1.36,
  deck: S9.deckZ - 0.2,
  piston: 0.88,
  red: S9.red,
  green: S9.green,
  steel: S9.gearSteel,
};

export const s9Pin = (x: number, side: number, rotation = 0) =>
  t11CrankPin(x, side, rotation, S9_MOTION);
export const s9Crosshead = (side: number, rotation = 0) =>
  t11Crosshead(side, rotation, S9_MOTION);
export const s9ValveLink = (side: number, rotation = 0) =>
  t11ValveLink(side, rotation, S9_MOTION);

export type S9Motion = {
  rotation: number;
  sand?: number;
  water?: number;
  leadingYaw?: number;
  tenderRearYaw?: number;
  tenderFrontYaw?: number;
};
export const S9_REST: S9Motion = { rotation: 0 };
