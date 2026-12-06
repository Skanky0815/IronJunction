import { PW4 as P } from './pw4-spec';
const clamp = (t: number) => Math.max(0, Math.min(1, t));
export const pw4EndProgress = (x: number) =>
  clamp((Math.abs(x) - P.taperStart) / (P.taperEnd - P.taperStart));
export const pw4RoofHalf = (x = 0) => pw4BodyHalf(x) + 0.14;
export const pw4Eave = () => P.eaves;
export const pw4RoofZ = (y: number, x = 0) =>
  P.eaves + 0.28 * (1 - (y / pw4RoofHalf(x)) ** 2);
export const pw4RoofStations = [
  -8.71, -8.59, -8.3, -7.95, -7.7, -7.3, 0, 7.3, 7.7, 7.95, 8.3, 8.59, 8.71,
];

export const pw4BodyHalf = (x: number) =>
  P.halfWidth - (P.halfWidth - P.endHalfWidth) * pw4EndProgress(x);
