import { FreightPanel } from '../FreightPanel';
import { PassengerPanel } from '../PassengerPanel';
import type { AppCtx } from './derive';
import { TrainQueue } from '../timetable/TrainQueue';
import { TrainLog } from '../timetable/TrainLog';

const tabs = [
  { id: 'freight', title: 'Güterübergabe' },
  { id: 'passenger', title: 'Personenverkehr' },
] as const;

function TrafficTabs({ ctx }: { ctx: AppCtx }) {
  const { trafficTab, setTrafficTab } = ctx.ui.nav;
  return (
    <div className="traffic-tabs" role="tablist" aria-label="Streckendienste">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          role="tab"
          aria-selected={trafficTab === tab.id}
          onClick={() => setTrafficTab(tab.id)}
        >
          {tab.title}
        </button>
      ))}
    </div>
  );
}

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  const { state, command, controls } = ctx;
  return (
    <>
      <TrainQueue state={state} command={command} />
      <TrainLog state={state} />
      <TrafficTabs ctx={ctx} />
      {ctx.ui.nav.trafficTab === 'freight' ? (
        <FreightPanel state={state} command={command} controls={controls} />
      ) : (
        <PassengerPanel state={state} command={command} controls={controls} />
      )}
    </>
  );
}
