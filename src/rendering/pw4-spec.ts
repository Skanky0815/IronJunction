import { PW4_LENGTH, PW4_BOGIE } from '../shared/pw4-templates';
import { point, type Part } from './modular/assembly';
export const PW4 = {
  length: PW4_LENGTH,
  end: 8.59,
  frameEnd: 8.645,
  bogie: PW4_BOGIE,
  floor: 1.3,
  eaves: 3.36,
  halfWidth: 1.45,
  endHalfWidth: 0.94,
  taperStart: 7.3,
  taperEnd: 7.95,
  paint: 0x895440,
  trim: 0x513b30,
  black: 0x2d332d,
  roof: 0xd5ccae,
  glass: 0x9caeac,
  doorTravel: 1.65,
};
export type Pw4Variant =
  'gangway' | 'plain' | 'postal' | 'bay06' | 'sax241a' | 'sax241b';
export const pw4Part = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: 'pw4:' + id, parent: 'pw4', origin, shapes });
export const pw4Doors = [-4.15, 4.15];
export const pw4WindowXs = [-6.1, -2.05, 2.05, 6.1];
