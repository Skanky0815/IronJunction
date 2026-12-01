import { FreightPanel } from '../FreightPanel';
import { PassengerPanel } from '../PassengerPanel';
import type { AppCtx } from './derive';

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  const { trafficTab, setTrafficTab } = ctx.ui.nav;
  const { state, command, controls } = ctx;
  return (
    <>
      <div className="traffic-tabs" role="tablist" aria-label="Streckendienste">
        <button
          role="tab"
          aria-selected={trafficTab === 'freight'}
          onClick={() => setTrafficTab('freight')}
        >
          Güterübergabe
        </button>
        <button
          role="tab"
          aria-selected={trafficTab === 'passenger'}
          onClick={() => setTrafficTab('passenger')}
        >
          Personenverkehr
        </button>
      </div>
      {trafficTab === 'freight' ? (
        <FreightPanel state={state} command={command} controls={controls} />
      ) : (
        <PassengerPanel state={state} command={command} controls={controls} />
      )}
    </>
  );
}
