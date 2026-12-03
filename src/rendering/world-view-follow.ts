import type { GameState, Selection } from '../shared/types';
import { vehiclePoses } from '../simulation/track';
import { clampToElement } from './camera-bounds';
import { followStep } from './camera-follow';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

const SETTLED = 0.01;

function keepsTarget(s: GameState, selection: Selection, id: string) {
  if (selection?.kind !== 'vehicle') return false;
  const consist = s.consists.find((c) => c.vehicleIds.includes(id));
  return selection.id === id || !!consist?.vehicleIds.includes(selection.id);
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
      if (id && !keepsTarget(s, selection, id)) camera.follow.set(null);
    }
    if (camera.follow.id) glide(ctx, camera, s, dt);
  };
}
