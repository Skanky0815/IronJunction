import { useState } from 'react';
import { Tabs } from '../../ui/common/Tabs';
import { CountryView } from './CountryView';
import { DayView } from './DayView';
import { moveSite, placeTemplate, restoreSite } from './draft';
import { DraftBar } from './DraftBar';
import { FilterBar } from './FilterBar';
import { NetworkMap } from './NetworkMap';
import { Palette } from './Palette';
import { SidePanel } from './SidePanel';
import { useDrag, type Drag, type DragItem, type StartDrag } from './use-drag';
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

type MainView = 'map' | 'day' | 'countries';

function ViewTabs(props: { view: MainView; set: (view: MainView) => void }) {
  return (
    <Tabs<MainView>
      label="Ansicht"
      value={props.view}
      onChange={props.set}
      items={[
        ['map', 'Netzkarte'],
        ['day', 'Tagessimulation'],
        ['countries', 'Länder'],
      ]}
    />
  );
}

function Views(props: {
  planner: Planner;
  start: StartDrag;
  target: string | null;
}) {
  const { planner } = props;
  const [view, setView] = useState<MainView>('map');
  return (
    <main>
      <ViewTabs view={view} set={setView} />
      {view !== 'countries' && <FilterBar planner={planner} />}
      <div className="main-tab" hidden={view !== 'map'}>
        <NetworkMap
          key={`${planner.draft.id}:${planner.region?.hub ?? ''}`}
          {...props}
        />
      </div>
      {view === 'day' && <DayView planner={planner} />}
      {view === 'countries' && (
        <CountryView planner={planner} show={() => setView('map')} />
      )}
    </main>
  );
}

export function PlannerApp() {
  const planner = usePlanner();
  const place = (item: DragItem, station: string) =>
    apply(planner, item, station);
  const { drag, start } = useDrag(place);
  return (
    <div className={`planner ${drag ? 'is-dragging' : ''}`}>
      <DraftBar planner={planner} />
      <Palette planner={planner} start={start} place={place} />
      <Views planner={planner} start={start} target={drag?.station ?? null} />
      <SidePanel planner={planner} />
      <Ghost drag={drag} />
    </div>
  );
}
