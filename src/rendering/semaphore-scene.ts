import { GROUND_SIGNAL_TRAVEL } from './ground-signal-motion';
import { lineStop } from './line-motion';
import { mastDesignation } from './signal-plates';
import { signalVisible } from './signal-visibility';
import { semaphoreAspect } from './semaphore-model';
import { Container } from './scene';
import type { GameState, Signal } from '../shared/types';
import type {
  SignalDrawing,
  SignalGraphic,
  SignalOptions,
} from './ground-signal-scene';
import { signalAspect } from '../simulation/signalling';
import { mainSignalPlacement, signalPose } from './signal-placement';
import { createMapSemaphore } from './semaphore-gpu';
import { semaphoreMotion, advanceSemaphore } from './semaphore-motion';
import type { SemaphoreMotion } from './semaphore-motion';
import { SEMAPHORE_DURATION } from './semaphore-arms';
export type SemaphoreDrawing = {
  drawable: ReturnType<typeof createMapSemaphore>;
  motion: SemaphoreMotion;
  painted: number[];
  placement: string;
};
export function drawSemaphoreSignal(
  s: GameState,
  signal: Signal,
  container: Container,
  drawing: SignalDrawing,
  dt: number,
  options: SignalOptions,
) {
  const placement = mainSignalPlacement(s.network, signal);
  const aspect = signalAspect(s, signal.id);
  const target = semaphoreAspect(aspect);
  const cached = semaphoreEntry(
    signal,
    placement,
    container,
    drawing,
    target,
    options.materials,
  );
  const painted = paintSemaphore(
    cached,
    placement.ground,
    target,
    dt,
    s.paused,
    options,
  );
  return liveView(s, signal, cached) || painted;
}
function liveView(s: GameState, signal: Signal, cached: SignalGraphic) {
  if (!cached.graphic.visible) return false;
  const pose = signalPose(s.network, signal);
  return cached.semaphore!.drawable.view(pose.ground, pose.yaw);
}
function paintSemaphore(
  cached: SignalGraphic,
  p: { x: number; y: number },
  target: 'halt' | 'proceed' | 'diverging',
  dt: number,
  paused: boolean,
  options: SignalOptions,
) {
  const rotation = options.view?.rotation ?? 0;
  cached.graphic.position.set(p.x, p.y);
  cached.graphic.zIndex = p.x * Math.sin(rotation) + p.y * Math.cos(rotation);
  const visible = signalVisible(p, 7, options),
    changed = cached.graphic.visible !== visible;
  cached.graphic.visible = visible;
  const main = cached.semaphore!;
  moveArms(
    main.motion,
    target,
    dt,
    paused,
    options.reducedMotion || !visible,
    p,
  );
  if (!visible || main.motion.angles.every((a, i) => a === main.painted[i]))
    return changed;
  main.drawable.paint(main.motion.angles);
  main.painted = [...main.motion.angles];
  return true;
}
function semaphoreEntry(
  signal: Signal,
  placement: ReturnType<typeof mainSignalPlacement>,
  container: Container,
  drawing: SignalDrawing,
  aspect: 'halt' | 'proceed' | 'diverging',
  materials: SignalOptions['materials'],
): SignalGraphic {
  const key = `${placement.arms}`;
  let cached = semaphoreCache(drawing, signal.id, key);
  if (!cached) {
    const drawable = createMapSemaphore(
      placement.arms,
      mastDesignation(signal),
      placement.yaw,
      materials,
    );
    cached = {
      graphic: new Container(),
      angles: [],
      semaphore: newSemaphoreDrawing(drawable, placement.arms, aspect, key),
    };
    cached.graphic.addChild(drawable.root);
    drawing.set(signal.id, cached);
    container.addChild(cached.graphic);
  }
  return cached;
}
export function publishMainSignals(
  element: HTMLElement,
  drawing: SignalDrawing,
) {
  element.dataset.mainSignals = [...drawing]
    .filter(([, v]) => v.semaphore)
    .map(([id, v]) => {
      const main = v.semaphore!;
      return `${id}:${main.drawable.root.label}:${main.motion.aspect}:${main.motion.elapsed < SEMAPHORE_DURATION ? 'moving' : 'settled'}`;
    })
    .join(',');
}

function newSemaphoreDrawing(
  drawable: ReturnType<typeof createMapSemaphore>,
  arms: 1 | 2,
  aspect: 'halt' | 'proceed' | 'diverging',
  placement: string,
): SemaphoreDrawing {
  return {
    drawable,
    motion: semaphoreMotion(arms, aspect),
    painted: [],
    placement,
  };
}
function semaphoreCache(drawing: SignalDrawing, id: string, key: string) {
  const cached = drawing.get(id);
  if (cached?.semaphore && cached.semaphore.placement !== key) {
    cached.graphic.destroy({ children: true });
    drawing.delete(id);
    return undefined;
  }
  return cached;
}

function moveArms(
  motion: SemaphoreMotion,
  target: SemaphoreMotion['aspect'],
  dt: number,
  paused: boolean,
  snap: boolean,
  p: { x: number; y: number },
) {
  const before = motion.aspect === target ? motion.elapsed : 0;
  advanceSemaphore(motion, target, dt, paused || snap);
  if (
    !paused &&
    before < GROUND_SIGNAL_TRAVEL &&
    motion.elapsed >= GROUND_SIGNAL_TRAVEL
  )
    lineStop('arm', p);
}
