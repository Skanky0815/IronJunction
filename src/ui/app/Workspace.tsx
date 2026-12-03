import type { AppCtx } from './derive';
import { MapArea } from './MapArea';
import { Inspector } from './Inspector';

export function inspectorVisible({ ui, sel }: AppCtx) {
  if (ui.nav.tab === 'fahrzeuge') return true;
  const { vehicle, consist, industry, interlocking, signal } = sel;
  return (
    !!(vehicle && consist) ||
    !!(industry || interlocking || signal) ||
    !!(sel.crossing || sel.sw || sel.edge)
  );
}

export function Workspace({ ctx }: { ctx: AppCtx }) {
  const interlockingView = ctx.sel.interlocking && ctx.ui.nav.tab === 'betrieb';
  return (
    <main
      className={`workspace ${interlockingView ? 'interlocking-workspace' : ''}`}
    >
      <MapArea ctx={ctx} />
      {inspectorVisible(ctx) && <Inspector ctx={ctx} />}
    </main>
  );
}
