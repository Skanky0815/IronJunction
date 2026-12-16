import {
  G81_COAL_INLET,
  G81_LENGTH,
  G81_WATER_INLET,
  G81_TENDER_CENTER,
} from './g81-geometry';
import { G10L_LENGTH as length } from './vehicle-parts';
const extension = (length - G81_LENGTH) / 2;
const tenderCenter = G81_TENDER_CENTER - extension;
const axleSpacing = 1.54;
export const G10L = {
  length,
  extension,
  tenderCenter,
  engineCenter: length / 2 + tenderCenter,
  joint: length / 2 + 2 * tenderCenter,
  radius: 0.7,
  axleSpacing,
  axles: Array.from({ length: 5 }, (_, i) => 6.18 - (4 - i) * axleSpacing),
  sand: { x: 3.85, y: 0, z: 3.86 },
  deckZ: 1.56,
  cabShift: -0.56,
  cabExtension: 0.28,
  chimney: { x: 7.43, y: 0, z: 4.16 },
  cylinder: { x: 7.88, y: 1.14, z: 0.47 },
  valve: { x: -0.04, y: 0.14, z: 4 },
};
export function g10lServicePoints(kind: 'coal' | 'water' | 'sand') {
  const sand = kind === 'sand';
  const inlet = sand
    ? G10L.sand
    : kind === 'water'
      ? G81_WATER_INLET
      : G81_COAL_INLET;
  return [
    {
      id: sand ? 'sand:front' : 'tender-' + kind,
      part: sand ? ('engine' as const) : ('tender' as const),
      evidence: 'provisional' as const,
      position: {
        ...inlet,
        x: inlet.x - (sand ? G10L.engineCenter : G81_TENDER_CENTER),
      },
    },
  ];
}
