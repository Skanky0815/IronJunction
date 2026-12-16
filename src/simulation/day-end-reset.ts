import type { Consist, GameState } from '../shared/types';
import { stopShuntingCargo } from './station-loading';
import { stopQuarryLoading } from './quarry-loading';
import { cancelTransfer } from './transfer-depart';
import { REGULAR_SERVICES } from './day-end-services';

const NIGHT_STATUS = 'Abgestellt · Dienstende';

function parkConsist(s: GameState, c: Consist) {
  stopShuntingCargo(s, c);
  stopQuarryLoading(s, c);
  const moving = c.target !== null || c.speed !== 0;
  delete c.journey;
  delete c.plan;
  delete c.reverseGoal;
  delete c.signalWait;
  delete c.pullOut;
  delete c.doorHold;
  c.target = null;
  c.speed = 0;
  c.acceleration = 0;
  if (!moving) return;
  c.stopReason = 'manual';
  c.status = NIGHT_STATUS;
}

function cancelShuntingOrders(s: GameState) {
  for (const o of s.shunting)
    if (o.status !== 'done' && o.status !== 'cancelled') {
      o.status = 'cancelled';
      o.started = false;
      o.reason = 'Dienstende.';
    }
}

function cancelOrderedTransfers(s: GameState) {
  for (const trip of s.transfers.trips.filter((t) => t.phase === 'ordered'))
    cancelTransfer(s, trip.locomotiveId);
}

function idleConsistIds(s: GameState) {
  const ids = REGULAR_SERVICES.map((k) => s[k])
    .filter((t) => t?.phase === 'scheduled')
    .map((t) => t!.consistId);
  if (s.freight?.phase === 'scheduled') ids.push(s.freight.consistId);
  return ids;
}

function dropAnnouncements(s: GameState) {
  const idle = idleConsistIds(s);
  for (const c of s.consists) if (idle.includes(c.id)) delete c.train;
  const running = s.consists.flatMap((c) => (c.train ? [c.train] : []));
  s.timetable.entries = s.timetable.entries.filter(
    (e) =>
      e.arrival !== null ||
      e.departure !== null ||
      e.stamped !== null ||
      running.some((t) => t.number === e.number && t.category === e.category),
  );
  s.timetable.precedence = null;
}

function parkPendingReturns(s: GameState) {
  for (const trip of s.transfers.trips) {
    if (!trip.draft || trip.phase !== 'returning' || trip.returnDeparted)
      continue;
    trip.phase = 'arrived';
    trip.returnAt = null;
    trip.waitReason = 'Abgestellt · Dienstende';
    trip.formation.settled = true;
    const c = s.consists.find((other) => other.id === trip.consistId);
    if (c) delete c.train;
  }
}

function clearLineBlocks(s: GameState) {
  s.lineBlocks = s.lineBlocks.map((b) => ({
    id: b.id,
    direction: 'inbound',
    trains: [],
    offers: [],
    requests: [],
    accepted: [],
    arrivals: [],
  }));
}

export function clearNight(s: GameState) {
  cancelOrderedTransfers(s);
  parkPendingReturns(s);
  s.transfers.drafts = [];
  for (const c of s.consists) if (!c.offstage) parkConsist(s, c);
  cancelShuntingOrders(s);
  s.reservations = [];
  s.preparedRoutes = [];
  s.shuntPermits = [];
  clearLineBlocks(s);
  dropAnnouncements(s);
  for (const t of REGULAR_SERVICES.map((k) => s[k])) if (t) t.waitReason = '';
  if (s.freight) s.freight.waitReason = '';
}
