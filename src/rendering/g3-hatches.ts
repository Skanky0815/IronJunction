import { G3_WATER_INLET } from '../shared/g3-geometry';
import { point, type Part } from './modular/assembly';
import { G3_SAND_LID_Z } from './g3-boiler';
import type { G3Motion } from './g3-motion';
import { G3 } from './g3-spec';
import { G3_DECK_Z } from './g3-tender';
import { turned } from './s9-hatches';

export const G3_SAND_HINGE = point(G3.sandX, -0.36, G3_SAND_LID_Z);
export const G3_WATER_HINGE = point(
  G3_WATER_INLET.x - 0.24,
  0,
  G3_DECK_Z + 0.22,
);
const OPEN = Math.PI * 0.48;

export function g3Hatches(parts: Part[], motion: G3Motion) {
  return parts.map((p) =>
    p.id === 'g3:sand-lid'
      ? turned(p, G3_SAND_HINGE, clamp(motion.sand) * OPEN, 'x')
      : p.id === 'g3:water-lid'
        ? turned(p, G3_WATER_HINGE, clamp(motion.water) * OPEN, 'y')
        : p,
  );
}

const clamp = (v = 0) => Math.max(0, Math.min(1, v));
