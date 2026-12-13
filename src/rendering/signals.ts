import { mastDesignation } from './signal-plates';
import { gpuLift } from './gpu/gpu-routing';
import { signalLift } from './signal-placement';
import { drawDistantScene } from './distant-signal-scene';
import { createDistantPreview } from './distant-signal-drawing';
import { drawSemaphoreSignal } from './semaphore-scene';
import { createSemaphorePreview } from './semaphore-drawing';
import { createGroundSignalPreview } from './ground-signal-preview';
import { groundSignalVariant } from './ground-signal-model';
import type { Container } from 'pixi.js';
import type { GameState, Signal, Selection } from '../shared/types';
import { drawGroundSignal } from './ground-signal-scene';
import type { SignalDrawing, SignalOptions } from './ground-signal-scene';
export { signalPoint, signalHeadPoint } from './signal-placement';
export type { SignalDrawing } from './ground-signal-scene';
export function drawSignals(
  s: GameState,
  container: Container,
  _selection: Selection,
  drawing: SignalDrawing,
  dt: number,
  options: SignalOptions = {},
) {
  let changed = false;
  for (const signal of s.network.signals) {
    const cached = drawing.get(signal.id);
    const lift = cached?.lift ?? signalLift(s.network, signal);
    changed =
      gpuLift(lift, () =>
        drawOne(s, signal, container, drawing, dt, options),
      ) || changed;
    if (cached?.lift === undefined) {
      const current = drawing.get(signal.id);
      if (current) current.lift = lift;
    }
  }
  return changed;
}

function drawOne(
  s: GameState,
  signal: Signal,
  container: Container,
  drawing: SignalDrawing,
  dt: number,
  options: SignalOptions,
) {
  if (signal.kind === 'ground')
    return drawGroundSignal(s, signal, container, drawing, dt, options);
  if (signal.kind === 'semaphore')
    return drawSemaphoreSignal(s, signal, container, drawing, dt, options);
  return drawDistantScene(s, signal, container, drawing, dt, options);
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
      {},
      mastDesignation(signal),
    );
  if (signal.kind === 'ground')
    return createGroundSignalPreview(
      groundSignalVariant(signal),
      aspect !== 'halt',
      transition?.progress ?? null,
    );
  return createDistantPreview(
    aspect !== 'halt',
    transition?.progress ?? null,
    -Math.PI / 8,
    {},
    mastDesignation(signal),
  );
}
