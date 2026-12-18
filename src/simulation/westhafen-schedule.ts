import { counterDay, resetCounter } from './district-counter';
import type { Consist, GameState } from '../shared/types';
import type { WesthafenRun } from '../shared/westhafen-run';
import { FIXED_TIMETABLE } from './fixed-timetable';
import { lineRun, LINE_LENGTHS, inboundRun } from './line-run';
import { serviceLines, serviceLocomotive } from './train-services';
import { DAY, dayOf, inServiceHours } from './service-day';
import {
  DG_CORE,
  goodsTrain,
  goodsTimes,
  unloadGoods,
} from './westhafen-goods';
import { throughFleet, throughWagonIds } from './through-fleet';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';
import { parked } from './level-kit';

type Service = Exclude<WesthafenRun['service'], 'special'>;

function times(s: GameState, c: Consist, service: Service, slot: number) {
  const line = serviceLines[service],
    plan = FIXED_TIMETABLE[service];
  const index = Math.round(((slot % DAY) - plan.first) / plan.interval);
  if (service === 'goods') return goodsTimes(s, c, slot, index);
  const local = service === 'passenger';
  const dwell = local ? line.dwell : serviceLines.express.dwell;
  const west = local || index % 2 === 0;
  const entry = west ? 'east-in' : 'west-in';
  const transit = lineRun(s, c, LINE_LENGTHS.lindenau, false).seconds;
  const due = west
    ? slot + transit + line.runIn.west + line.dwell
    : slot - inboundRun(s, c, entry).seconds - 180 - line.dwell;
  const arrival = west
    ? due + inboundRun(s, c, entry).seconds + 180
    : slot - line.dwell;
  return {
    entry,
    west,
    local,
    due,
    arrival,
    index,
    departure: local ? slot + plan.interval : arrival + dwell,
  } as const;
}

function stopTrack(service: Service, west: boolean) {
  if (service === 'goods') return west ? 'g5' : 'g2';
  return service === 'passenger' ? 'p3' : west ? 'p1' : 'p2';
}

function schedule(
  s: GameState,
  c: Consist,
  service: Service,
  slot: number,
  visit: number,
): WesthafenRun {
  const timing = times(s, c, service, slot);
  const { entry, west, local, due, arrival, index, departure } = timing;
  return {
    service,
    slot,
    entry,
    exit: west && !local ? 'west-out' : 'east-out',
    track: stopTrack(service, west),
    number: serviceLines[service].numberBase + index + 2,
    phase: 'scheduled',
    consistId: c.id,
    visit,
    due,
    arrival,
    departure,
    arrivals: {},
    stops: {},
    actual: {},
    ready: 0,
    waitReason: '',
  };
}

function prepare(s: GameState, c: Consist, r: WesthafenRun) {
  if (r.service === 'goods' && c.vehicleIds.length === DG_CORE) r.track = 'g2';
  delete c.train;
  Object.assign(
    c,
    offstageAt(portalById(s.network, r.entry), consistLength(s, c)),
  );
  c.movementMode = 'train';
  c.status =
    r.entry === 'east-in' ? 'Unterwegs nach Falkenried' : 'Bereit in Großstadt';
  return r;
}

function through(s: GameState, service: 'express' | 'rapid') {
  const loco = serviceLocomotive(s.vehicles, serviceLines[service]);
  Object.assign(s.vehicles, throughFleet(service), { [loco.id]: loco });
  const c = parked(
    service,
    [loco.id, ...throughWagonIds(service)],
    'p1e',
    0,
    'Bereit',
  );
  s.consists.push(c);
  return prepare(
    s,
    c,
    schedule(
      s,
      c,
      service,
      dayOf(s.time) * DAY + FIXED_TIMETABLE[service].first,
      1,
    ),
  );
}

function firstGoods(s: GameState) {
  const c = goodsTrain(s);
  const slot = dayOf(s.time) * DAY + FIXED_TIMETABLE.goods.first;
  return prepare(s, c, schedule(s, c, 'goods', slot, 1));
}

export function startWesthafenRun(s: GameState, c: Consist) {
  const first = dayOf(s.time) * DAY + FIXED_TIMETABLE.passenger.first;
  s.westhafenRuns = [
    prepare(s, c, schedule(s, c, 'passenger', first, 1)),
    through(s, 'express'),
    through(s, 'rapid'),
    firstGoods(s),
  ];
  s.events[0].message =
    'Westhafen · Personenzüge enden auf P3. Die Hafenlok steht auf dem Ausziehgleis.';
}

function today<T>(s: GameState, values: Record<number, T>) {
  return Object.fromEntries(
    Object.entries(values).filter(
      ([time]) => dayOf(Number(time)) === dayOf(s.time),
    ),
  );
}

export function nextRun(s: GameState, c: Consist, r: WesthafenRun) {
  if (r.service === 'special') {
    s.westhafenRuns = s.westhafenRuns!.filter((x) => x !== r);
    delete c.train;
    return;
  }
  if (r.counter) return resetCounter(c, r, r.slot);
  const plan = FIXED_TIMETABLE[r.service];
  let slot = r.slot + plan.interval * (r.service === 'passenger' ? 2 : 1);
  if (!inServiceHours(slot)) slot = (dayOf(r.slot) + 1) * DAY + plan.first;
  if (r.service === 'goods' && r.exit === 'east-out') unloadGoods(s, c);
  const next = prepare(s, c, schedule(s, c, r.service, slot, r.visit + 1));
  next.actual = today(s, r.actual);
  next.arrivals = today(s, r.arrivals);
  next.stops = today(s, r.stops);
  Object.assign(r, next);
}

export function westhafenDay(s: GameState) {
  const day = dayOf(s.time) * DAY;
  return (s.westhafenRuns ?? [])
    .flatMap((r) => {
      if (r.service === 'special') return [r];
      if (r.counter) return counterDay(s, r);
      const train = s.consists.find((x) => x.id === r.consistId)!;
      const coaches = s.consists.find((x) => x.id === r.coachId);
      const c = coaches
        ? { ...train, vehicleIds: [...train.vehicleIds, ...coaches.vehicleIds] }
        : train;
      const plan = FIXED_TIMETABLE[r.service],
        step = plan.interval * (r.service === 'passenger' ? 2 : 1);
      const rows: WesthafenRun[] = [];
      for (let slot = day + plan.first; inServiceHours(slot); slot += step)
        rows.push(
          slot === r.slot ? r : schedule(s, c, r.service, slot, r.visit),
        );
      return rows;
    })
    .sort((a, b) => a.arrival - b.arrival);
}

export function resetHarbour(s: GameState) {
  for (const line of s.network.lines)
    s.lineBlocks.find((b) => b.id === line.id)!.direction =
      line.running ?? 'neutral';
  s.westhafenRuns = s.westhafenRuns!.filter((r) => r.service !== 'special');
  for (const r of s.westhafenRuns!) {
    if (r.service === 'special') continue;
    const c = s.consists.find((c) => c.id === r.consistId)!;
    if (r.counter) {
      resetCounter(c, r, s.time);
      continue;
    }
    const slot = dayOf(s.time) * DAY + FIXED_TIMETABLE[r.service].first;
    Object.assign(
      r,
      prepare(s, c, schedule(s, c, r.service, slot, r.visit + 1)),
    );
  }
}
