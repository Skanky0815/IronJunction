import { industry } from '../../simulation/industries';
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

function destinations(ctx: AppCtx) {
  const { network } = ctx.state;
  const shown = JUMP_TARGETS.flatMap((t, i) =>
    ['station', 'bw', 'Fw', 'Fo', 'saw', 'mine', 'goodsShed'].includes(t.id) &&
    jumpView(network, t.id)
      ? [i]
      : [],
  );
  const pinned = shown.map((i) => JUMP_TARGETS[i].id);
  const boxes = network.interlockings
    .filter((b) => !b.id.startsWith('Bk'))
    .map((b) => ({ id: b.id, label: 'Stw ' + b.id }));
  const sites = ctx.state.economy.industries
    .map(({ id }) => industry(id))
    .filter((b) => !b.external)
    .map((b) => ({ id: b.id, label: b.name.split(' · ')[0] }));
  const local = [...boxes, ...sites].filter((t) => !pinned.includes(t.id));
  return { local, shown };
}
export function JumpBar({ ctx }: { ctx: AppCtx }) {
  useBindings();
  const { local, shown } = destinations(ctx);
  const { network } = ctx.state;
  return (
    <nav className="jump-bar" aria-label="Sprungziele">
      {shown.map((i) => (
        <JumpButton key={JUMP_TARGETS[i].id} ctx={ctx} index={i} />
      ))}
      {local
        .filter((t) => jumpView(network, t.id))
        .map(({ id, label }) => (
          <button
            key={id}
            type="button"
            className="secondary compact"
            data-guide={`jump-${id}`}
            onClick={() => jumpTo(ctx, id)}
          >
            {label}
          </button>
        ))}
    </nav>
  );
}
