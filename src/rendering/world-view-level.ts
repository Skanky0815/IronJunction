import { vehiclePoses } from '../simulation/track';
import { requestedTestLevel } from '../test-levels/requested';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const falkenriedFacilities = () => !requestedTestLevel();

export function focusTestLevel(ctx: WorldContext, camera: Camera) {
  const level = requestedTestLevel();
  if (!level) return false;
  const poses = vehiclePoses(ctx.props.current.state).filter(
    (p) => !p.offstage,
  );
  if (ctx.props.current.state.consists.length === 1) {
    const x = poses.reduce((sum, p) => sum + p.x, 0) / poses.length,
      y = poses.reduce((sum, p) => sum + p.y, 0) / poses.length;
    camera.focus({ x, y }, Math.min(16, (ctx.element.clientWidth - 35) / 40));
  } else camera.fit();
  ctx.element.dataset.testLevel = level;
  return true;
}
