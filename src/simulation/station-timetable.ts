import { regionalStop } from './regional-platform';
import { shortTrack } from '../shared/level-interlocking';
import { passengerSiding } from './passenger-storage';
import {
  manualService as terminalService,
  scheduledPlatforms,
} from '../levels/regions/operation';
import { manualExitPortal } from './service-portals';
import { departureNumber } from './linked-plan';
import { dayOf } from './service-day';
import { manualService, runFeatures, slotRuns } from './operating-runs';
import { exchangeAction, exchangeRun } from './exchange-plan';
import { duty, pickupLabel, yard } from './level-services';
import type { GameState, TimetableEntry, TrainCategory } from '../shared/types';
import type { ScheduledRun } from '../shared/scheduled-run';
import { dayTrains } from './timetable-preview';
import { waitingTrains, type WaitingTrain } from './dispatching';
import { trainLabel } from './train-numbers';
import { lineFor } from './train-services';
import { terminalPairs } from './passenger-plan';
import { guideTimes } from './run-plan';
import { scheduledDay } from './scheduled-plan';
import { neighbourAtPortal } from './neighbours';
import { pendingPurchases } from './procurement';

export type ScheduledStop = {
  number: string | number;
  category: TrainCategory | null;
  plannedArrival: number | null;
  plannedDeparture: number | null;
  arrival?: number;
  departure?: number;
  route: string;
  track?: string;
  status?: string;
  entry?: TimetableEntry;
};

type Item = { at: number; key: string } & (
  | {
      kind: 'entry';
      entry: TimetableEntry;
      waiting?: WaitingTrain;
      canPrecede: boolean;
    }
  | { kind: 'waiting'; waiting: WaitingTrain; canPrecede: boolean }
  | { kind: 'planned'; train: ScheduledStop }
);

function scheduled(key: string, train: ScheduledStop): Item {
  return {
    kind: 'planned',
    key,
    at: train.plannedArrival ?? train.plannedDeparture ?? 0,
    train,
  };
}

function loggedEntry(
  s: GameState,
  entry: TimetableEntry,
  queue: WaitingTrain[],
): Item | null {
  const time =
    entry.plannedArrival ??
    entry.plannedDeparture ??
    entry.departure ??
    entry.arrival;
  if (time !== null && dayOf(time) !== dayOf(s.time)) return null;
  const at = time ?? s.time;
  const i = queue.findIndex(
    (w) =>
      w.service === entry.service &&
      entry.arrival === null &&
      w.label === trainLabel(entry),
  );
  return {
    kind: 'entry',
    key: `e-${entry.service}-${entry.number}-${at}`,
    at,
    entry,
    waiting: queue[i],
    canPrecede: s.interlockingMode === 'manual' && i > 0,
  };
}

function logItems(s: GameState): Item[] {
  const queue = waitingTrains(s);
  const manual = s.interlockingMode === 'manual';
  const entries = s.timetable.entries;
  const rows: Item[] = [];
  for (const entry of entries) {
    const row = loggedEntry(s, entry, queue);
    if (row) rows.push(row);
  }
  queue.forEach((waiting, index) => {
    if (
      (!manual || index === 0) &&
      slotRuns(s).some((r) => r.consistId === waiting.consistId)
    )
      return;
    if (
      entries.some((e) => e.arrival === null && trainLabel(e) === waiting.label)
    )
      return;
    rows.push({
      kind: 'waiting',
      key: `w-${waiting.service}-${waiting.consistId}`,
      at: waiting.planned,
      waiting,
      canPrecede: manual && index > 0,
    });
  });
  return rows;
}

function guideItems(s: GameState, tutorial: boolean) {
  const trip = manualService(s);
  if (!trip) return [];
  const { guide, run } = trip;
  const plan = guideTimes(s, guide);
  const local = s.network.stations![0].name;
  const from = neighbourAtPortal(s.network, guide.portal).name;
  const exit = manualExitPortal(s.network, guide);
  const to = neighbourAtPortal(s.network, exit.id).name;
  const base = { track: guide.track, category: null, status: 'Richtzeit' };
  return [
    scheduled('in', {
      ...base,
      arrival: run.arrival,
      number: guide.inbound,
      route: from + ' → ' + local,
      plannedArrival: plan.plannedArrival,
      plannedDeparture: null,
    }),
    scheduled('out', {
      ...base,
      departure: run.departure,
      number: tutorial ? guide.tutorial : guide.outbound,
      route: local + ' → ' + to,
      plannedArrival: null,
      plannedDeparture: plan.plannedDeparture,
    }),
  ];
}

