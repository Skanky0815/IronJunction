import { point, type Part } from './modular/assembly';
export const HRMZ = {
  length: 9.3,
  cabExtension: 0.73,
  axleBase: 4.5,
  halfDeck: 4,
  halfWidth: 1.25,
  floor: 1.31,
  bearing: 1.56,
  black: 0x30372f,
};
export const hrmzPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: 'hrmz:' + id, parent: 'hrmz', origin, shapes });
export type HrmzPose = { x: number; y: number; angle: number; cab?: boolean };
export const hrmzLength = (cab = false) =>
  HRMZ.length + (cab ? HRMZ.cabExtension : 0);
export const hrmzEnd = (end: number, cab = false) =>
  end * 4 + (end > 0 && cab ? HRMZ.cabExtension : 0);
