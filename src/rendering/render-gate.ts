import type { GameState } from '../shared/types';
import type { Camera } from './world-view-camera';
import type { WorldContext } from './world-view-types';

export const HEARTBEAT_MS = 1000;
const keys = new WeakMap<GameState, string>();

export function visualKey(s: GameState) {
  let key = keys.get(s);
  if (key === undefined) {
    key = JSON.stringify([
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

export function createRenderGate(
  { app, element }: WorldContext,
  camera: Camera,
) {
  let last = -Infinity,
    view = '',
    frames = 0;
  return (changed: boolean, now = performance.now()) => {
    const { scale, tx, ty } = camera.view;
    const next = `${scale}|${tx}|${ty}|${app.renderer.width}|${app.renderer.height}`;
    if (!changed && next === view && now - last < HEARTBEAT_MS) return false;
    app.render();
    last = now;
    view = next;
    element.dataset.renderedFrames = String(++frames);
    return true;
  };
}
