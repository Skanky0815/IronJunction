import { networkLevel } from '../levels/catalog';
import type { CameraPose } from '../shared/camera-pose';
import { toWorld } from './camera-transform';
import { elementMinimumScale, MAX_SCALE, stationFrame } from './camera-bounds';
import { DEFAULT_ELEVATION, groundSquash } from './modular/assembly';
import { type Camera } from './world-view-camera';
import { DEFAULT_CAMERA_ROTATION } from './world-view-rotation';
import { commitRotation, turnView } from './world-view-rotation';
import type { WorldContext } from './world-view-types';

export function cameraPose(ctx: WorldContext, camera: Camera): CameraPose {
  const { view } = camera;
  const center = toWorld(view, {
    x: ctx.element.clientWidth / 2,
    y: ctx.element.clientHeight / 2,
  });
  return {
    x: center.x,
    y: center.y,
    scale: view.scale,
    rotation: view.rotation,
    elevation: view.elevation,
  };
}

export function applyCameraPose(
  ctx: WorldContext,
  camera: Camera,
  pose: CameraPose,
) {
  camera.follow.set(null);
  turnView(ctx, camera, pose.rotation, pose, pose.elevation);
  const min = elementMinimumScale(ctx.network, ctx.element, camera.view.squash);
  camera.view.scale = Math.max(min, Math.min(MAX_SCALE, pose.scale));
  turnView(ctx, camera, pose.rotation, pose, pose.elevation);
  commitRotation(ctx, camera);
}

export function stationPose(ctx: WorldContext): CameraPose {
  const squash = groundSquash(DEFAULT_ELEVATION);
  const frame = stationFrame(
    ctx.network,
    ctx.element.clientWidth,
    ctx.element.clientHeight,
    squash,
    true,
  );
  return {
    x: frame.point.x,
    y: frame.point.y,
    scale: frame.scale,
    rotation:
      networkLevel(ctx.network)?.camera.rotation ?? DEFAULT_CAMERA_ROTATION,
    elevation: DEFAULT_ELEVATION,
  };
}
