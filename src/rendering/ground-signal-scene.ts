import type { DistantDrawing } from './distant-signal-scene';
import type { SemaphoreDrawing } from './semaphore-scene';
import { Graphics } from 'pixi.js';
import type { Container } from 'pixi.js';
import type { GameState, Signal } from '../shared/types';
import { signalAspect } from '../simulation/signalling';
import { groundSignalPlacement } from './signal-placement';
import { groundSignalVariant } from './ground-signal-model';
import { createGroundSignal } from './ground-signal-drawing';
import {
  groundSignalMotion,
  advanceGroundSignal,
  GROUND_SIGNAL_DURATION,
} from './ground-signal-motion';
import type { GroundSignalMotion } from './ground-signal-motion';
import type { MaterialPalette } from './coal-materials';
import type { CameraView } from './world-view-types';
type Ground = {
  drawable: ReturnType<typeof createGroundSignal>;
  motion: GroundSignalMotion;
  painted: number;
};
export type SignalGraphic = {
  graphic: Graphics;
  angles: number[];
  ground?: Ground;
  semaphore?: SemaphoreDrawing;
  distant?: DistantDrawing;
};
export type SignalDrawing = Map<string, SignalGraphic>;
export type SignalOptions = {
  materials?: MaterialPalette;
  reducedMotion?: boolean;
  view?: CameraView;
  viewport?: { clientWidth: number; clientHeight: number };
};
export function drawGroundSignal(
  s: GameState,
  signal: Signal,
  container: Container,
  drawing: SignalDrawing,
  dt: number,
  options: SignalOptions,
) {
  const clear = signalAspect(s, signal.id) !== 'halt';
  const placement = groundSignalPlacement(s.network, signal);
  const cached = groundEntry(
    signal,
    placement,
    container,
    drawing,
    clear,
    options,
  );
  return paintGround(
    cached,
    signal,
    placement.ground,
    clear,
    dt,
    s.paused,
    options,
  );
}
function paintGround(
  cached: SignalGraphic,
  signal: Signal,
  p: { x: number; y: number },
  clear: boolean,
  dt: number,
  paused: boolean,
  options: SignalOptions,
) {
  const ground = cached.ground!;
  cached.graphic.position.set(p.x, p.y);
  cached.graphic.zIndex = p.y;
  const visible = onScreen(p, options),
    changed = cached.graphic.visible !== visible;
  cached.graphic.visible = visible;
  advanceGroundSignal(
    ground.motion,
    clear,
    dt,
    paused || options.reducedMotion || !visible,
  );
  if (!visible || ground.painted === ground.motion.angle) return changed;
  ground.drawable.paint(ground.motion.angle);
  ground.painted = ground.motion.angle;
  cached.graphic.label = `sperrsignal:${signal.id}:${groundSignalVariant(signal)}:${clear ? 'clear' : 'halt'}`;
  return true;
}
function groundEntry(
  signal: Signal,
  placement: ReturnType<typeof groundSignalPlacement>,
  container: Container,
  drawing: SignalDrawing,
  clear: boolean,
  options: SignalOptions,
) {
  let cached = drawing.get(signal.id);
  if (!cached) {
    const drawable = createGroundSignal(
      placement.variant,
      placement.yaw,
      options.materials,
      signal.id,
    );
    cached = {
      graphic: new Graphics(),
      angles: [],
      ground: { drawable, motion: groundSignalMotion(clear), painted: NaN },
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
  return (
    (p.x + 1) * view.scale + view.tx >= 0 &&
    (p.x - 1) * view.scale + view.tx <= viewport.clientWidth &&
    (p.y + 0.5) * view.scale + view.ty >= 0 &&
    (p.y - 3) * view.scale + view.ty <= viewport.clientHeight
  );
}
export function publishGroundSignals(
  element: HTMLElement,
  drawing: SignalDrawing,
) {
  element.dataset.groundSignals = [...drawing]
    .filter(([, v]) => v.ground)
    .map(
      ([id, v]) =>
        `${id}:${v.ground!.drawable.root.label}:${v.ground!.motion.target ? 'clear' : 'halt'}:${v.ground!.motion.elapsed < GROUND_SIGNAL_DURATION ? 'moving' : 'settled'}`,
    )
    .join(',');
}
