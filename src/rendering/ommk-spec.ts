import { a10CabOffset } from '../shared/saxon-a10';
import { point, type Part } from './modular/assembly';
import type { BulkSuffix } from './cargo-bed';
type OmmkBody = 'normalCab' | 'normalPlain' | 'highCab';
export type OmmkVariant =
  OmmkBody | `${OmmkBody}${BulkSuffix}` | 'normalCabOpen' | 'normalPlainOpen';
export const OMMK_VARIANTS: Partial<Record<OmmkVariant, string>> = {
  normalCab: 'A10 · mit Bremserhaus',
  normalPlain: 'A10 · ohne Bremserhaus',
  highCab: 'Otmmk · Seitenklappen · mit Bremserhaus',
  normalCabCoal: 'A10 · Bremserhaus · Kohle',
  normalPlainCoal: 'A10 · ohne Haus · Kohle',
  normalCabGravel: 'A10 · Bremserhaus · Schotter',
  normalPlainGravel: 'A10 · ohne Haus · Schotter',
  highCabGravel: 'Otmmk · Bremserhaus · Schotter',
  highCabCoal: 'Otmmk · Bremserhaus · Kohle',
  highCabCoke: 'Otmmk · Bremserhaus · Koks',
  normalCabCoke: 'A10 · Bremserhaus · Koks',
  normalCabOre: 'A10 · Bremserhaus · Erz',
  normalCabSand: 'A10 · Bremserhaus · Sand',
  normalCabBeets: 'A10 · Bremserhaus · Rüben',
  normalCabOpen: 'A10 · Bremserhaus · Seitentüren offen',
  normalPlainOpen: 'A10 · ohne Haus · Seitentüren offen',
};
export const OMMK = {
  halfBody: 3.86,
  innerHalfWidth: 1.36,
  floor: 1.28,
  cabDeck: 1.305,
  cabStep: 0.64,
  cabStepThickness: 0.045,
  cabAccessShift: -0.445,
  axleBase: 4.5,
  brown: 0x925847,
  iron: 0x744c40,
  inside: 0x92968d,
  black: 0x343a33,
};
export function ommkSpec(variant: OmmkVariant) {
  const cab = variant.includes('Cab'),
    high = variant.startsWith('high');
  return {
    cab,
    high,
    height: high ? 2.15 : 1.55,
    top: OMMK.floor + (high ? 2.15 : 1.55),
    start: -3.9,
    end: cab && !high ? 4.6 : 3.9,
    bodyEnd: high ? 3.2 : 3.9,
    bodyLength: high ? 7.1 : 7.8,
    bodyCenter: high ? -0.35 : 0,
    center: cab && !high ? a10CabOffset : 0,
    length: cab && !high ? 9.8 : 9.1,
  };
}
export const ommkPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: `ommk:${id}`, parent: 'ommk', origin, shapes });
