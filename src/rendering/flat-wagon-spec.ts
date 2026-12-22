import {
  FLAT_WAGON_VARIANTS,
  type Bay310Load,
} from '../shared/flat-wagon-variants';
import type { FlatWagonVariant } from '../shared/flat-wagon-variants';
export type { FlatWagonVariant } from '../shared/flat-wagon-variants';
import { point, type Part } from './modular/assembly';
export type FlatWagonLoad =
  | { bulk: Bay310Load; fill: number }
  | 'empty'
  | 'boards'
  | 'boards-low'
  | 'logs'
  | 'logs-low'
  | 'steel';
export const FLAT_BLACK = 0x30362f;
export const FLAT_RED = 0x884a3b;
export function flatWagonSpec(style: FlatWagonVariant) {
  const variant = style === 'sax15-grey' ? 'sax15' : style;
  const rail = variant === 'a11',
    bavarian = variant.startsWith('bay310'),
    saxon = variant === 'sax15',
    cab = saxon || variant === 'iid5-cab';
  return {
    variant,
    rail,
    bavarian,
    cab,
    length: FLAT_WAGON_VARIANTS[variant].length,
    axleBase: FLAT_WAGON_VARIANTS[variant].axleBase,
    bodyShift: cab ? 0.35 : 0,
    halfDeck: bavarian ? 3.5 : saxon ? 5 : rail ? 6.5 : 5.1,
    halfWidth: bavarian ? 1.245 : rail ? 1.36 : 1.3,
    shift: saxon ? 0 : cab ? 0.35 : 0,
    floor: bavarian ? 1.202 : 1.3,
    stakes: bavarian ? 0 : saxon ? 9 : rail ? 6 : 8,
  };
}
export type FlatWagonSpec = ReturnType<typeof flatWagonSpec>;
export const flatWagonPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({
  id: 'flat:' + id,
  parent: 'flat',
  origin,
  shapes,
});
export const flatFrameEnd = (s: FlatWagonSpec, end: number) =>
  end * (s.length / 2 - 0.65);
export const flatBodyEnd = (s: FlatWagonSpec, end: number) =>
  flatFrameEnd(s, end) + end * 0.075;
export const flatDeckEnd = (s: FlatWagonSpec, end: number) =>
  flatBodyEnd(s, end) - (s.cab && end > 0 ? 0.75 : 0);
