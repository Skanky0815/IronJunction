import type { AppCtx } from './derive';
import { ToolRail } from './ToolRail';
import { MapArea } from './MapArea';
import { Inspector } from './Inspector';

export function Workspace({ ctx }: { ctx: AppCtx }) {
  const interlockingView = ctx.sel.interlocking && ctx.ui.nav.tab === 'betrieb';
  return (
    <main
      className={`workspace ${interlockingView ? 'interlocking-workspace' : ''}`}
    >
      <ToolRail ctx={ctx} />
      <MapArea ctx={ctx} />
      <Inspector ctx={ctx} />
    </main>
  );
}
