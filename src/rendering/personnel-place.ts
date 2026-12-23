import type { Inclination } from './vehicle-grade';
import { setVehicleHeight } from './vehicle-height';
import type { Container } from './scene';
import type { Vehicle } from '../shared/types';
import type { DisplayPool } from './display-pool';
import type { PlacedPart } from './modular/assembly';
import { RAIL_LEVEL } from './track-style';
import { personnelDrawing } from './personnel-drawing';
import { gpuActive, gpuLift } from './gpu/gpu-routing';
import { turnObject } from './gpu/gpu-turn';

export type Pose = Inclination & { x: number; y: number; angle: number };

export function placePersonnel(
  pool: DisplayPool<Container>,
  v: Vehicle,
  pose: Pose,
  mode: string,
  parts: () => PlacedPart[],
  variant: number | string = 1,
) {
  const gpu = gpuActive(),
    angle = gpu ? 0 : pose.angle;
  const object = pool.take(
    `${v.id}:${mode}`,
    `${v.model}:${v.length}:${v.brakeCab}:${angle}:${variant}`,
    () => gpuLift(RAIL_LEVEL, () => personnelDrawing(parts(), angle, v.id)),
  );
  object.position.set(pose.x, pose.y);
  if (gpu) turnObject(object, pose.angle);
  if (pose.trackHeight !== undefined)
    setVehicleHeight(object, pose.trackHeight, pose.pitch);
}
