import { incline, type Inclination } from './vehicle-grade';
import type { Consist } from '../shared/types';
import { point, transform } from './modular/assembly';
import type { Vec3 } from './modular/assembly';

export type LampSpot = { end: number; side: number; red: boolean };

export const isTailLocomotive = (consist: Consist, vehicleId: string) =>
  consist.movementMode === 'train' && consist.vehicleIds.at(-1) === vehicleId;

export function locoLampSpots(
  facing: number,
  mode: string,
  tail = false,
): LampSpot[] {
  const white =
    mode === 'train'
      ? [-1, 1].map((side) => ({ end: facing, side, red: false }))
      : [-1, 1].map((end) => ({ end, side: facing, red: false }));
  const red = tail
    ? [-1, 1].map((side) => ({ end: -facing, side, red: true }))
    : [];
  return [...white, ...red];
}

export type LampSink = (at: Vec3, aim: number, red: boolean) => void;
type Placed = Inclination & { x: number; y: number; angle: number };

export function lampLight(
  sink: LampSink,
  pose: Placed,
  local: Vec3,
  { end, red }: Pick<LampSpot, 'end' | 'red'>,
) {
  const p = transform(
    { ...local, ...incline(pose, local.x, local.z) },
    point(),
    pose.angle,
  );
  sink(
    { x: pose.x + p.x, y: pose.y + p.y, z: p.z },
    pose.angle + (end > 0 ? 0 : Math.PI),
    red,
  );
}
