import type { Consist, GameState } from '../shared/types';
import type { WesthafenRun } from '../shared/westhafen-run';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';
import { specialAnnounceAt } from './special-trains';
import { serviceEntry } from './service-portals';
import { inServiceHours } from './service-day';
import { inboundRun } from './line-run';
import { serviceLines } from './train-services';

function specialConsist(f: GameState, w: GameState) {
  const id = f.special!.consistId;
  const existing = w.consists.find((c) => c.id === id);
  if (existing) return existing;
  const c = structuredClone(f.consists.find((c) => c.id === id)!);
  for (const id of c.vehicleIds)
    w.vehicles[id] = structuredClone(f.vehicles[id]);
  w.consists.push(c);
  return c;
}

function prepare(
  w: GameState,
  c: Consist,
  west: boolean,
  slot: number,
  number: number,
  visit: number,
): WesthafenRun {
  const entry = west ? 'east-in' : 'west-in';
  delete c.train;
  Object.assign(
    c,
    offstageAt(portalById(w.network, entry), consistLength(w, c)),
  );
  const travel = inboundRun(w, c, entry).seconds + 180;
  const arrival = west ? slot + travel : slot - 60;
  return {
    entry,
    exit: west ? 'west-out' : 'east-out',
    track: west ? 'p1' : 'p2',
    service: 'special',
    phase: 'scheduled',
    slot,
    number,
    visit,
    consistId: c.id,
    due: arrival - travel,
    arrival,
    departure: arrival + 60,
    ready: 0,
    waitReason: '',
    arrivals: {},
    actual: {},
    stops: {},
  };
}

function addSpecial(f: GameState, w: GameState, west: boolean) {
  const t = f.special!;
  const c = specialConsist(f, w);
  const number =
    serviceLines.special.numberBase +
    2 +
    f.district!.journeys.filter((j) => j.service === 'special').length;
  const fc = f.consists.find((x) => x.id === t.consistId)!;
  const local =
    t.nextDue +
    inboundRun(
      f,
      fc,
      serviceEntry(f.network, 'special', west ? 'west' : 'east').id,
    ).seconds +
    serviceLines.special.runIn[west ? 'west' : 'east'];
  const r = prepare(w, c, west, west ? local : t.nextDue, number, t.visit + 1);
  w.westhafenRuns!.push(r);
  const plan = f.district!.plan;
  plan.push({
    service: 'special',
    number,
    from: west ? 'Falkenried' : 'Westhafen',
    to: west ? 'Westhafen' : 'Falkenried',
    start: west ? local : r.departure,
    end: west ? r.arrival : local,
  });
  plan.sort((a, b) => (a.start ?? a.end!) - (b.start ?? b.end!));
}

export function scheduleSpecial(f: GameState, w: GameState) {
  const t = f.special!;
  if (
    !t.enabled ||
    t.phase !== 'scheduled' ||
    f.time < specialAnnounceAt(t) ||
    !inServiceHours(t.nextDue)
  )
    return;
  if (w.westhafenRuns!.some((r) => r.service === 'special')) return;
  const prev = f.district!.journeys.findLast((j) => j.service === 'special');
  if (prev && prev.arrived === undefined) return;
  if (t.direction === 'eastbound' && prev?.from !== 'falkenried') return;
  addSpecial(f, w, t.direction === 'westbound');
}
