import { T11_CROSSHEAD } from './t11-crosshead';
import { T11_MOTION } from './t11-kinematics';
import { cityLayouts } from './t11-layout';
export const berlinMotion = {
  ...T11_MOTION,
  axles: cityLayouts.t51.axles,
  radius: cityLayouts.t51.radius,
  connectingLength: 2.6,
  eccentricLength: 1.45,
  pivotZ: 1.055,
  slideZ: 1.27,
};
export const dresdenDrive = {
  ...berlinMotion,
  pistonZ: 0.795,
  unionZ: 0.755,
  slideZ: 1.16,
  connectingLength: 2.52,
  axles: cityLayouts.sivt.axles,
  radius: cityLayouts.sivt.radius,
  crankRadius: cityLayouts.sivt.stroke / 2,
};
export const dresdenGuide = {
  ...T11_CROSSHEAD,
  rear: 0.68,
  front: 2.04,
  bottom: 0.97,
  top: 1.09,
  deck: 1.36,
  piston: 0.68,
};
