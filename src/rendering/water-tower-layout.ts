import { point } from './modular/assembly';
import type { Part } from './modular/assembly';

const SIDES = 8;
const CORNER = Math.cos(Math.PI / SIDES);
export const WATER_TOWER = {
  sides: SIDES,
  plinth: 0.7,
  shaftApothem: 3.3,
  shaftTop: 11,
  housingApothem: 4.1,
  housingBottom: 11.7,
  housingTop: 16.1,
  roofApothem: 4.65,
  roofTop: 19.9,
};
export const TOWER_BRICK = 0xa2654b;
export const TOWER_STONE = 0xa39a84;
export const TOWER_TIMBER = 0x6f5a41;
export const TOWER_IRON = 0x3f463f;

export const towerFaces = () =>
  Array.from({ length: SIDES }, (_, i) => (i * 2 * Math.PI) / SIDES);
export const faceWidth = (apothem: number) =>
  2 * apothem * Math.tan(Math.PI / SIDES);
export const cornerRadius = (apothem: number) => apothem / CORNER;

export function towerRing(apothem: number, z: number) {
  const r = cornerRadius(apothem);
  return Array.from({ length: SIDES }, (_, i) => {
    const a = ((i + 0.5) * 2 * Math.PI) / SIDES;
    return point(Math.cos(a) * r, Math.sin(a) * r, z);
  });
}

export function towerFacePart(
  id: string,
  angle: number,
  apothem: number,
  shapes: Part['shapes'],
): Part {
  return {
    id: `water-tower:${id}`,
    parent: 'water-tower',
    origin: point(Math.cos(angle) * apothem, Math.sin(angle) * apothem),
    yaw: angle - Math.PI / 2,
    shapes,
  };
}
