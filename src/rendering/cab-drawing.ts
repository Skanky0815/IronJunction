import { activeProfile } from '../shared/cab-profile';
import { cabModels } from './cab-layout';
import type { Container } from './scene';
import type { MaterialPalette } from './coal-materials';
import { gpuLift } from './gpu/gpu-routing';
import { RAIL_LEVEL } from './track-style';
import type { DisplayPool } from './display-pool';
import type { FrameDraw } from './world-view-overlays';
import type { VehiclePose } from './vehicle-layout';

type DriverCab = ReturnType<(typeof cabModels)[keyof typeof cabModels]>;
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
    gpuLift(RAIL_LEVEL, () => cabModels[id](materials)),
  ) as DriverCab;
  cab.position.set(pose.x, pose.y);
  cab.updateCab(pose.angle, { ...c.cab, speed: c.speed });
}
