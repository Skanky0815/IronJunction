import { focusTownStreet } from './world-view-town-street';
import type { VehiclePose } from './vehicle-layout';
import { vehiclePoses } from '../simulation/track';
import { requestedTestLevel } from '../test-levels/requested';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const falkenriedLayout = () => !requestedTestLevel();

export function focusTestLevel(ctx: WorldContext, camera: Camera) {
  const level = requestedTestLevel();
  if (!level) return false;
  if (focusTownStreet(ctx, camera)) return true;
  const poses = vehiclePoses(ctx.props.current.state).filter(
    (p) => !p.offstage,
  );
  if (ctx.props.current.state.consists.length === 1) {
    const x = poses.reduce((sum, p) => sum + p.x, 0) / poses.length,
      y = poses.reduce((sum, p) => sum + p.y, 0) / poses.length;
    camera.focus({ x, y }, levelZoom(ctx, poses, x, y));
  } else camera.fit();
  ctx.element.dataset.testLevel = level;
  return true;
}

function levelZoom(
  ctx: WorldContext,
  poses: VehiclePose[],
  x: number,
  y: number,
) {
  const span =
    20 + 2 * Math.max(...poses.map((p) => Math.hypot(p.x - x, p.y - y)));
  if (poses.length <= 10 && span <= 60)
    return Math.min(16, (ctx.element.clientWidth - 35) / 40);
  return Math.min(
    16,
    (ctx.element.clientWidth - 50) / span,
    (ctx.element.clientHeight - 80) / span,
  );
}
