import { useState } from 'react';
import { Tabs } from '../../ui/common/Tabs';
import { FlowList } from './FlowList';
import { GoodsTable } from './GoodsTable';
import { LinePanel } from './LinePanel';
import { SitePanel } from './SitePanel';
import { StationPanel } from './StationPanel';
import { TrafficTable } from './TrafficTable';
import type { Planner, Selection } from './use-planner';
import { WarningList } from './WarningList';

type View = 'selection' | 'flows' | 'goods' | 'traffic' | 'warnings';

function Selected({ planner }: { planner: Planner }) {
  const { selection } = planner;
  if (selection?.kind === 'site')
    return <SitePanel key={selection.id} planner={planner} id={selection.id} />;
  if (selection?.kind === 'station')
    return <StationPanel planner={planner} id={selection.id} />;
  if (selection?.kind === 'line')
    return <LinePanel planner={planner} id={selection.id} />;
  return <p>Betrieb, Station oder Strecke auf der Karte wählen.</p>;
}

function Content({ planner, view }: { planner: Planner; view: View }) {
  if (view === 'flows') {
    const { analysis, inScope } = planner;
    const flows = analysis.flows.filter(
      (f) => inScope(f.from.station) || inScope(f.to.station),
    );
    return <FlowList planner={planner} flows={flows} />;
  }
  if (view === 'goods') return <GoodsTable planner={planner} />;
  if (view === 'traffic') return <TrafficTable planner={planner} />;
  if (view === 'warnings') return <WarningList planner={planner} />;
  return <Selected planner={planner} />;
}

export function SidePanel({ planner }: { planner: Planner }) {
  const [view, setView] = useState<View>('selection');
  const [seen, setSeen] = useState<Selection>(null);
  if (planner.selection !== seen) {
    setSeen(planner.selection);
    if (planner.selection) setView('selection');
  }
  return (
    <aside className="side-panel" aria-label="Auswertung">
      <Tabs<View>
        label="Auswertung"
        value={view}
        onChange={setView}
        items={[
          ['selection', 'Auswahl'],
          ['flows', 'Warenläufe'],
          ['goods', 'Mengen'],
          ['traffic', 'Verkehr'],
          ['warnings', `Hinweise (${planner.warnings.length})`],
        ]}
      />
      <div className="panel-body">
        <Content planner={planner} view={view} />
      </div>
    </aside>
  );
}
