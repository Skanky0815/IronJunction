import type { AppCtx } from './derive';
import { TrainLog } from '../timetable/TrainLog';

export function TrafficPanel({ ctx }: { ctx: AppCtx }) {
  return <TrainLog state={ctx.state} command={ctx.command} />;
}
