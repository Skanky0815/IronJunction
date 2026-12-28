import type { ExpressVariant } from './express-coach-spec';
import { box } from './platform-primitives';
export const EXPRESS_NUMBER_PLATE = {
  x: 0.65,
  y: 1.55,
  z: 3.265,
  width: 0.8,
  height: 0.23,
};
export const EXPRESS_CLASS_PLATES = [-5.8, 6.1];
export const EXPRESS_CLASS_PLATE = { z: 1.71, height: 0.24 };
export const EXPRESS_CLASS_DIGIT = 0.21;
export const expressClassDigitBase = () =>
  EXPRESS_CLASS_PLATE.z +
  (EXPRESS_CLASS_PLATE.height - EXPRESS_CLASS_DIGIT) / 2;
export const expressPlate = (v: ExpressVariant) =>
  v === 'wl6u'
    ? { ...EXPRESS_NUMBER_PLATE, x: -1.55, z: 3.01, width: 0.66 }
    : v === 'ab6u'
      ? { ...EXPRESS_NUMBER_PLATE, x: 0.995, z: 3.01, width: 0.74 }
      : EXPRESS_NUMBER_PLATE;
export function expressBadges(side: number, v: ExpressVariant) {
  const plate = expressPlate(v);
  return [
    box(
      plate.x - plate.width / 2,
      side * plate.y - 0.012,
      plate.z - plate.height / 2,
      plate.width,
      0.024,
      plate.height,
      0x34362c,
    ),
    ...(v === 'wl6u' ? [] : EXPRESS_CLASS_PLATES).map((x) =>
      box(
        x - 0.1,
        side * 1.56 - 0.012,
        EXPRESS_CLASS_PLATE.z,
        0.2,
        0.024,
        EXPRESS_CLASS_PLATE.height,
        0x333830,
      ),
    ),
  ];
}
