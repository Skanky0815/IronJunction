import type { GameState, TimetableEntry, TrainCategory } from '../shared/types';
import type { WesthafenRun } from '../shared/westhafen-run';
import { dayTrains } from './timetable-preview';
import { waitingTrains, type WaitingTrain } from './dispatching';
import { trainLabel } from './train-numbers';
import { serviceLines } from './train-services';
import { DAY, dayOf } from './service-day';
import { westhafenDay } from './westhafen-schedule';
import { neighbourOf } from './neighbours';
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
  const guide = s.network.stations?.[0]?.navigation?.guide;
  if (!guide) return [];
  const day = dayOf(s.time) * DAY;
  const base = { track: guide.track, category: null, status: 'Richtzeit' };
  return [
    scheduled('in', {
      ...base,
      arrival: s.district?.branch.arrival,
      number: guide.inbound,
      route: guide.from + ' → ' + s.network.stations![0].name,
      plannedArrival: day + guide.arrival,
      plannedDeparture: null,
    }),
    scheduled('out', {
      ...base,
      departure: s.district?.branch.departure,
      number: tutorial ? guide.tutorial : guide.outbound,
      route: s.network.stations![0].name + ' → ' + guide.from,
      plannedArrival: null,
      plannedDeparture: day + guide.departure,
    }),
  ];
}

function status(s: GameState, r: WesthafenRun, active: WesthafenRun) {
  if (r.slot < active.slot || r.phase === 'outbound') return 'Abgefahren';
  if (r.slot > active.slot || r.phase === 'scheduled') return;
  const c = s.consists.find((x) => x.id === r.consistId)!;
  if (r.waitReason || c.status.startsWith('Wartet'))
    return r.waitReason || c.status;
  if (r.phase === 'inbound' || r.phase === 'arriving') return 'Zulauf';
  if (['head', 'loop', 'neck', 'returning'].includes(r.phase))
    return 'Lokumlauf über U1';
  return c.status;
}

function runStop(s: GameState, r: WesthafenRun, delivery?: WesthafenRun) {
  const active = s.westhafenRuns!.find((x) => x.consistId === r.consistId)!;
  const line = serviceLines[r.service];
  const from = neighbourOf(s.network, r.entry).name;
  const to = neighbourOf(s.network, r.exit).name;
  const collect = r.service === 'goods' && r.exit === 'east-out';
  const plan = collect ? 'G2 → G6' : r.track.toUpperCase();
  const number =
    r.service === 'passenger' && !r.counter
      ? `${r.number} → ${r.number + 1}`
      : r.number;
  return scheduled(r.consistId + '-' + r.slot, {
    number,
    category: line.category,
    route:
      (r.counter ? '' : from + ' → ') +
      s.network.stations![0].name +
      ' → ' +
      to,
    plannedArrival: r.counter ? null : r.arrival,
    plannedDeparture: r.departure,
    arrival: active.arrivals[r.slot],
    departure: active.actual[r.slot],
    track: active.stops[r.slot] ?? (delivery === r ? 'G5' : plan),
    status: delivery === r ? 'Fahrzeuglieferung' : status(s, r, active),
  });
}

function runningItems(s: GameState) {
  const runs = westhafenDay(s);
  const active = s.westhafenRuns?.find((r) => r.service === 'goods');
  const delivery =
    active && pendingPurchases(s).length
      ? runs.find(
          (r) =>
            r.service === 'goods' &&
            r.entry === 'east-in' &&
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
  const config = s.network.stations?.[0]?.navigation;
  const source = config?.timetable ?? 'log';
  const rows =
    source === 'guide'
      ? guideItems(s, tutorial)
      : source === 'runs'
        ? runningItems(s)
        : regularItems(s);
  return {
    rows: rows.sort((a, b) => a.at - b.at),
    stamps: source === 'log',
    guide: config?.guide,
  };
}
