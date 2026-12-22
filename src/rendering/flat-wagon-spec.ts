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
  const threeAxle = variant === 'bay358',
    ostbahn = variant.startsWith('bay313'),
    bayCab = variant === 'bay356' || variant === 'bay351',
    rail = variant === 'a11',
    bavarian = variant.startsWith('bay310'),
    saxon = variant === 'sax15',
    cab = variant === 'bay313-cab' || bayCab || saxon || variant === 'iid5-cab';
  return {
    variant,
    threeAxle,
    bayCab,
    bayPlatform: bayCab || threeAxle || variant === 'bay349',
    rail,
    ostbahn,
    bavarian,
    cab,
    length: FLAT_WAGON_VARIANTS[variant].length,
    axleBase: FLAT_WAGON_VARIANTS[variant].axleBase,
    bodyShift: ostbahn ? (cab ? 0.2 : 0) : bayCab ? 0.375 : cab ? 0.35 : 0,
    halfDeck: deckHalfLength(variant),
    halfWidth: platformWidth(variant),
    shift: ostbahn || bayCab || saxon ? 0 : cab ? 0.35 : 0,
    floor: ostbahn ? 1.2 : threeAxle ? 1.231 : bavarian ? 1.202 : 1.3,
    stakes: stakeCount(variant),
  };
}
function deckHalfLength(v: FlatWagonVariant) {
  if (v === 'bay349' || v === 'bay351') return 5.05;
  if (v === 'bay358' || v === 'sax15') return 5;
  if (v.startsWith('bay313')) return v === 'bay313' ? 3.47 : 3.27;
  if (v.startsWith('bay310')) return 3.5;
  return v === 'a11' ? 6.5 : 5.1;
}
function stakeCount(v: FlatWagonVariant) {
  if (v === 'bay349' || v === 'bay351') return 5;
  if (v === 'bay356' || v === 'bay358') return 4;
  if (v.startsWith('bay31')) return 0;
  if (v === 'sax15') return 9;
  return v === 'a11' ? 6 : 8;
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

function platformWidth(v: FlatWagonVariant) {
  if (v === 'bay349' || v === 'bay351') return 1.38;
  if (v === 'bay356') return 1.369;
  if (v === 'bay358' || v.startsWith('bay313')) return 1.26;
  if (v.startsWith('bay310')) return 1.245;
  return v === 'a11' ? 1.36 : 1.3;
}
