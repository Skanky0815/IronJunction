import { flushSync } from 'react-dom';
import { stationLevels, networkLevel } from '../../levels/catalog';
import type { Network } from '../../shared/types';
import type { AppCtx } from '../app/derive';
import type { ShortcutAction } from '../keyboard/actions';
import { levelTargets, jumpView, modalOpen } from './jump-targets';

export function jumpTo(ctx: AppCtx, id: string) {
  const view = jumpView(ctx.state.network, id);
  const controls = ctx.controls.current;
  if (!view || !controls) return false;
  if (ctx.state.network.interlockings.some((box) => box.id === id))
    flushSync(() => ctx.ui.select({ kind: 'interlocking', id }));
  controls.focus(
    view.point,
    view.scale,
    'center' in view && view.center === true,
  );
  return true;
}

export const JUMP_ACTIONS = stationLevels.flatMap((level) =>
  levelTargets(level).map((target) => ({
    target,
    level,
    action: {
      id: 'jump-' + target.id,
      label: 'Springen: ' + target.label,
      context: 'global',
      keys: target.key ? [target.key] : [],
      station: level.id,
      run: (ctx) =>
        !modalOpen() &&
        networkLevel(ctx.state.network) === level &&
        jumpTo(ctx, target.id),
    } satisfies ShortcutAction,
  })),
);

export function jumpActions(network: Network) {
  const active = networkLevel(network);
  return JUMP_ACTIONS.filter(
    ({ level, target }) => level === active && jumpView(network, target.id),
  );
}
