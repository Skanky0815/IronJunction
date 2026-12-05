import { box } from './platform-primitives';
export const EXPRESS_NUMBER_PLATE = {
  x: 0.65,
  y: 1.55,
  z: 3.265,
  width: 0.8,
  height: 0.23,
};
export function expressBadges(side: number) {
  const plate = EXPRESS_NUMBER_PLATE;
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
    ...[-5.8, 6.1].map((x) =>
      box(x - 0.1, side * 1.56 - 0.012, 1.71, 0.2, 0.024, 0.24, 0x333830),
    ),
  ];
}
