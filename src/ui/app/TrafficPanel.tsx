import type { AppCtx } from './derive';
import { KleinwaldeTimetable } from '../timetable/KleinwaldeTimetable';
import { openTransfer } from '../transfers/open-transfer';
import { TrainLog } from '../timetable/TrainLog';

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  if (ctx.state.network.stations?.[0]?.id === 'kw')
    return <KleinwaldeTimetable />;
  return (
    <TrainLog
      state={ctx.state}
      command={ctx.command}
      openDraft={(id) => openTransfer(ctx, id)}
    />
  );
}
