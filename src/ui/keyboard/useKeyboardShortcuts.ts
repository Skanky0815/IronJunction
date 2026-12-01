import { useEffect } from 'react';
import type { AppCtx } from '../app/derive';
import { isCapturing } from './bindings';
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

export function handleShortcut(ctx: AppCtx, event: KeyboardEvent) {
  if (isCapturing() || event.ctrlKey || event.metaKey || event.altKey) return;
  if (ignoredTarget(event.target)) return;
  const key = normalizeKey(event);
  if (activatesFocusedButton(key, event.target)) return;
  const action = resolveAction(ctx, key);
  if (!action || (event.repeat && !action.repeat)) return;
  if (action.run(ctx)) event.preventDefault();
}

export function useKeyboardShortcuts(ctx: { current: AppCtx | null }) {
  useEffect(() => {
    const listener = (event: KeyboardEvent) => {
      if (ctx.current) handleShortcut(ctx.current, event);
    };
    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, [ctx]);
}
