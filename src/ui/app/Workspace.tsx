import type { AppCtx } from './derive';
import { MapArea } from './MapArea';
import { Inspector } from './Inspector';

export function inspectorVisible({ sel }: AppCtx) {
  const { vehicle, consist, interlocking, crossing, edge } = sel;
  return !!((vehicle && consist) || interlocking || crossing || edge);
}

export function Workspace({ ctx }: { ctx: AppCtx }) {
  const interlockingView = !!ctx.sel.interlocking;
  return (
    <main
      className={`workspace ${interlockingView ? 'interlocking-workspace' : ''}`}
    >
      <MapArea ctx={ctx} />
      {inspectorVisible(ctx) && <Inspector ctx={ctx} />}
    </main>
  );
}
