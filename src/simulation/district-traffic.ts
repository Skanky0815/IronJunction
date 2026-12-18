import { scheduleSpecial } from './district-special';
import { lineTrainOf } from './virtual-line';
import { emit } from './engine-events';
import { serviceLines } from './train-services';
import type { GameState, Consist } from '../shared/types';
import type { DistrictStates, Movement } from '../shared/district';
import type { WesthafenRun } from '../shared/westhafen-run';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';
import { onLine } from './line-arrival';
import { DG_CORE } from './westhafen-goods';
import { assignedBrakemen } from './train-brakemen';

function consist(s: GameState, id: string) {
  return s.consists.find((c) => c.id === id)!;
}

function copyTrain(
  from: GameState,
  source: Consist,
  to: GameState,
  target: Consist,
) {
  const ids = [...source.vehicleIds];
  const placement = offstageAt(
    portalById(to.network, target.offstage!),
    consistLength(from, source),
  );
  for (const id of target.vehicleIds)
    if (!ids.includes(id)) delete to.vehicles[id];
  for (const id of ids) {
    const v = structuredClone(from.vehicles[id]);
    if (to.vehicles[id]?.orderId) v.orderId = to.vehicles[id].orderId;
    else delete v.orderId;
    to.vehicles[id] = v;
  }
  Object.assign(target, placement, { vehicleIds: ids });
}

export function seedGoods({ falkenried: f, westhafen: w }: DistrictStates) {
  const t = f.goods!;
  const c = consist(f, t.consistId);
  const r = w.westhafenRuns!.find((r) => r.service === 'goods')!;
  copyTrain(w, consist(w, r.consistId), f, c);
  t.brakemen = assignedBrakemen(f, c);
}

function release(f: GameState, w: GameState, r: WesthafenRun, west: boolean) {
  const t = r.counter ? f.counterPassenger! : f[r.service]!;
  const a = consist(f, t.consistId),
    b = consist(w, r.consistId);
  if (west) {
    copyTrain(f, a, w, b);
    if (r.service === 'goods')
      r.track = b.vehicleIds.length > DG_CORE ? 'g5' : 'g2';
  } else {
    copyTrain(w, b, f, a);
    t.locomotiveId = a.vehicleIds[0];
    if ('brakemen' in t) t.brakemen = assignedBrakemen(f, a);
  }
  register(f, r, west, a, b);
}

function register(
  f: GameState,
  r: WesthafenRun,
  west: boolean,
  a: Consist,
  b: Consist,
) {
  const number = west
    ? r.number
    : r.number + Number(r.service === 'passenger' && !r.counter);
  const departed = west
    ? f.timetable.entries.findLast(
        (e) => e.service === r.service && e.number === number,
      )?.departure
    : r.actual[r.slot];
  const trip: Movement = {
    sender: west ? a.id : b.id,
    receiver: west ? b.id : a.id,
    service: r.service,
    number,
    from: west ? 'falkenried' : 'westhafen',
    departed: departed ?? f.time,
    released: f.time,
  };
  f.district!.journeys.push(trip);
}

function receive(f: GameState, w: GameState, j: Movement, r: WesthafenRun) {
  if (!j.cleared) mirrorLine(f, w, j);
  const at =
    j.from === 'falkenried'
      ? r.arrivals[r.slot]
      : f.timetable.entries.findLast(
          (e) =>
            e.number === j.number &&
            e.service === r.service &&
            e.arrival !== null &&
            e.arrival >= j.released,
        )?.arrival;
  if (at == null) return;
  j.arrived = at;
  const name = j.from === 'westhafen' ? 'Falkenried' : 'Westhafen';
  emit(
    j.from === 'westhafen' ? w : f,
    'Rückmeldung: ' +
      serviceLines[j.service].category +
      ' ' +
      j.number +
      ' in ' +
      name +
      ' angekommen.',
    'success',
  );
}

function mirrorLine(f: GameState, w: GameState, j: Movement) {
  const [from, to] = j.from === 'falkenried' ? [f, w] : [w, f];
  const out = lineTrainOf(from, j.sender);
  const incoming = lineTrainOf(to, j.receiver);
  if (
    !out ||
    out.direction !== 'outbound' ||
    !consist(to, j.receiver).offstage
  ) {
    j.cleared = true;
    return;
  }
  if (incoming?.direction !== 'inbound') return;
  out.position = Math.max(out.position, incoming.position);
  out.speed = incoming.speed;
}

function exchange(f: GameState, w: GameState, r: WesthafenRun) {
  const t = r.counter ? f.counterPassenger! : f[r.service]!;
  const last = f.district!.journeys.findLast(
    (j) => j.sender === r.consistId || j.receiver === r.consistId,
  );
  if (last && last.arrived === undefined) return receive(f, w, last, r);
  if (t.phase !== 'scheduled' || t.direction !== 'eastbound') return;
  if (r.counter) {
    if (r.phase === 'outbound' && last?.number !== r.number)
      release(f, w, r, false);
    return;
  }
  if (
    r.phase === 'scheduled' &&
    r.entry === 'east-in' &&
    last?.from !== 'falkenried'
  ) {
    release(f, w, r, true);
  } else if (
    r.phase === 'outbound' &&
    r.exit === 'east-out' &&
    last?.from === 'falkenried' &&
    !onLine(f, consist(f, t.consistId))
  ) {
    release(f, w, r, false);
  }
}

export function linkTrains({ falkenried: f, westhafen: w }: DistrictStates) {
  scheduleSpecial(f, w);
  for (const r of w.westhafenRuns!) exchange(f, w, r);
}
