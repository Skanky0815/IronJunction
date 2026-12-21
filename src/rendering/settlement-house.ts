import type { Point } from '../shared/types';
import { point } from './modular/assembly';
import { box } from './platform-primitives';

import type { WorldContext } from './world-view-types';
import { addHouse } from './world-view-worker-houses';
import type { WorkerHouseVariant } from './worker-house-layout';
import { townMaterials } from './world-view-town-houses';

export function house(
  ctx: WorldContext,
  variant: WorkerHouseVariant,
  p: Point,
  angle: number,
  z = 0.012,
) {
  addHouse(
    ctx,
    townMaterials(ctx),
    { ...p, variant, angle, z },
    footpaths(variant),
  );
}

function footpaths(variant: WorkerHouseVariant) {
  const estate = variant === 'estate' || variant === 'estate-house';
  const doors = estate
    ? [-4.35, 4.35]
    : variant === 'double-rear' || variant === 'house'
      ? [-2.8, 2.8]
      : [0];
  const start = estate ? 4.4 : 3.6;
  return {
    id: 'westhafen:footpath',
    origin: point(),
    position: point(),
    angle: 0,
    shapes: doors.map((x) =>
      box(
        x - 0.64,
        start,
        0,
        1.28,
        7 - start,
        0.022,
        0xad977a,
        'platformGravel',
      ),
    ),
  };
}
