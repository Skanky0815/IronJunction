import { point } from './modular/assembly';
import type { Part } from './modular/assembly';

export const PW3 = {
  length: 13.2,
  end: 5.85,
  halfWidth: 1.4,
  taperStart: 4.65,
  endInset: 0.28,
  floor: 1.3,
  eaves: 3.35,
  cabEnd: -2.65,
  cabEaves: 4,
  paint: 0xb18067,
  trim: 0x694b3b,
  iron: 0x30392f,
  roof: 0xd1d2c3,
};
export const pw3Part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: `pw3:${id}`,
  parent: 'pw3',
  origin,
  shapes,
});
