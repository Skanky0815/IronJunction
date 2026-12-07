import type { AppCtx } from './derive';
import { SelectionPanel } from './SelectionPanel';

export function Inspector({ ctx }: { ctx: AppCtx }) {
  return (
    <aside className="inspector">
      <SelectionPanel ctx={ctx} />
    </aside>
  );
}
