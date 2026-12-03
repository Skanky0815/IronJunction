import type { WingSide } from './semaphore-handedness';
import { project, point, transform } from './modular/assembly';
import { assemblyFaces, litColor } from './modular/mesh';
import {
  semaphoreStructure,
  turnSignalParts,
  SEMAPHORE_PIVOTS,
} from './semaphore-model';
import type { SemaphoreAspect } from './semaphore-model';
import { semaphoreMovingParts, semaphoreArmAngles } from './semaphore-arms';
export function semaphoreHead(yaw: number, mirrored = false) {
  const p = project(
    transform(point(0, 0.31, SEMAPHORE_PIVOTS[0]), point(), yaw),
  );
  return { x: mirrored ? -p.x : p.x, y: p.y };
}
export function semaphorePolygons(
  arms: 1 | 2,
  aspect: SemaphoreAspect,
  yaw: number,
  wingSide: WingSide = 1,
) {
  const parts = [
    ...semaphoreStructure(arms),
    ...semaphoreMovingParts(semaphoreArmAngles(arms, aspect, null)),
  ];
  return assemblyFaces(turnSignalParts(parts, yaw, wingSide)).map((f) => ({
    points: f.points.flatMap((p) => {
      const q = project(p);
      return [q.x, q.y];
    }),
    color: litColor(f.color, f.light),
    alpha: f.alpha,
  }));
}
