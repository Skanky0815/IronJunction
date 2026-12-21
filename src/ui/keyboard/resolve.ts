import type { AppCtx } from '../app/derive';
import { actionsFor } from './actions';
import type { ShortcutContext } from './actions';
import { keysFor } from './bindings';

export function activeContexts(ctx: AppCtx): ShortcutContext[] {
  const kind = ctx.ui.nav.selection?.kind;
  return kind === 'vehicle' || kind === 'interlocking'
    ? [kind, 'global']
    : ['global'];
}

export function resolveAction(ctx: AppCtx, key: string) {
  const actions = actionsFor(ctx.state?.network);
  for (const context of activeContexts(ctx)) {
    const action = actions.find(
      (a) => a.context === context && keysFor(a).includes(key),
    );
    if (action) return action;
  }
  return null;
}
