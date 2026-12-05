import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
export const PWPOST = {
  length: 11.85,
  end: 5.275,
  axleBase: 7.15,
  halfWidth: 1.4,
  floor: 1.3,
  eaves: 3.35,
  paint: 0x7d8969,
  dark: 0x303a2e,
  iron: 0x333a32,
  black: 0x252a27,
  brass: 0xc3ac6e,
  roof: 0xc3bfa8,
  cabStart: -5.275,
  cabEnd: -4.46,
  cabFloor: 2.12,
};
export const pwpostPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: `pwpost:${id}`,
  parent: 'pwpost',
  origin,
  shapes,
});
export const PWPOST_DOORS = [-2.05, 2.15];
