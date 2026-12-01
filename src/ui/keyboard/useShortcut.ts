import { ACTIONS } from './actions';
import { keysFor, useBindings } from './bindings';
import { keysLabel } from './keys';

export function useShortcut(id: string, label?: string) {
  useBindings();
  const action = ACTIONS.find((a) => a.id === id);
  const keys = action ? keysFor(action) : [];
  const shown = keysLabel(keys);
  return {
    props: {
      'data-shortcut': id,
      'aria-keyshortcuts': keys.length ? keys.join(' ') : undefined,
    },
    title: label ? (keys.length ? `${label} (${shown})` : label) : shown,
  };
}
