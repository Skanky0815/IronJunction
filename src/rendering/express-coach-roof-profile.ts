import { EXPRESS as E } from './express-coach-spec';
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => x * x * (3 - 2 * x);
export const expressEndProgress = (x: number) =>
  clamp((Math.abs(x) - E.doorBayStart) / (8.48 - E.doorBayStart));
export const expressRoofHalf = (x: number) =>
  1.59 - (1.45 - E.entranceHalfWidth) * expressEndProgress(x);
export const expressEave = (x: number) =>
  E.eaves + 0.12 * smooth(clamp((Math.abs(x) - E.doorBayStart) / 1.04));
export const expressRoofZ = (x: number, y: number) =>
  expressEave(x) + 0.34 * (1 - (y / expressRoofHalf(x)) ** 2);
export const expressClerestoryZ = (x: number, y: number) => {
  const end = smooth(clamp((Math.abs(x) - 8.82) / 0.49));
  const high = 4.01 + 0.065 * (1 - (y / 0.64) ** 2);
  return high * (1 - end) + expressRoofZ(x, y) * end + 0.006 * end;
};
export const expressRoofStations = [
  -9.31, -9.25, -9.18, -9.1, -9, -8.9, -8.82, -8.65, -8.48, -8.3, -8.14, -1.35,
  8.14, 8.3, 8.48, 8.65, 8.82, 8.9, 9, 9.1, 9.18, 9.25, 9.31,
];
