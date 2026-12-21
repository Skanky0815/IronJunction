export { variableSlot } from './special-trains';
export { specialRun } from './scheduled-plan';
import type { GameState } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { announcementDue } from './special-trains';

export function announcedSpecial(s: GameState, r: ScheduledRun) {
  return announcementDue(s, r.service, r.due);
}
