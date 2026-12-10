import { useEffect } from 'react';
import type { AppCtx } from '../app/derive';
import { isCapturing } from './bindings';
import { createHeldPan, type HeldPan } from './held-pan';
import { createHeldTurn, type HeldTurn } from './held-turn';
import { normalizeKey } from './keys';
import { resolveAction } from './resolve';

export function ignoredTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable) return true;
  return ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

function activatesFocusedButton(key: string, target: EventTarget | null) {
  return key === 'Space' && target instanceof HTMLButtonElement;
}

export function handleShortcut(
  ctx: AppCtx,
  event: KeyboardEvent,
  held?: HeldPan,
  turning?: HeldTurn,
) {
  if (isCapturing() || event.ctrlKey || event.metaKey || event.altKey) return;
  if (ignoredTarget(event.target)) return;
  const key = normalizeKey(event);
  if (activatesFocusedButton(key, event.target)) return;
  const action = resolveAction(ctx, key);
  const { menu, loading } = ctx.ui.menu;
  if ((menu || loading) && action?.id !== 'close') return;
  if (action?.hold && held && ctx.controls.current) {
    held.press(key, action.hold);
    event.preventDefault();
    return;
  }
  if (action?.turn && turning && ctx.controls.current) {
    turning.press(key, action.turn);
    event.preventDefault();
    return;
  }
  if (!action || (event.repeat && !action.repeat)) return;
  if (action.run(ctx)) event.preventDefault();
}

function heldCamera(ctx: { current: AppCtx | null }) {
  const controls = () => ctx.current?.controls.current;
  return {
    held: createHeldPan((dx, dy) => controls()?.pan(dx, dy)),
    turning: createHeldTurn({
      spin: (angle) => controls()?.spin(angle),
      settle: () => controls()?.settle(),
    }),
  };
}

function keyListeners(
  ctx: { current: AppCtx | null },
  { held, turning }: ReturnType<typeof heldCamera>,
): Listener[] {
  const down = (e: Event) =>
    ctx.current &&
    handleShortcut(ctx.current, e as KeyboardEvent, held, turning);
  const up = (e: Event) => {
    const key = normalizeKey(e as KeyboardEvent);
    held.release(key);
    turning.release(key);
  };
  return [
    [window, 'keydown', down],
    [window, 'keyup', up],
  ];
}

export function useKeyboardShortcuts(ctx: { current: AppCtx | null }) {
  useEffect(() => {
    const camera = heldCamera(ctx);
    const clear = () => (camera.held.clear(), camera.turning.clear());
    const off = listen([
      ...keyListeners(ctx, camera),
      [window, 'blur', clear],
      [window, 'focusin', (e) => ignoredTarget(e.target) && clear()],
      [
        document,
        'visibilitychange',
        () => document.visibilityState === 'hidden' && clear(),
      ],
    ]);
    return () => {
      clear();
      off();
    };
  }, [ctx]);
}

type Listener = [EventTarget, string, (event: Event) => unknown];

function listen(listeners: Listener[]) {
  for (const [target, type, run] of listeners)
    target.addEventListener(type, run);
  return () => {
    for (const [target, type, run] of listeners)
      target.removeEventListener(type, run);
  };
}
