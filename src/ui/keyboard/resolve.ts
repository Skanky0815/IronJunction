import type { AppCtx } from '../app/derive';
import { ACTIONS } from './actions';
import type { ShortcutContext } from './actions';
import { keysFor } from './bindings';

export function activeContexts(ctx: AppCtx): ShortcutContext[] {
  const kind = ctx.ui.nav.selection?.kind;
  const selected: ShortcutContext | null =
    kind === 'vehicle'
      ? 'vehicle'
      : kind === 'interlocking'
        ? 'interlocking'
        : kind === 'switch'
          ? 'switch'
          : kind === 'signal'
            ? 'signal'
            : null;
  return selected ? [selected, 'global'] : ['global'];
}

export function resolveAction(ctx: AppCtx, key: string) {
  for (const context of activeContexts(ctx)) {
    const action = ACTIONS.find(
      (a) => a.context === context && keysFor(a).includes(key),
    );
    if (action) return action;
  }
  return null;
}
