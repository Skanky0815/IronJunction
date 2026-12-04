import { HEIGHT_SLANT, groundSquash } from './modular/assembly';

export function vegetationHeight(elevation: number) {
  const slant = Math.max(0, Math.cos(elevation) / Math.sin(elevation));
  return (0.3 + (0.7 * slant) / HEIGHT_SLANT) / groundSquash(elevation);
}
