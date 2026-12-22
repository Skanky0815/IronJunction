import { createT161Cab } from './t161-cab-drawing';
import {
  activeProfile,
  type CabId,
  type CabReadings,
} from '../shared/cab-profile';
import { createT11Cab } from './t11-cab-drawing';
import { createDriverCab } from './t3-cab-drawing';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { gpuLift } from './gpu/gpu-routing';
import { RAIL_LEVEL } from './track-style';
import type { DisplayPool } from './display-pool';
import type { FrameDraw } from './world-view-overlays';
import type { VehiclePose } from './vehicle-layout';

type DriverCab = Container & {
  updateCab: (angle: number, readings: CabReadings) => void;
};
const factories: Record<CabId, (materials: MaterialPalette) => DriverCab> = {
  t3: createDriverCab,
  t11: createT11Cab,
  t161: createT161Cab,
};
export function drawDriverCab(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  poses: VehiclePose[],
  materials: MaterialPalette,
) {
  if (!frame.props.cabLook) return;
  const c = frame.s.consists.find((c) => c.cab);
  const pose = poses.find((p) => p.id === c?.cab?.locomotiveId && !p.offstage);
  if (!pose || !c?.cab) return;
  const { id } = activeProfile(frame.s, c.cab);
  const cab = pool.take('driver-cab', id + ':' + pose.id, () =>
    gpuLift(RAIL_LEVEL, () => factories[id](materials)),
  ) as DriverCab;
  cab.position.set(pose.x, pose.y);
  cab.updateCab(pose.angle, { ...c.cab, speed: c.speed });
}
