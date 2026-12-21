import type { AccessPlan, YardLane } from '../levels/road-structures';
import { point, type Part } from './modular/assembly';
import { box } from './platform-primitives';
import { streetShapes } from './street-model';
export function accessParts({ streets, lanes }: AccessPlan): Part[] {
  return [
    {
      id: 'road:access',
      origin: point(),
      shapes: [...streets.flatMap(streetShapes), ...lanes.flatMap(yardLane)],
    },
  ];
}
function yardLane({ x, y, width, length, top }: YardLane) {
  const half = width / 2;
  return [
    box(x, y - half, 0.039, length, width, top - 0.039, 0x948877, 'paving'),
    ...[-1, 1].map((s) =>
      box(
        x,
        y + s * (half - 0.2) - 0.13,
        top,
        length,
        0.26,
        0.008,
        0x756e63,
        'platformStone',
      ),
    ),
  ];
}