function status(s: GameState, r: ScheduledRun, active: ScheduledRun) {
  if (r.slot < active.slot || r.phase === 'outbound') return 'Abgefahren';
  if (r.slot > active.slot) return;
  if (r.phase === 'scheduled') {
    const siding = r.counter && passengerSiding(s, r);
    if (siding)
      return (
        r.waitReason || 'Lok im Bw · Wagen auf ' + siding.edgeId.toUpperCase()
      );
    return;
  }
  const c = s.consists.find((x) => x.id === r.consistId)!;
  if (r.waitReason || c.status.startsWith('Wartet'))
    return r.waitReason || c.status;
  return activeStatus(s, r, c.status);
}
function activeStatus(s: GameState, r: ScheduledRun, current: string) {
  if (r.phase === 'preparing')
    return r.terminates
      ? 'Wagen abstellen · Lok ins Bw'
      : 'Am Bahnsteig bereitstellen';
  if (r.phase === 'inbound' || r.phase === 'arriving') return 'Zulauf';
  if (['head', 'loop', 'neck', 'returning'].includes(r.phase)) {
    const loop = s.region
      ? scheduledPlatforms(s).loops?.[r.track]
      : duty(s, 'turn', r.service, r.consistId)?.loop;
    return 'Lokumlauf über ' + (loop?.via ?? 'g0').toUpperCase();
  }
  return current;
}

function departureEntry(s: GameState, r: ScheduledRun, active: ScheduledRun) {
  const at = active.actual[r.slot];
  if (at === undefined) return;
  return s.timetable.entries.findLast(
    (e) =>
      e.service === r.service &&
      e.number === departureNumber(s, r) &&
      e.departure === at &&
      e.plannedDeparture === r.departure,
  );
}

function runNumber(s: GameState, r: ScheduledRun) {
  const number = departureNumber(s, r);
  return number === r.number ? number : `${r.number} → ${number}`;
}
function plannedTrack(s: GameState, r: ScheduledRun) {
  if (!s.region) return r.track.toUpperCase();
  if (!regionalStop(r)) return 'Durchfahrt';
  if (s.interlockingMode === 'manual') {
    if (['scheduled', 'inbound', 'preparing'].includes(r.phase))
      return 'Bahnsteig';
    if (
      r.phase === 'arriving' &&
      s.consists.find((c) => c.id === r.consistId)?.signalWait
    )
      return 'Bahnsteig';
  }
  return shortTrack(s.network, r.track);
}
function runStop(s: GameState, r: ScheduledRun, delivery?: ScheduledRun) {
  const active = slotRuns(s).find((x) => x.consistId === r.consistId)!;
  const line = lineFor(s, r.service);
  const from = neighbourAtPortal(s.network, r.entry).name;
  const to = neighbourAtPortal(s.network, r.exit).name;
  const collect = exchangeAction(s, r) === 'collect';
  const plan = collect ? pickupLabel(s) : plannedTrack(s, r);
  return scheduled(r.consistId + '-' + r.slot, {
    number: runNumber(s, r),
    entry: departureEntry(s, r, active),
    category: line.category,
    route:
      (r.counter ? '' : from + ' → ') +
      s.network.stations![0].name +
      (r.terminates ? '' : ' → ' + to),
    plannedArrival: r.counter ? null : r.arrival,
    plannedDeparture: r.terminates ? null : r.departure,
    arrival: active.arrivals[r.slot],
    departure: active.actual[r.slot],
    track:
      active.stops[r.slot] ??
      (delivery === r ? yard(s).drop.toUpperCase() : plan),
    status: delivery === r ? 'Fahrzeuglieferung' : status(s, r, active),
  });
}

function runningItems(s: GameState) {
  const runs = scheduledDay(s);
  const active = exchangeRun(s);
  const delivery =
    active && pendingPurchases(s).length
      ? runs.find(
          (r) =>
            exchangeAction(s, r) === 'drop' &&
            r.phase === 'scheduled' &&
            r.slot >= active.slot,
        )
      : undefined;
  return runs.map((r) => runStop(s, r, delivery));
}

function regularItems(s: GameState) {
  const planned = dayTrains(s).map((t) =>
    scheduled(`p-${t.service}-${t.number}-${t.due}`, {
      ...t,
      route: 'nach ' + t.to,
    }),
  );
  return [...logItems(s), ...planned];
}

export function stationTimetable(s: GameState, tutorial = false) {
  const runs = runningItems(s);
  const logged = new Set(
    runs.flatMap((r) =>
      r.kind === 'planned' && r.train.entry ? [r.train.entry] : [],
    ),
  );
  const rows = [
    ...regularItems(s).filter(
      (r) => r.kind !== 'entry' || !logged.has(r.entry),
    ),
    ...runs,
    ...guideItems(s, tutorial),
    ...otherForestCalls(s),
  ];
  return {
    rows: rows.sort((a, b) => a.at - b.at),
    stamps: runFeatures(s).stamps,
    guide: duty(s, 'manual')?.guide,
  };
}

function otherForestCalls(s: GameState) {
  if (!terminalService(s)) return [];
  return terminalPairs(s).flatMap(({ inbound, outbound }, i) => {
    if (i === s.region!.forestIndex) return [];
    const shared = {
      category: 'P' as const,
      track: duty(s, 'manual')!.guide.track,
      status: 'Richtzeit',
    };
    return [
      scheduled('in-' + i, {
        ...shared,
        number: inbound.number,
        route: inbound.route,
        plannedArrival: inbound.calls.at(-1)!.arrival,
        plannedDeparture: null,
      }),
      scheduled('out-' + i, {
        ...shared,
        number: outbound.number,
        route: outbound.route,
        plannedArrival: null,
        plannedDeparture: outbound.slot,
      }),
    ];
  });
}
