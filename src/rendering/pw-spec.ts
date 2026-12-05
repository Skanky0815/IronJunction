import { point } from './modular/assembly';
import type { Part } from './modular/assembly';

export const PW = {
  length: 8.5,
  doorTravel: 1.85,
  end: 3.6,
  taperStart: 2.6,
  endInset: 0.18,
  halfWidth: 1.35,
  floor: 1.3,
  eaves: 3.25,
  cabEaves: 3.82,
  cabEnd: -1.05,
  axleBase: 4.7,
  paint: 0x80503b,
  trim: 0x573d30,
  iron: 0x343b34,
  step: 0x242623,
  roof: 0x858d83,
};
export const pwPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: 'pw:' + id, parent: 'pw', origin, shapes });

export function pwTailMount(end: number, side: number) {
  return point(end * (PW.end + 0.08), side * 1.2, 3.12);
}
