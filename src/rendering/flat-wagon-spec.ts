import type { IndustrialLoad } from './industrial-load';
import {
  FLAT_WAGON_VARIANTS,
  type Bay310Load,
} from '../shared/flat-wagon-variants';
import type { FlatWagonVariant } from '../shared/flat-wagon-variants';
export type { FlatWagonVariant } from '../shared/flat-wagon-variants';
import { point, type Part } from './modular/assembly';
export type FlatWagonLoad =
  | import('./mffe-load').MffeLoad
  | IndustrialLoad
  | { bulk: Bay310Load | 'coke'; fill: number }
  | import('./covered-cargo').CoveredLoad
  | 'boards-low'
  | 'logs'
  | 'logs-low'
  | 'cattle'
  | 'steel';
export const FLAT_BLACK = 0x30362f;
export const FLAT_RED = 0x884a3b;
function baseVariant(style: FlatWagonVariant) {
  if (style.startsWith('elgm'))
    return style === 'elgm' ? 'sax316' : 'sax316-cab';
  if (style.startsWith('sax316gm') && !style.endsWith('-cab')) return 'sax316';
  if (style === 'sax316gm-cab') return 'sax316-cab';
  return style.startsWith('sax15') ? 'sax15' : style;
}
export function flatWagonSpec(style: FlatWagonVariant) {
  const variant = baseVariant(style),
    gm = style.startsWith('sax316gm');
  const flags = bodyFlags(variant);
  const { threeAxle, gable, ostbahn, bayCab, bavarian, cab } = flags;
  return {
    variant,
    gm,
    el: style.startsWith('elgm'),
    earlyGm:
      style === 'sax316gm98'
        ? '14483'
        : style === 'sax316gm00'
          ? '18133'
          : undefined,
    ...flags,
    length: FLAT_WAGON_VARIANTS[style].length,
    axleBase: FLAT_WAGON_VARIANTS[style].axleBase,
    bodyShift:
      style === 'elgm-cab' ? 0.4 : cab ? bodyShift(variant, bayCab) : 0,
    halfDeck: style === 'elgm' ? 4 : deckHalfLength(variant),
    halfWidth: platformWidth(variant),
    shift: ostbahn || bayCab || variant === 'sax15' ? 0 : cab ? 0.35 : 0,
    floor: threeAxle ? 1.231 : gable || bavarian ? 1.202 : ostbahn ? 1.2 : 1.3,
    stakes: stakeCount(variant),
  };
}
function bodyFlags(variant: FlatWagonVariant) {
  const threeAxle = variant === 'bay358',
    gable = variant.startsWith('bay309'),
    ostbahn =
      gable ||
      /^(mffe|bay258|bay301|eloqr|seg|sax316|sax322|sax416|sax349|sax447|sax484|bay313)/.test(
        variant,
      ),
    bayCab = variant === 'bay356' || variant === 'bay351',
    rail = variant === 'a11',
    bavarian = variant.startsWith('bay310'),
    saxon = variant === 'sax15',
    cab = variant.endsWith('-cab') || bayCab || saxon;
  return {
    threeAxle,
    bayCab,
    bayPlatform: bayCab || threeAxle || variant === 'bay349',
    rail,
    gable,
    ostbahn,
    bavarian,
    cab,
  };
}
function bodyShift(v: FlatWagonVariant, bayCab: boolean) {
  if (v === 'sax316-cab' || v === 'sax322-cab' || v === 'sax416-cab')
    return 0.375;
  if (v === 'eloqr-cab') return 0.085;
  if (v === 'sax447-cab') return 0.35;
  if (v === 'seg-cab') return 0.37;
  if (v === 'bay309-cab') return 0.3;
  if (v.startsWith('mffe')) return 0.4;
  if (v === 'bay258-cab') return 0.384;
  if (v === 'bay301-cab') return 0.385;
  if (v === 'bay313-cab') return 0.2;
  return bayCab ? 0.375 : 0.35;
}
function deckHalfLength(v: FlatWagonVariant) {
  if (v === 'bay349' || v === 'bay351') return 5.05;
  if (v === 'bay358' || v === 'sax15') return 5;
  if (v.startsWith('eloqr')) return 2.36;
  if (v.startsWith('sax322')) return 3.35;
  if (/^sax(316|416)/.test(v)) return 3.75;
  if (/^sax(349|447|484)/.test(v)) return 2.95;
  if (v.startsWith('seg')) return v === 'seg' ? 3.56 : 3.36;
  if (v.startsWith('bay309')) return v === 'bay309' ? 3.305 : 3.005;
  if (v.startsWith('mffe')) return 4;
  if (v.startsWith('bay258')) return v === 'bay258' ? 4.93 : 4.546;
  if (v.startsWith('bay301')) return v === 'bay301' ? 3.98 : 3.735;
  if (v.startsWith('bay313')) return v === 'bay313' ? 3.47 : 3.27;
  if (v.startsWith('bay310')) return 3.5;
  return v === 'a11' ? 6.5 : 5.1;
}
function stakeCount(v: FlatWagonVariant) {
  if (v === 'bay349' || v === 'bay351') return 5;
  if (v === 'bay356' || v === 'bay358') return 4;
  if (
    /^(mffe|bay258|bay301|eloqr|seg|sax316|sax322|sax416|sax349|sax447|sax484)/.test(
      v,
    )
  )
    return 0;
  if (v.startsWith('bay31') || v.startsWith('bay309')) return 0;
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
  if (v.startsWith('mffe')) return 1.375;
  if (v === 'bay349' || v === 'bay351') return 1.38;
  if (v === 'bay356') return 1.369;
  if (
    /^(mffe|bay258|bay301|eloqr|seg|sax316|sax322|sax416|sax349|sax447|sax484)/.test(
      v,
    ) ||
    v === 'bay358' ||
    v.startsWith('bay313') ||
    v.startsWith('bay309')
  )
    return 1.26;
  if (v.startsWith('bay310')) return 1.245;
  return v === 'a11' ? 1.36 : 1.3;
}
