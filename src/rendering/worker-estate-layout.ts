import { point } from './modular/assembly';
import type { HouseOpening } from './worker-house-layout';

export const ESTATE = {
  width: 19,
  depth: 8.8,
  base: 0.95,
  eave: 7.25,
  rise: 3.15,
  hip: 3.2,
};
export type EstateOpening = HouseOpening & {
  shutters?: boolean;
  flowers?: boolean;
};
export const ESTATE_BAYS = Array.from({ length: 6 }, (_, i) => (i - 2.5) * 2.9);
export const ESTATE_ENTRANCES = [-4.35, 4.35];
export const DORMER_X = [-5.7, 0, 5.7];
export const estateWindow = (
  x: number,
  z: number,
  flowers = false,
): EstateOpening => ({
  x,
  z,
  width: 1.05,
  height: 1.65,
  shutters: true,
  flowers,
});
export function estateOpenings(front: boolean): EstateOpening[] {
  return [
    ...ESTATE_BAYS.map((x) =>
      Math.abs(Math.abs(x) - 4.35) < 0.01
        ? {
            x,
            z: ESTATE.base,
            width: front ? 1.2 : 1.05,
            height: front ? 2.8 : 2.35,
            door: true,
          }
        : estateWindow(x, 1.45, front),
    ),
    ...ESTATE_BAYS.map((x) => estateWindow(x, 4.65)),
    ...[-6.65, 0.95, 6.65].map((x) => ({
      x,
      z: 0.22,
      width: 0.8,
      height: 0.36,
    })),
  ];
}
export const estateWall = (
  id: string,
  width: number,
  x: number,
  y: number,
  yaw: number,
  openings: EstateOpening[],
) => ({ id, width, origin: point(x, y), yaw, openings });
export function estateWalls() {
  const side = [-2.2, 2.2].flatMap((x) => [
    estateWindow(x, 1.45),
    estateWindow(x, 4.65),
  ]);
  return [
    estateWall(
      'front',
      ESTATE.width,
      0,
      ESTATE.depth / 2,
      0,
      estateOpenings(true),
    ),
    estateWall(
      'back',
      ESTATE.width,
      0,
      -ESTATE.depth / 2,
      Math.PI,
      estateOpenings(false),
    ),
    estateWall('east', ESTATE.depth, ESTATE.width / 2, 0, -Math.PI / 2, side),
    estateWall('west', ESTATE.depth, -ESTATE.width / 2, 0, Math.PI / 2, side),
  ];
}
