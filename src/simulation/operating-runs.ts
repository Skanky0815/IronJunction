import type {
  GameState,
  PassengerTraffic,
  ThroughTraffic,
  ThroughServiceId,
  FreightTraffic,
} from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { duty, type Guide } from './level-services';
import { REGULAR_SERVICES } from './train-services';
import { guideTimes } from './run-plan';

type SlotRun = {
  kind: 'slot';
  service: ScheduledRun['service'];
  run: ScheduledRun;
};
type DispatchRun =
  | {
      kind: 'dispatch';
      key: 'passenger' | 'counterPassenger';
      service: 'passenger';
      run: PassengerTraffic;
    }
  | {
      kind: 'dispatch';
      key: ThroughServiceId;
      service: ThroughServiceId;
      run: ThroughTraffic;
    };
type ManualRun = {
  kind: 'manual';
  service: 'passenger';
  guide: Guide;
  run: NonNullable<GameState['guideTimes']>;
};
type TransferRun = {
  kind: 'transfer';
  service: 'freight';
  run: FreightTraffic;
};
type Timing = {
  consistId: string;
  visit: number;
  due: number;
  phase:
    | PassengerTraffic['phase']
    | ThroughTraffic['phase']
    | ScheduledRun['phase']
    | FreightTraffic['phase'];
};
export type OperatingRun = Timing &
  (SlotRun | DispatchRun | ManualRun | TransferRun);

function timed<T extends SlotRun | DispatchRun | TransferRun>(
  source: T,
): T & Timing {
  const r = source.run;
  const due = 'due' in r ? r.due : Math.max(r.nextDue, r.availableAt);
  return {
    ...source,
    consistId: r.consistId,
    visit: r.visit,
    due,
    phase: r.phase,
  };
}
export type ManualTrip = Timing & ManualRun;
export function manualService(s: GameState): ManualTrip | undefined {
  const run = s.guideTimes;
  if (!run) return;
  const guide = duty(s, 'manual')?.guide;
  if (!guide) return;
  const c = s.consists.find((c) => c.vehicleIds.includes(guide.engine));
  if (!c) return;
  return {
    kind: 'manual',
    service: 'passenger',
    consistId: c.id,
    visit: 1,
    guide,
    run,
    due: guideTimes(s, guide).plannedArrival,
    phase: c.offstage
      ? 'complete'
      : run.departure !== undefined
        ? 'departing'
        : run.arrival !== undefined
          ? 'boarding'
          : 'arriving',
  };
}
function dispatchRun(
  s: GameState,
  key: (typeof REGULAR_SERVICES)[number],
): OperatingRun | undefined {
  if (key === 'passenger' || key === 'counterPassenger') {
    const run = s[key];
    if (run) return timed({ kind: 'dispatch', service: 'passenger', key, run });
  } else {
    const run = s[key];
    if (run) return timed({ kind: 'dispatch', service: key, key, run });
  }
}
export function runId(trip: OperatingRun) {
  return JSON.stringify([
    trip.service,
    trip.consistId,
    trip.visit,
    trip.kind === 'slot' ? trip.run.slot : null,
  ]);
}
export function operatingRuns(s: GameState): OperatingRun[] {
  const runs: OperatingRun[] = [];
  if (s.freight)
    runs.push(timed({ kind: 'transfer', service: 'freight', run: s.freight }));
  for (const run of slotRuns(s))
    runs.push(timed({ kind: 'slot', service: run.service, run }));
  const manual = manualService(s);
  if (manual) runs.push(manual);
  for (const key of REGULAR_SERVICES) {
    const dispatch = dispatchRun(s, key);
    if (dispatch) runs.push(dispatch);
  }
  for (const run of s.linked?.reliefs ?? [])
    runs.push(
      timed({ kind: 'dispatch', service: 'passenger', key: 'passenger', run }),
    );
  return runs;
}
export function regularRun(s: GameState, consistId: string) {
  const run = s.linked?.reliefs?.find((r) => r.consistId === consistId);
  if (run)
    return timed({
      kind: 'dispatch' as const,
      service: 'passenger' as const,
      key: 'passenger' as const,
      run,
    });
  const slot = slotRuns(s).find((r) => r.consistId === consistId);
  if (slot)
    return timed({ kind: 'slot' as const, service: slot.service, run: slot });
  for (const key of REGULAR_SERVICES) {
    if (s[key]?.consistId !== consistId) continue;
    const r = dispatchRun(s, key);
    if (r?.kind === 'dispatch') return r;
  }
}
export function slotRuns(s: GameState) {
  return s.scheduledRuns ?? [];
}
export function runFeatures(s: GameState) {
  const manual = !!duty(s, 'manual');
  const slots = slotRuns(s).length > 0;
  const stamps = slots || !!duty(s, 'dispatch');
  return {
    manual,
    slots,
    stamps,
    timetable: !!s.region || manual || stamps,
    tracks: slots || manual,
  };
}
