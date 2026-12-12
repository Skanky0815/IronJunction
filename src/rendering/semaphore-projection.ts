import { mastPlate } from './signal-plates';
import { project, point, transform } from './modular/assembly';
import { assemblyFaces, litColor } from './modular/mesh';
import {
  semaphoreStructure,
  turnSignalParts,
  SEMAPHORE_PIVOTS,
} from './semaphore-model';
import type { SemaphoreAspect } from './semaphore-model';
import { semaphoreMovingParts, semaphoreArmAngles } from './semaphore-arms';
export const semaphoreHead = (yaw: number) =>
  project(transform(point(0, 0.31, SEMAPHORE_PIVOTS[0]), point(), yaw));
export function semaphorePolygons(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  yaw: number,
  designation = '',
) {
  const parts = [
    ...semaphoreStructure(arms),
    ...mastPlate(designation, false).parts,
    ...semaphoreMovingParts(semaphoreArmAngles(arms, aspect, null)),
  ];
  return assemblyFaces(turnSignalParts(parts, yaw)).map((f) => ({
    points: f.points.flatMap((p) => {
      const q = project(p);
      return [q.x, q.y];
    }),
    color: litColor(f.color, f.light),
    alpha: f.alpha,
  }));
}
