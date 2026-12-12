import type { AppCtx } from '../app/derive';
import type { ShortcutAction } from '../keyboard/actions';
import { JUMP_TARGETS, jumpView, modalOpen } from './jump-targets';

export function jumpTo(ctx: AppCtx, id: string) {
  const view = jumpView(ctx.state.network, id);
  const controls = ctx.controls.current;
  if (!view || !controls) return false;
  if (ctx.state.network.interlockings.some((box) => box.id === id))
    ctx.ui.select({ kind: 'interlocking', id });
  controls.focus(view.point, view.scale);
  return true;
}

export const JUMP_ACTIONS: ShortcutAction[] = JUMP_TARGETS.map((t) => ({
  id: `jump-${t.id}`,
  label: `Springen: ${t.label}`,
  context: 'global',
  keys: t.key ? [t.key] : [],
  run: (ctx) => !modalOpen() && jumpTo(ctx, t.id),
}));
