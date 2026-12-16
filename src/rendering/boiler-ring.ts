import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { LOCO_PAINT } from './loco-paint';

export const BOILER_RING_WIDTH = 0.035;

export function boilerRing(
  x: number,
  { boilerZ, boilerRadius }: { boilerZ: number; boilerRadius: number },
) {
  return tube(
    point(x, 0, boilerZ),
    point(x + BOILER_RING_WIDTH, 0, boilerZ),
    boilerRadius + 0.019,
    LOCO_PAINT.greenLight,
  );
}
