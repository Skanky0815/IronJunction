import type { WorldContext } from './world-view-types';
import type { Camera } from './world-view-camera';
import { turnView } from './world-view-rotation';
import { type PlatformJob, platformExchange } from './platform-exchange';
import { exchangeParts } from './platform-life';
import type { GameState } from '../shared/types';
import type { CameraView } from './world-view-types';
import { renderVehiclePoses } from './render-vehicle-poses';
import { operatingRuns } from '../simulation/operating-runs';
import type { VehiclePose } from './vehicle-layout';
import { DisplayPool } from './display-pool';

import { ModelLayer } from './model-layer';
import { poseAssembly } from './gpu/gpu-pose';
import { paintAssemblyParts } from './modular/drawing';
import { visibleNear } from './camera-transform';

const frames = new WeakMap<ModelLayer, number>();
function drawExchange(
  ctx: WorldContext,
  pool: DisplayPool<ModelLayer>,
  s: GameState,
  view: CameraView,
) {
  let count = 0,
    changed = false;
  for (const job of platformExchange(s, renderVehiclePoses(s))) {
    if (!visibleNear(view, ctx.element, job.at, 5)) continue;
    const key = [job.duty, job.sign, job.dir, job.at.z].join('/');
    const layer = pool.take(job.id, key, () => new ModelLayer());
    layer.position.set(job.at.x, job.at.y);
    changed = animate(layer, job) || changed;
    if (layer.visible) count++;
  }
  const prev = pool.size;
  pool.sweep();
  ctx.element.dataset.platformCrew = String(count);
  return changed || prev !== pool.size;
}

export function createPlatformLife(ctx: WorldContext) {
  const pool = new DisplayPool<ModelLayer>();
  ctx.layers.dynamic.addChild(pool.layer);
  return (s: GameState, view: CameraView, reduced: boolean) => {
    if (
      !reduced &&
      !ctx.props.current.cabLook &&
      view.scale >= 7 &&
      operatingRuns(s).some(
        (t) => t.phase === 'boarding' || t.phase === 'unloading',
      )
    )
      return drawExchange(ctx, pool, s, view);
    const visible = pool.size > 0;
    if (visible) pool.sweep();
    if (ctx.element.dataset.platformCrew !== '0')
      ctx.element.dataset.platformCrew = '0';
    return visible;
  };
}

export function focusExchange(
  ctx: WorldContext,
  camera: Camera,
  poses: VehiclePose[],
  level: string,
) {
  if (!['e2e-betrieb-bahnpost', 'betrieb-reisende'].includes(level))
    return false;
  const jobs = platformExchange(ctx.props.current.state, poses);
  const job = jobs
    .reverse()
    .find(
      (j) =>
        j.duty === (level === 'e2e-betrieb-bahnpost' ? 'mail' : 'traveller'),
    );
  if (!job) return false;
  camera.focus(job.at, Math.min(46, ctx.element.clientWidth / 19));
  turnView(ctx, camera, (job.sign < 0 ? Math.PI : 0) + 0.2, job.at, 0.54);
  ctx.element.dataset.testLevel = level;
  return true;
}

function animate(layer: ModelLayer, job: PlatformJob) {
  const tick = Math.floor(job.time * 16);
  if (frames.get(layer) !== tick) {
    const parts = exchangeParts(job).map((p) => ({
      ...p,
      position: { ...p.position, z: p.position.z + job.at.z },
    }));
    layer.visible = parts.length > 0;
    if (layer.visible && !poseAssembly(layer, parts, {}))
      paintAssemblyParts(layer, parts, true, {}, true, false);
    frames.set(layer, tick);
    return true;
  }
  return false;
}

export function focusLocalTrain(
  ctx: WorldContext,
  camera: Camera,
  target: { x: number; y: number },
  span = 36,
) {
  const rear = new URLSearchParams(location.search).has('heck');
  camera.focus(target, Math.min(40, (ctx.element.clientWidth - 48) / span));
  turnView(ctx, camera, (rear ? Math.PI : 0) + 0.105, target, 0.28);
}
