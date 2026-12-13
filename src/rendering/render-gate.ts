import { publishLetteringStats } from './lettering/lettering';
import { createTownProfile } from './town-house-profile';
import { stationPopulation } from './station-passenger-plan';
import { releaseUploaded } from './gpu/gpu-release';
import { publishPoseStats } from './gpu/gpu-pose';
import type { GameState } from '../shared/types';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const HEARTBEAT_MS = 1000;
const keys = new WeakMap<GameState, string>();

export function visualKey(s: GameState) {
  let key = keys.get(s);
  if (key === undefined) {
    key = JSON.stringify([
      stationPopulation(s).key,
      s.consists,
      s.vehicles,
      s.reservations,
      s.preparedRoutes,
      s.lineBlocks,
      s.blockPosts,
      s.orders,
      s.interlockingMode,
      s.network.switches.map((sw) => sw.active),
      s.network.signals.map((sig) => sig.enabled),
    ]);
    keys.set(s, key);
  }
  return key;
}

export function sameVisualState(a: GameState, b: GameState) {
  if (a === b) return true;
  if (a.consists.length !== b.consists.length) return false;
  for (let i = 0; i < a.consists.length; i++) {
    const before = a.consists[i],
      after = b.consists[i];
    if (
      before.head !== after.head ||
      before.uncoupling?.elapsed !== after.uncoupling?.elapsed
    )
      return false;
  }
  return visualKey(a) === visualKey(b);
}

export function createRenderGate(
  { app, element, props }: WorldContext,
  camera: Camera,
) {
  const profile = createTownProfile(element);
  let last = -Infinity,
    view = '',
    frames = 0;
  return (changed: boolean, now = performance.now()) => {
    const { scale, tx, ty } = camera.view;
    const next = `${scale}|${tx}|${ty}|${app.renderer.width}|${app.renderer.height}|${props.current.shadows}`;
    if (
      !profile.active() &&
      !changed &&
      next === view &&
      now - last < HEARTBEAT_MS
    )
      return false;
    const started = performance.now();
    renderWorldFrame(app, element);
    profile.record(performance.now() - started);
    last = now;
    view = next;
    element.dataset.renderedFrames = String(++frames);
    return true;
  };
}

function renderWorldFrame(app: WorldContext['app'], element: HTMLDivElement) {
  const started = performance.now();
  app.render();
  releaseUploaded(app.renderer.uid);
  element.dataset.renderCpuMs = (performance.now() - started).toFixed(1);
  publishPoseStats(element);
  publishLetteringStats(element);
}
