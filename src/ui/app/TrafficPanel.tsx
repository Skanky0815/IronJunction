import { TransferTrips } from '../transfers/TransferTrips';
import { Tabs } from '../common/Tabs';
import { FreightPanel } from '../FreightPanel';
import { PassengerPanel } from '../PassengerPanel';
import { ThroughPanel } from '../ThroughPanel';
import type { AppCtx } from './derive';
import { TrainLog } from '../timetable/TrainLog';

const tabs = [
  ['freight', 'Übergabe'],
  ['passenger', 'Personen'],
  ['through', 'Durchgang'],
] as const;

function TrafficTabs({ ctx }: { ctx: AppCtx }) {
  const { trafficTab, setTrafficTab } = ctx.ui.nav;
  return (
    <Tabs
      className="traffic-tabs"
      label="Streckendienste"
      items={tabs}
      value={trafficTab}
      onChange={setTrafficTab}
    />
  );
}

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  const { state, command, controls } = ctx;
  return (
    <>
      <TrainLog state={state} command={command} />
      <TrafficTabs ctx={ctx} />
      {ctx.ui.nav.trafficTab === 'freight' && (
        <>
          <FreightPanel state={state} command={command} controls={controls} />
          <TransferTrips ctx={ctx} />
        </>
      )}
      {ctx.ui.nav.trafficTab === 'passenger' && (
        <PassengerPanel state={state} command={command} controls={controls} />
      )}
      {ctx.ui.nav.trafficTab === 'through' && (
        <ThroughPanel state={state} command={command} />
      )}
    </>
  );
}
