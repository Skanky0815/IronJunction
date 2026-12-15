import type { AppCtx } from './derive';
import { KleinwaldeTimetable } from '../timetable/KleinwaldeTimetable';
import { TrainLog } from '../timetable/TrainLog';

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  if (ctx.state.network.stations?.[0]?.id === 'kw')
    return <KleinwaldeTimetable />;
  return <TrainLog state={ctx.state} command={ctx.command} />;
}
