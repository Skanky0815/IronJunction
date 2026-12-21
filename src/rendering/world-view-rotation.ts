import { refreshWires } from './world-view-wires';
import { centerOn, SCREEN_CENTER, toWorld } from './camera-transform';
import { elementMinimumScale } from './camera-bounds';
import { FOLLOW_ANCHOR } from './camera-follow';
import { groundSquash, setViewAngle } from './modular/assembly';
import { renderVehiclePoses as vehiclePoses } from './render-vehicle-poses';
import type { Camera } from './world-view-camera';
import type { Network } from '../shared/types';
import type { CameraView, WorldContext } from './world-view-types';

export const ROTATION_STEP = Math.PI / 4;
export const DEFAULT_CAMERA_ROTATION = Math.PI / 4;
export const TILT_STEP = Math.PI / 36;
const MIN_ELEVATION = Math.PI / 15,
  MAX_ELEVATION = Math.PI / 2;
export const clampElevation = (e: number) =>
  Math.min(MAX_ELEVATION, Math.max(MIN_ELEVATION, e));
const DURATION = 320;
const memory: {
  station?: string;
  view: CameraView | null;
  follow: string | null;
} = {
  view: null,
  follow: null,
};
export function rememberedCamera(network?: Network) {
  const station = network?.stations?.[0]?.id;
  if (network && memory.station !== station)
    return { view: null, follow: null };
  return memory;
}
const normalized = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

function followed(ctx: WorldContext, camera: Camera) {
  const id = camera.follow.id,
    pose = id && vehiclePoses(ctx.props.current.state).find((p) => p.id === id);
  return pose && !pose.offstage ? pose : null;
}

function pivot(ctx: WorldContext, camera: Camera) {
  return (
    followed(ctx, camera) ??
    toWorld(camera.view, {
      x: ctx.element.clientWidth / 2,
      y: ctx.element.clientHeight / 2,
    })
  );
}

export function turnView(
  ctx: WorldContext,
  camera: Camera,
  angle: number,
  center = pivot(ctx, camera),
  elevation = camera.view.elevation,
) {
  camera.view.rotation = angle;
  camera.view.elevation = clampElevation(elevation);
  camera.view.squash = groundSquash(camera.view.elevation);
  const anchor = followed(ctx, camera) ? FOLLOW_ANCHOR : SCREEN_CENTER;
  camera.view.scale = Math.max(
    camera.view.scale,
    elementMinimumScale(ctx.network, ctx.element, camera.view.squash),
  );
  Object.assign(
    camera.view,
    centerOn(camera.view, center, ctx.element, anchor),
  );
  camera.apply();
}

export function commitRotation(ctx: WorldContext, camera: Camera) {
  camera.view.rotation = normalized(camera.view.rotation);
  camera.apply();
  memory.station = ctx.network.stations?.[0]?.id;
  memory.view = { ...camera.view };
  memory.follow = camera.follow.id;
  const { rotation, elevation } = camera.view;
  setViewAngle(rotation, elevation);
  refreshWires(ctx);
  ctx.props.current.onViewCommitted?.({ rotation, elevation });
}

type Target = { rotation: number; elevation: number };
function animate(
  ctx: WorldContext,
  camera: Camera,
  to: Target,
  done: () => void,
) {
  const from = { ...camera.view },
    center = pivot(ctx, camera),
    start = performance.now();
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / DURATION),
      k = t * t * (3 - 2 * t);
    turnView(
      ctx,
      camera,
      from.rotation + (to.rotation - from.rotation) * k,
      center,
      from.elevation + (to.elevation - from.elevation) * k,
    );
    if (t < 1) return void requestAnimationFrame(frame);
    done();
    commitRotation(ctx, camera);
  };
  requestAnimationFrame(frame);
}

function turning(ctx: WorldContext, camera: Camera) {
  const busy = () => ctx.element.dataset.cameraTurning === 'true';
  const mark = (on: boolean) =>
    (ctx.element.dataset.cameraTurning = String(on));
  const move = (target: (view: Target) => Target) => {
    if (busy()) return;
    mark(true);
    animate(ctx, camera, target(camera.view), () => mark(false));
  };
  return { busy, move };
}

export function createRotation(ctx: WorldContext, camera: Camera) {
  const { busy, move } = turning(ctx, camera);
  return {
    spin: (angle: number) => {
      if (busy()) return;
      turnView(ctx, camera, camera.view.rotation + angle);
    },
    settle: () => {
      if (!busy()) commitRotation(ctx, camera);
    },
    rotate: (step: number) =>
      move(({ rotation, elevation }) => ({
        rotation:
          Math.round((rotation + step * ROTATION_STEP) / ROTATION_STEP) *
          ROTATION_STEP,
        elevation,
      })),
    tilt: (step: number) =>
      move(({ rotation, elevation }) => ({
        rotation,
        elevation: clampElevation(elevation + step * TILT_STEP),
      })),
  };
}
