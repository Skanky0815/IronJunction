import { t11CrankPin, t11Crosshead } from './t11-kinematics';
import { G3 } from './g3-spec';

export const G3_MOTION = {
  axles: G3.axles,
  radius: G3.radius,
  pivotX: 0,
  pivotZ: 0,
  connectingLength: 1.95,
  pistonZ: G3.radius,
  unionZ: 0,
  slideZ: 0,
  eccentricLength: 0,
  combinationLength: 0,
};

export const G3_CROSSHEAD = {
  rear: 4.3,
  front: G3.cylinderRear,
  bottom: 0.86,
  top: 0.98,
  deck: G3.deckZ,
  piston: 0.55,
  red: G3.red,
  green: G3.green,
  steel: G3.gearSteel,
};

export const g3Pin = (x: number, side: number, rotation = 0) =>
  t11CrankPin(x, side, rotation, G3_MOTION);
export const g3Crosshead = (side: number, rotation = 0) =>
  t11Crosshead(side, rotation, G3_MOTION);

export type G3Motion = {
  rotation: number;
  sand?: number;
  water?: number;
};
export const G3_REST: G3Motion = { rotation: 0 };
