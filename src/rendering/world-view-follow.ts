import type { GameState, Point, Selection } from '../shared/types';

type Size = { width: number; height: number };
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import { clampToElement } from './camera-bounds';
import { followStep } from './camera-follow';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

const SETTLED = 0.01;

export function keepsFollowTarget(
  s: GameState,
  selection: Selection,
  id: string,
) {
  if (selection === null) return true;
  if (selection.kind !== 'vehicle') return false;
  const consist = s.consists.find((c) => c.vehicleIds.includes(id));
  return selection.id === id || !!consist?.vehicleIds.includes(selection.id);
}

const ARRIVED = 1;

function remaining(ctx: WorldContext, camera: Camera, pose: Point, size: Size) {
  const goal = { ...camera.view };
  followStep(goal, pose, size, Infinity);
  clampToElement(goal, ctx.network, ctx.element);
  return Math.hypot(goal.tx - camera.view.tx, goal.ty - camera.view.ty);
}

function glide(ctx: WorldContext, camera: Camera, s: GameState, dt: number) {
  const id = camera.follow.id!;
  const pose = vehiclePoses(s).find((p) => p.id === id);
  if (!pose || pose.offstage) return camera.follow.set(null);
  const { view } = camera,
    { tx, ty } = view;
  const size = {
    width: ctx.element.clientWidth,
    height: ctx.element.clientHeight,
  };
  followStep(view, pose, size, dt);
  clampToElement(view, ctx.network, ctx.element);
  const moving = remaining(ctx, camera, pose, size) > ARRIVED;
  ctx.element.dataset.followMoving = String(moving);
  if (Math.hypot(view.tx - tx, view.ty - ty) < SETTLED)
    Object.assign(view, { tx, ty });
  else camera.apply();
}

export function createFollower(ctx: WorldContext, camera: Camera) {
  let last = ctx.props.current.selection;
  return (s: GameState, dt: number) => {
    const selection = ctx.props.current.selection;
    if (selection !== last) {
      last = selection;
      const id = camera.follow.id;
      if (id && !keepsFollowTarget(s, selection, id)) camera.follow.set(null);
    }
    if (camera.follow.id) glide(ctx, camera, s, dt);
  };
}
