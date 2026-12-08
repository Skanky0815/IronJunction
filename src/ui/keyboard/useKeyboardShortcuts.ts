import { useEffect } from 'react';
import type { AppCtx } from '../app/derive';
import { isCapturing } from './bindings';
import { createHeldPan, type HeldPan } from './held-pan';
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
) {
  if (isCapturing() || event.ctrlKey || event.metaKey || event.altKey) return;
  if (ignoredTarget(event.target)) return;
  const key = normalizeKey(event);
  if (activatesFocusedButton(key, event.target)) return;
  const action = resolveAction(ctx, key);
  if (action?.hold && held && ctx.controls.current) {
    held.press(key, action.hold);
    event.preventDefault();
    return;
  }
  if (!action || (event.repeat && !action.repeat)) return;
  if (action.run(ctx)) event.preventDefault();
}

export function useKeyboardShortcuts(ctx: { current: AppCtx | null }) {
  useEffect(() => {
    const held = createHeldPan((dx, dy) =>
      ctx.current?.controls.current?.pan(dx, dy),
    );
    const clear = () => held.clear();
    const off = listen([
      [
        window,
        'keydown',
        (e) =>
          ctx.current && handleShortcut(ctx.current, e as KeyboardEvent, held),
      ],
      [window, 'keyup', (e) => held.release(normalizeKey(e as KeyboardEvent))],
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
