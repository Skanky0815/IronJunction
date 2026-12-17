import { rememberedCamera, turnView } from './world-view-rotation';
import { sample } from '../simulation/geometry';
import { focusTownStreet } from './world-view-town-street';
import type { VehiclePose } from './vehicle-layout';
import { vehiclePoses } from '../simulation/track';
import { requestedTestLevel } from '../test-levels/requested';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const falkenriedLayout = () => !requestedTestLevel();

export const runningGearLevel = () => requestedTestLevel() === 'e2e-triebwerke';

function focusRunningGear(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
) {
  const tracks = [...poses].sort((a, b) => a.y - b.y);
  const target = tracks[Math.floor((tracks.length * 2) / 3)];
  const span = tracks[tracks.length - 1].y - tracks[0].y;
  const scale = Math.min(
    28,
    (ctx.element.clientWidth - 48) / 26,
    (ctx.element.clientHeight - 60) / (span * camera.view.squash + 7),
  );
  camera.focus(target, scale);
  camera.follow.set(target.id);
}

export function focusTestLevel(ctx: WorldContext, camera: Camera) {
  const level = requestedTestLevel();
  if (!level) return false;
  if (level === 'kleinwalde') {
    if (rememberedCamera().view) return true;
    const g = ctx.network.edges.line.geometry;
    const scale =
      Math.min(ctx.element.clientWidth, ctx.element.clientHeight) / 175;
    camera.focus(sample(g, g.length - 830), scale);
    return true;
  }
  if (focusTownStreet(ctx, camera)) return true;
  const poses = vehiclePoses(ctx.props.current.state).filter(
    (p) => !p.offstage,
  );
  if (
    level.split(':')[0] === 'ladepruefung' &&
    focusQuarryReview(ctx, camera, poses)
  )
    return true;
  if (runningGearLevel() && poses.length) focusRunningGear(ctx, camera, poses);
  else if (ctx.props.current.state.consists.length === 1) {
    const x = poses.reduce((sum, p) => sum + p.x, 0) / poses.length,
      y = poses.reduce((sum, p) => sum + p.y, 0) / poses.length;
    camera.focus({ x, y }, levelZoom(ctx, poses, x, y));
  } else camera.fit();
  ctx.element.dataset.testLevel = level;
  return true;
}

function focusQuarryReview(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
) {
  const order = ctx.props.current.state.orders.find((o) => o.site === 'mine');
  const wagon = poses.find((pose) => pose.id === order?.vehicleId);
  if (!wagon) return false;
  const scale = Math.min(20, (ctx.element.clientWidth - 35) / 30);
  camera.focus(wagon, scale);
  turnView(ctx, camera, Math.PI / 10, wagon, Math.PI / 7);
  ctx.element.dataset.testLevel = requestedTestLevel()!;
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
