import { selectPair } from '../levels/network/linked-pair';
import type { LineRequest } from '../shared/linked-types';
import type {
  ClockAction,
  ClockWish,
  LinkedClock,
} from '../shared/linked-protocol';
import { handleRequest, lineOffice, type LineOffice } from './line-office';

type Seat = { token: string | null; tick: number; wish: ClockWish };

export type Match = {
  code: string;
  version: string;
  paused: boolean;
  speed: number;
  office: LineOffice;
  seats: Record<string, Seat>;
};

const SPEEDS = [1, 2, 4, 8];
const MAX_LAG = 400;

const noWish = (): ClockWish => ({ resume: false, speed: null });
const seat = (): Seat => ({ token: null, tick: 0, wish: noWish() });

export function createMatch(
  code: string,
  version: string,
  station?: string | null,
  partner?: string | null,
): Match {
  return {
    code,
    version,
    paused: false,
    speed: 1,
    office: lineOffice(),
    seats: Object.fromEntries(
      selectPair(station, partner).map(({ id }) => [id, seat()]),
    ),
  };
}

export function partnerOf(match: Match, station: string) {
  return Object.keys(match.seats).find((id) => id !== station)!;
}

export function takeSeat(
  match: Match,
  token: string,
  wanted: string | null,
): string {
  const seats = Object.entries(match.seats);
  const own = seats.find(
    ([id, s]) => s.token === token && (!wanted || id === wanted),
  );
  if (own) return own[0];
  const free = seats.find(([id, s]) => !s.token && (!wanted || id === wanted));
  if (!free) throw Error('In dieser Partie ist kein Bahnhof mehr frei.');
  free[1].token = token;
  return free[0];
}

function clearWishes(match: Match) {
  for (const s of Object.values(match.seats)) s.wish = noWish();
}

function changeSpeed(match: Match, station: string, speed: number) {
  if (!SPEEDS.includes(speed)) throw Error('Unbekanntes Tempo.');
  const seats = Object.values(match.seats);
  match.seats[station].wish.speed = speed;
  if (speed > match.speed && seats.some((s) => s.wish.speed !== speed)) return;
  match.speed = speed;
  for (const s of seats) s.wish.speed = null;
}

export function changeClock(
  match: Match,
  station: string,
  action: ClockAction,
) {
  if (action.kind === 'speed') return changeSpeed(match, station, action.speed);
  if (action.kind === 'pause') {
    match.paused = true;
    return clearWishes(match);
  }
  match.seats[station].wish.resume = true;
  if (Object.values(match.seats).some((s) => !s.wish.resume)) return;
  match.paused = false;
  for (const s of Object.values(match.seats)) s.wish.resume = false;
}

export function reportProgress(match: Match, station: string, tick: number) {
  if (Number.isInteger(tick) && tick >= 0) match.seats[station].tick = tick;
}

export function matchRunning(match: Match, online: string[]) {
  return (
    !match.paused && Object.keys(match.seats).every((id) => online.includes(id))
  );
}

export function advanceMatch(match: Match, online: string[], steps: number) {
  if (!matchRunning(match, online)) return;
  const slowest = Math.min(...Object.values(match.seats).map((s) => s.tick));
  const limit = slowest + MAX_LAG * match.speed;
  const target = match.office.tick + steps * match.speed;
  match.office.tick = Math.max(match.office.tick, Math.min(target, limit));
}

export function matchRequest(
  match: Match,
  station: string,
  request: LineRequest,
) {
  if (request.station !== station) throw Error('Falscher Bahnhof.');
  if (
    (request.type === 'offer' || request.type === 'passage') &&
    request.to !== partnerOf(match, station)
  )
    throw Error('Unbekanntes Ziel.');
  return handleRequest(match.office, request);
}

export function clockFor(
  match: Match,
  station: string,
  online: string[],
): LinkedClock {
  const partner = partnerOf(match, station);
  return {
    tick: match.office.tick,
    running: matchRunning(match, online),
    paused: match.paused,
    speed: match.speed,
    partnerJoined: !!match.seats[partner].token,
    partnerOnline: online.includes(partner),
    own: match.seats[station].wish,
    partner: match.seats[partner].wish,
  };
}
