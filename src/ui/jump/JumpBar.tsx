import type { AppCtx } from '../app/derive';
import { useBindings, keysFor } from '../keyboard/bindings';
import { keyLabel } from '../keyboard/keys';
import { JUMP_ACTIONS, jumpTo } from './jump-actions';
import { JUMP_TARGETS, jumpView } from './jump-targets';

function JumpButton({ ctx, index }: { ctx: AppCtx; index: number }) {
  const target = JUMP_TARGETS[index];
  const key = keysFor(JUMP_ACTIONS[index])[0];
  return (
    <button
      type="button"
      className="secondary compact"
      aria-keyshortcuts={key}
      onClick={() => jumpTo(ctx, target.id)}
    >
      {key && <kbd>{keyLabel(key)}</kbd>}
      {target.label}
    </button>
  );
}

export function JumpBar({ ctx }: { ctx: AppCtx }) {
  useBindings();
  const { network } = ctx.state;
  return (
    <nav className="jump-bar" aria-label="Sprungziele">
      {JUMP_TARGETS.map((t, i) =>
        jumpView(network, t.id) ? (
          <JumpButton key={t.id} ctx={ctx} index={i} />
        ) : null,
      )}
    </nav>
  );
}
