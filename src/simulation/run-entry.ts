import type {
  Consist,
  GameState,
  ServiceId,
  PassengerTraffic,
  FreightTraffic,
  ThroughTraffic,
} from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { lineTrainOf } from './virtual-line';
import { withinDispatchWindow } from './dispatch-due';
import { lineArrival, lineWait } from './line-arrival';
import { entryPrecedence } from './dispatcher';
import { admitted } from './dispatching';
import {
  enterTraffic,
  entryWaitReason,
  launchArrival,
  trafficWait,
} from './traffic';
import { warnOnEntry } from './route-advice';

type Regular = PassengerTraffic | ThroughTraffic;
export function dispatchDue(s: GameState, t: Regular, announce?: () => void) {
  const train = lineTrainOf(s, t.consistId);
  if (train) return train.direction === 'inbound';
  if (!t.enabled || !withinDispatchWindow(s, t)) return false;
  announce?.();
  return s.time >= Math.max(t.nextDue, t.availableAt);
}
type Entry = {
  service: ServiceId;
  portal: string;
  label: string;
  prepare?: () => void;
  begin: () => void;
};
export function admitRun(
  s: GameState,
  c: Consist,
  t: Regular | ScheduledRun | FreightTraffic,
  entry: Entry,
) {
  const { service, portal, label } = entry;
  const slot = 'due' in t;
  const due = slot
    ? t.due
    : t.phase === 'collecting'
      ? t.availableAt
      : Math.max(t.nextDue, t.availableAt);
  const arrival = lineArrival(s, c, portal, due, !slot || !!s.region);
  if (!arrival.arrived) {
    if (slot && arrival.reason) throw Error(arrival.reason);
    return lineWait(s, t, label, arrival);
  }
  entry.prepare?.();
  const reason = entryPrecedence(s, service, portal, c.id);
  if (reason || !enterTraffic(s, c, portal)) {
    const hold = reason ?? entryWaitReason(s, portal, c);
    if (slot) throw Error(hold);
    return trafficWait(s, t, label, hold);
  }
  admitted(s, c.id);
  entry.begin();
  warnOnEntry(s, c);
  launchArrival(s, c, portal, arrival);
}
