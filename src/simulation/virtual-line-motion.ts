import type { GameState, LineBlockState, LineTrain } from '../shared/types';
import { brakingDistance, accelerationLimit, integrateMotion } from './motion';
import { rollingPassage } from './linked-schedule';
import { LINE_VMAX, runLimit } from './line-run';
import {
  consistOfTrain,
  headSection,
  sectionCount,
  sectionLength,
  sectionOccupants,
  trainLength,
  virtualLength,
} from './virtual-line';

const OPEN_END = 5000;

export type EntryOpen = (s: GameState, lineId: string, t: LineTrain) => boolean;

const SAFETY_GAP = 10;

function leaderTail(s: GameState, line: LineBlockState, t: LineTrain) {
  const tails = line.trains
    .filter(
      (o) => o !== t && o.direction === t.direction && o.position > t.position,
    )
    .map((o) => o.position - trainLength(s, o.consistId) - SAFETY_GAP);
  return tails.length ? Math.max(t.position, Math.min(...tails)) : null;
}

function sectionAuthority(s: GameState, line: LineBlockState, t: LineTrain) {
  const size = sectionLength(s, line.id),
    count = sectionCount(s, line.id);
  for (let k = headSection(s, line.id, t) + 1; k < count; k++)
    if (sectionOccupants(s, line, t.direction, k, t.consistId).length)
      return k * size;
  return null;
}

function authorityOf(
  s: GameState,
  line: LineBlockState,
  t: LineTrain,
  open: boolean,
) {
  const block = sectionAuthority(s, line, t) ?? endAuthority(s, line, t, open);
  return Math.min(block, leaderTail(s, line, t) ?? Infinity);
}

function endAuthority(
  s: GameState,
  line: LineBlockState,
  t: LineTrain,
  open: boolean,
) {
  const length = virtualLength(s, line.id);
  if (t.direction === 'outbound') {
    const end = length + trainLength(s, t.consistId);
    if (end - t.position > brakingDistance(LINE_VMAX) + 10) return end;
    const c = s.linked && consistOfTrain(s, t);
    return c && rollingPassage(s, c, line.id) ? end + OPEN_END : end;
  }
  return open ? length + OPEN_END : length;
}

function waitingAtPortal(s: GameState, line: LineBlockState, t: LineTrain) {
  return (
    s.linked?.plans?.[t.consistId] &&
    t.direction === 'inbound' &&
    t.position >= virtualLength(s, line.id) &&
    !t.speed
  );
}

function stepTrain(
  s: GameState,
  line: LineBlockState,
  t: LineTrain,
  open: boolean,
  dt: number,
) {
  const c = consistOfTrain(s, t);
  if (!c) return;
  if (waitingAtPortal(s, line, t)) return;
  const authority = authorityOf(s, line, t, open);
  const train = { ...c, movementMode: 'train' as const, speed: t.speed };
  const motion = integrateMotion(
    t.speed,
    Math.max(0, authority - t.position),
    runLimit(s, c),
    accelerationLimit(s, train),
    dt,
  );
  t.position += motion.distance;
  t.speed = motion.speed;
  const length = virtualLength(s, line.id);
  if (t.direction === 'inbound' && t.position >= length) {
    t.position = length;
    if (!open) t.speed = 0;
  }
}

export function arrivedOutbound(s: GameState, line: LineBlockState) {
  const length = virtualLength(s, line.id);
  return line.trains.filter(
    (t) =>
      t.direction === 'outbound' &&
      t.position - trainLength(s, t.consistId) >= length - 1e-6,
  );
}

export function moveLineTrains(
  s: GameState,
  line: LineBlockState,
  entryOpen: EntryOpen,
  dt: number,
) {
  const order = [...line.trains].sort((a, b) => b.position - a.position);
  for (const t of order)
    stepTrain(
      s,
      line,
      t,
      t.direction === 'inbound' && entryOpen(s, line.id, t),
      dt,
    );
}
