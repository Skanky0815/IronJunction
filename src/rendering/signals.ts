import { drawSemaphoreSignal } from './semaphore-scene';
import { createSemaphorePreview } from './semaphore-drawing';
import { createGroundSignalPreview } from './ground-signal-preview';
import { groundSignalVariant } from './ground-signal-model';
import { Container, Graphics } from 'pixi.js';
import type { GameState, Signal, Selection } from '../shared/types';
import { signalPoint } from './signal-placement';
import { drawGroundSignal } from './ground-signal-scene';
import type { SignalDrawing, SignalOptions } from './ground-signal-scene';
import { advanceAngle } from './animation';
import { signalAspect } from '../simulation/signalling';
export { signalPoint, signalHeadPoint } from './signal-placement';
export type { SignalDrawing } from './ground-signal-scene';
export function drawSignals(
  s: GameState,
  container: Container,
  selection: Selection,
  drawing: SignalDrawing,
  dt: number,
  options: SignalOptions = {},
) {
  let changed = false;
  for (const signal of s.network.signals) {
    if (signal.kind === 'ground') {
      changed =
        drawGroundSignal(s, signal, container, drawing, dt, options) || changed;
      continue;
    }
    if (signal.kind === 'semaphore') {
      changed =
        drawSemaphoreSignal(s, signal, container, drawing, dt, options) ||
        changed;
      continue;
    }
    changed =
      drawDistantScene(s, signal, container, selection, drawing, dt) || changed;
  }
  return changed;
}

function drawDistantScene(
  s: GameState,
  signal: Signal,
  container: Container,
  selection: Selection,
  drawing: SignalDrawing,
  dt: number,
) {
  const aspect = signalAspect(s, signal.id),
    clear = aspect !== 'halt';
  const targets = signalTargetAngles(signal, aspect, clear);
  const fresh = !drawing.has(signal.id);
  const cached = cachedSignal(drawing, container, signal.id, targets);
  const next = cached.angles.map((a, i) => advanceAngle(a, targets[i], dt));
  const moved = next.some((a, i) => Math.abs(a - cached.angles[i]) > 1e-9);
  cached.angles = next;
  if (!fresh && !moved && !selection) return false;

  paintSignal(s, signal, cached, { clear, selection });
  return true;
}

function paintSignal(
  s: GameState,
  signal: Signal,
  { graphic: g, angles }: { graphic: Graphics; angles: number[] },
  { clear, selection }: { clear: boolean; selection: Selection },
) {
  const p = signalPoint(s.network, signal);
  g.clear();
  g.position.set(p.x, p.y);
  if (selection?.kind === 'signal' && selection.id === signal.id)
    g.roundRect(-2, -9, 8, 10, 1).stroke({ color: 0xf5d17f, width: 0.3 });
  if (signal.kind === 'distant') drawDistantSignal(g, angles, clear);
}

function cachedSignal(
  drawing: SignalDrawing,
  container: Container,
  id: string,
  targets: number[],
) {
  let cached = drawing.get(id);
  if (!cached) {
    cached = { graphic: new Graphics(), angles: [...targets] };
    drawing.set(id, cached);
    container.addChild(cached.graphic);
  }
  return cached;
}

function signalTargetAngles(signal: Signal, aspect: string, clear: boolean) {
  return signal.kind === 'distant'
    ? [clear ? Math.PI / 2 : 0, 0, 0]
    : [
        clear ? -Math.PI / 4 : 0,
        aspect === 'diverging' ? -Math.PI / 4 : Math.PI / 2,
        clear ? -Math.PI / 4 : 0,
      ];
}

function drawDistantSignal(g: Graphics, angles: number[], clear: boolean) {
  g.moveTo(0, 0).lineTo(0, -5.7).stroke({ color: 0xe9e6d7, width: 0.35 });
  for (let y = -5; y < 0; y += 1)
    g.moveTo(0, y)
      .lineTo(0, y + 0.45)
      .stroke({ color: 0x9b5140, width: 0.36 });
  g.rect(-0.65, -2.5, 1.3, 1.3)
    .fill(0xfaf8e8)
    .stroke({ color: 0x3f473e, width: 0.12 });
  g.moveTo(-0.45, -2.3)
    .lineTo(0.45, -1.4)
    .moveTo(0.45, -2.3)
    .lineTo(-0.45, -1.4)
    .stroke({ color: 0x354234, width: 0.13 });
  const fold = Math.abs(Math.cos(angles[0]));
  g.ellipse(0, -5.4, 1.1, Math.max(0.1, 1.1 * fold))
    .fill(0xfaf8e8)
    .stroke({ color: 0x343d33, width: 0.1 });
  g.ellipse(0, -5.4, 0.84, Math.max(0.05, 0.84 * fold))
    .fill(0xe2bd43)
    .stroke({ color: 0x343d33, width: 0.14 });
  g.circle(-1.35, -4.3, 0.17).fill(clear ? 0x6e9660 : 0xbfa14b);
  g.circle(1.35, -6.2, 0.17).fill(clear ? 0x6e9660 : 0xbfa14b);
}

export function createSignalPreview(
  signal: Signal,
  aspect: 'halt' | 'proceed' | 'diverging' = 'halt',
  transition?: { from: 'halt' | 'proceed' | 'diverging'; progress: number },
) {
  if (signal.kind === 'semaphore')
    return createSemaphorePreview(
      signal.arms ?? 2,
      aspect,
      transition?.progress ?? null,
      -Math.PI / 8,
      false,
      {},
    );
  if (signal.kind === 'ground')
    return createGroundSignalPreview(
      groundSignalVariant(signal),
      aspect !== 'halt',
      transition?.progress ?? null,
    );
  return distantPreview(signal, aspect, transition);
}
function distantPreview(
  signal: Signal,
  aspect: 'halt' | 'proceed' | 'diverging',
  transition?: { from: 'halt' | 'proceed' | 'diverging'; progress: number },
) {
  const g = new Graphics(),
    clear = aspect !== 'halt',
    targets = signalTargetAngles(signal, aspect, clear);
  const from = signalTargetAngles(
    signal,
    transition?.from ?? aspect,
    (transition?.from ?? aspect) !== 'halt',
  );
  const progress = Math.max(0, Math.min(1, transition?.progress ?? 1));
  const angles = targets.map(
    (target, i) => from[i] + (target - from[i]) * progress,
  );
  if (signal.kind === 'distant') drawDistantSignal(g, angles, clear);

  return g;
}
