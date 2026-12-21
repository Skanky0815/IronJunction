import type { GameState } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { duty } from './level-services';
import { serviceEntry } from './service-portals';
import { slotRuns } from './operating-runs';

export function exchangeAction(s: GameState, r: ScheduledRun) {
  const job = duty(s, 'exchange', r.service, r.consistId);
  if (!job) return;
  const portal = serviceEntry(s.network, r.service, job.yard.dropDirection);
  return r.entry === portal.id ? 'drop' : 'collect';
}
export function exchangeRun(s: GameState) {
  const job = duty(s, 'exchange');
  return (
    job &&
    slotRuns(s).find((r) => duty(s, 'exchange', r.service, r.consistId) === job)
  );
}
