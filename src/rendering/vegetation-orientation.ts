import { HEIGHT_SLANT, groundSquash } from './modular/assembly';

export const CARD_DEPTH_SHARE = 0.3;
export const CARD_HEIGHT_SHARE = 0.7;
export const CARD_ALPHA = 0.45;

export function vegetationHeight(elevation: number) {
  const slant = Math.max(0, Math.cos(elevation) / Math.sin(elevation));
  return (
    (CARD_DEPTH_SHARE + (CARD_HEIGHT_SHARE * slant) / HEIGHT_SLANT) /
    groundSquash(elevation)
  );
}
