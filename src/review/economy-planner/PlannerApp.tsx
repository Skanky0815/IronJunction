import { useState } from 'react';
import { Tabs } from '../../ui/common/Tabs';
import { DayView } from './DayView';
import { moveSite, placeTemplate, restoreSite } from './draft';
import { DraftBar } from './DraftBar';
import { FilterBar } from './FilterBar';
import { NetworkMap } from './NetworkMap';
import { Palette } from './Palette';
import { SidePanel } from './SidePanel';
import { useDrag, type Drag, type DragItem } from './use-drag';
import { usePlanner, type Planner } from './use-planner';

function apply(planner: Planner, item: DragItem, station: string) {
  planner.update((d) => {
    if (item.kind === 'template') return placeTemplate(d, item.id, station);
    if (item.kind === 'site') return moveSite(d, item.id, station);
    return moveSite(restoreSite(d, item.id), item.id, station);
  });
}

function Ghost({ drag }: { drag: Drag | null }) {
  if (!drag) return null;
  return (
    <div
      className={`drag-ghost ${drag.station ? 'can-drop' : ''}`}
      style={{ left: drag.x + 12, top: drag.y + 12 }}
    >
      {drag.item.name}
    </div>
  );
}

type MainView = 'map' | 'day';

function ViewTabs(props: { view: MainView; set: (view: MainView) => void }) {
  return (
    <Tabs<MainView>
      label="Ansicht"
      value={props.view}
      onChange={props.set}
      items={[
        ['map', 'Netzkarte'],
        ['day', 'Tagessimulation'],
      ]}
    />
  );
}

export function PlannerApp() {
  const [view, setView] = useState<MainView>('map');
  const planner = usePlanner();
  const place = (item: DragItem, station: string) =>
    apply(planner, item, station);
  const { drag, start } = useDrag(place);
  return (
    <div className={`planner ${drag ? 'is-dragging' : ''}`}>
      <DraftBar planner={planner} />
      <Palette planner={planner} start={start} place={place} />
      <main>
        <ViewTabs view={view} set={setView} />
        <FilterBar planner={planner} />
        <div className="main-tab" hidden={view !== 'map'}>
          <NetworkMap
            planner={planner}
            start={start}
            target={drag?.station ?? null}
          />
        </div>
        {view === 'day' && <DayView planner={planner} />}
      </main>
      <SidePanel planner={planner} />
      <Ghost drag={drag} />
    </div>
  );
}
