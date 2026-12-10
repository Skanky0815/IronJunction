import { useEffect } from 'react';
import type { ShortcutAction } from './actions';
import { bindKey, conflictingActions, setCapturing } from './bindings';
import { BROWSER_KEYS, bindableKey, keyLabel, normalizeKey } from './keys';

export type CaptureResult = { message: string };

function capture(
  action: ShortcutAction,
  event: KeyboardEvent,
  done: (result: CaptureResult | null) => void,
) {
  event.preventDefault();
  event.stopPropagation();
  const key = normalizeKey(event);
  if (key === 'Escape') return done(null);
  if (BROWSER_KEYS.includes(key))
    return done({ message: `${keyLabel(key)} ist vom Browser belegt.` });
  if (!bindableKey(key))
    return done({
      message: `${keyLabel(key)} ist für die Fokusbedienung reserviert.`,
    });
  const lost = conflictingActions(action, key);
  bindKey(action, key);
  done({
    message: lost.length
      ? `${keyLabel(key)} belegt; entfernt bei: ${lost.map((a) => a.label).join(', ')}.`
      : `${action.label}: ${keyLabel(key)}.`,
  });
}

export function useKeyCapture(
  action: ShortcutAction | null,
  done: (result: CaptureResult | null) => void,
) {
  useEffect(() => {
    if (!action) return;
    setCapturing(true);
    const listener = (event: KeyboardEvent) => capture(action, event, done);
    window.addEventListener('keydown', listener, true);
    return () => {
      window.removeEventListener('keydown', listener, true);
      setCapturing(false);
    };
  }, [action, done]);
}
