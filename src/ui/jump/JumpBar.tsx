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
      data-guide={`jump-${target.id}`}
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
  const shown = JUMP_TARGETS.flatMap((t, i) =>
    jumpView(network, t.id) ? [i] : [],
  );
  if (!shown.length) return null;
  return (
    <nav className="jump-bar" aria-label="Sprungziele">
      {network.interlockings.some((b) => b.id === 'Kwf') && (
        <KleinwaldeJumps ctx={ctx} />
      )}
      {shown.map((i) => (
        <JumpButton key={JUMP_TARGETS[i].id} ctx={ctx} index={i} />
      ))}
    </nav>
  );
}

function KleinwaldeJumps({ ctx }: { ctx: AppCtx }) {
  const targets = [
    ['Va', 'Vorsignal Va'],
    ['cutting', 'Einschnitt'],
    ['Kwf', 'Stellwerk Kwf'],
  ];
  return targets.map(([id, label]) => (
    <button
      key={id}
      type="button"
      className="secondary compact"
      data-guide={`jump-${id}`}
      onClick={() => jumpTo(ctx, id)}
    >
      {label}
    </button>
  ));
}
