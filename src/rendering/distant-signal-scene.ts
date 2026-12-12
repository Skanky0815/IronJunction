import { mastDesignation } from './signal-plates';
import { visibleNear } from './camera-transform';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Signal } from '../shared/types';
import type {
  SignalDrawing,
  SignalGraphic,
  SignalOptions,
} from './ground-signal-scene';
import type { GroundSignalMotion } from './ground-signal-motion';
import { signalAspect } from '../simulation/signalling';
import { distantSignalPlacement } from './signal-placement';
import { createDistant } from './distant-signal-drawing';
import {
  distantMotion,
  advanceDistant,
  DISTANT_DURATION,
} from './distant-signal-motion';

export type DistantDrawing = {
  drawable: ReturnType<typeof createDistant>;
  motion: GroundSignalMotion;
  painted: number;
};
export function drawDistantScene(
  s: GameState,
  signal: Signal,
  container: Container,
  drawing: SignalDrawing,
  dt: number,
  options: SignalOptions,
) {
  const placement = distantSignalPlacement(s.network, signal);
  const clear = signalAspect(s, signal.id) !== 'halt';
  const cached = distantEntry(
    signal,
    placement,
    container,
    drawing,
    clear,
    options,
  );
  return paintDistant(cached, placement.ground, clear, dt, s.paused, options);
}
function paintDistant(
  cached: SignalGraphic,
  p: { x: number; y: number },
  clear: boolean,
  dt: number,
  paused: boolean,
  options: SignalOptions,
) {
  const visible = onScreen(p, options);
  const changed = cached.graphic.visible !== visible;
  cached.graphic.visible = visible;
  cached.graphic.position.set(p.x, p.y);
  cached.graphic.zIndex = p.y;
  const distant = cached.distant!;
  advanceDistant(
    distant.motion,
    clear,
    dt,
    paused || options.reducedMotion || !visible,
  );
  if (!visible || distant.painted === distant.motion.angle) return changed;
  distant.drawable.paint(distant.motion.angle);
  distant.painted = distant.motion.angle;
  return true;
}
function distantEntry(
  signal: Signal,
  placement: ReturnType<typeof distantSignalPlacement>,
  container: Container,
  drawing: SignalDrawing,
  clear: boolean,
  options: SignalOptions,
): SignalGraphic {
  let cached = drawing.get(signal.id);
  if (!cached) {
    const drawable = createDistant(
      placement.yaw,
      options.materials,
      mastDesignation(signal),
    );
    cached = {
      graphic: new Graphics(),
      angles: [],
      distant: { drawable, motion: distantMotion(clear), painted: NaN },
    };
    cached.graphic.addChild(drawable.root);
    drawing.set(signal.id, cached);
    container.addChild(cached.graphic);
  }
  return cached;
}
function onScreen(
  p: { x: number; y: number },
  { view, viewport }: SignalOptions,
) {
  if (!view || !viewport) return true;
  return visibleNear(view, viewport, p, 4);
}
export function publishDistantSignals(
  element: HTMLElement,
  drawing: SignalDrawing,
) {
  element.dataset.distantSignals = [...drawing]
    .filter(([, v]) => v.distant)
    .map(([id, v]) => {
      const d = v.distant!;
      return `${id}:${d.drawable.root.label}:${d.motion.target ? 'proceed' : 'halt'}:${d.motion.elapsed < DISTANT_DURATION ? 'moving' : 'settled'}`;
    })
    .join(',');
}
