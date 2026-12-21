import type { AppCtx } from '../app/derive';
import { useBindings, keysFor } from '../keyboard/bindings';
import { keyLabel } from '../keyboard/keys';
import { jumpActions } from './jump-actions';

export function JumpBar({ ctx }: { ctx: AppCtx }) {
  useBindings();
  return (
    <nav className="jump-bar" aria-label="Sprungziele">
      {jumpActions(ctx.state.network)
        .filter(({ target }) => !target.hidden)
        .map(({ target, action }) => {
          const key = keysFor(action)[0];
          return (
            <button
              key={action.id}
              type="button"
              className="secondary compact"
              data-guide={action.id}
              aria-keyshortcuts={key}
              onClick={() => action.run(ctx)}
            >
              {key && <kbd>{keyLabel(key)}</kbd>}
              {target.label}
            </button>
          );
        })}
    </nav>
  );
}
