import {
  checkPassengerSplit,
  parkPassenger,
  passengerPair,
} from './passenger-preparation';
import { preferredCouplingEnd } from './couplers';
import type { Consist, GameState } from '../shared/types';
import { cargoBusy } from './cargo';
import { syncCargoVehicle } from './economy-wagons';
import { automaticConsist } from './freight';
import { COUPLER_GAP, consistLength, locate, pathLength } from './track';
import { emit } from './engine-events';
import { powered, stopped } from './engine-guards';
import { beginUncoupling } from './shunter-uncoupling';
import { joinNow, startCoupling } from './shunter-coupling';
import type { Uncoupling } from '../shared/types';
import type { CommandContext, CommandOf } from './engine-command-types';

type Front = ReturnType<typeof locate>;
function reversePath(s: GameState, c: Consist) {
  c.head = pathLength(s.network, c.path) - c.head + consistLength(s, c);
  c.path = c.path
    .toReversed()
    .map((l) => ({ ...l, direction: l.direction === 1 ? -1 : 1 }));
  c.vehicleIds.reverse();
}
function turnVehicles(s: GameState, ids: string[]) {
  for (const id of ids)
    s.vehicles[id].facing = s.vehicles[id].facing === 1 ? -1 : 1;
}
export function reverseConsist(s: GameState, c: Consist) {
  reversePath(s, c);
  turnVehicles(s, c.vehicleIds);
}
function couplingCandidate(
  s: GameState,
  c: Consist,
  other: Consist,
  automatic: boolean,
) {
  return !(
    other === c ||
    !!other.uncoupling ||
    !!other.cab ||
    (!!c.cab && powered(s, other)) ||
    !!other.service ||
    !!other.quarry ||
    (!automatic && automaticConsist(s, other)) ||
    other.speed !== 0 ||
    other.target !== null ||
    s.reservations.some((r) => r.consistId === other.id)
  );
}
function couplingGap(s: GameState, copy: Consist, front: Front) {
  const tail = locate(s.network, copy.path, copy.head - consistLength(s, copy));
  if (tail.edgeId !== front.edgeId || tail.direction !== front.direction)
    return null;
  const gap = (tail.distance - front.distance) * front.direction;
  if (gap < COUPLER_GAP - 0.2 || gap > COUPLER_GAP + 0.3) return null;
  return { gap, tail };
}
function joinConsists(
  s: GameState,
  c: Consist,
  other: Consist,
  copy: Consist,
  match: { gap: number; tail: Front },
) {
  const ownLeg = locate(s.network, c.path, c.head);
  c.path = [
    ...c.path.slice(0, ownLeg.index + 1),
    ...copy.path.slice(match.tail.index + 1),
  ];
  c.head += match.gap + consistLength(s, copy);
  c.vehicleIds = [...copy.vehicleIds, ...c.vehicleIds];
  s.consists = s.consists.filter((x) => x !== other);
  c.status = 'Gekuppelt';
  emit(
    s,
    `${copy.vehicleIds.length} Fahrzeug(e) angekuppelt. Fahrzeugidentitäten bleiben erhalten.`,
    'success',
  );
}
function tryCouple(s: GameState, c: Consist, other: Consist, front: Front) {
  for (const flip of [false, true]) {
    const copy: Consist = structuredClone(other);
    if (flip) reversePath(s, copy);
    const match = couplingGap(s, copy, front);
    if (!match) continue;
    passengerPair(s, c, other);
    if (flip) turnVehicles(s, other.vehicleIds);
    joinConsists(s, c, other, copy, match);
    return true;
  }
  return false;
}
function interruptLoading(s: GameState, c: Consist) {
  for (const o of s.orders)
    if (c.vehicleIds.includes(o.vehicleId)) delete o.parkedAt;
  const working = s.orders.filter(
    (o) => o.phase === 'working' && c.vehicleIds.includes(o.vehicleId),
  );
  for (const o of working) {
    o.phase = 'pending';
    syncCargoVehicle(s.vehicles[o.vehicleId], o, s);
  }
  if (!working.length) return;
  c.status = 'Ladearbeiten unterbrochen';
  emit(
    s,
    `Ladearbeiten an ${working.length} Wagen unterbrochen. Umgeschlagene Mengen bleiben, der Rest bleibt offen.`,
  );
}
function couple(s: GameState, c: Consist, automatic: boolean) {
  stopped(s, c, true);
  if (c.quarry) throw Error('Ladearbeiten zuerst abschließen.');
  if (!powered(s, c)) throw Error('Zum Kuppeln eine Lokomotive auswählen.');
  const front = locate(s.network, c.path, c.head);
  for (const other of s.consists) {
    if (!couplingCandidate(s, c, other, automatic)) continue;
    if (tryCouple(s, c, other, front)) return interruptLoading(s, c);
  }
  throw Error(
    'Kein kuppelbarer Verband vor der Verbandsspitze. Bis an die Wagen heranfahren (Puffer an Puffer).',
  );
}
export function coupleConsist(
  s: GameState,
  c: Consist,
  command: CommandOf<'couple'>,
  { automatic }: CommandContext,
) {
  const at = command.at ?? preferredCouplingEnd(s, c);
  const end = at === 'rear' ? 'rear' : 'front';
  const previous = c.uncoupling;
  if (!automatic && startCoupling(s, c, end, coupleNow))
    return reportWalk(s, previous, 'Kuppelstelle');
  coupleNow(s, c, end, automatic);
}

function reportWalk(
  s: GameState,
  previous: Uncoupling | undefined,
  place: string,
) {
  if (!previous) return emit(s, `Rangierer steigt ab und geht zur ${place}.`);
  if (!previous.split) return;
  const cancelled = previous.nextGoal ? ' Vorgemerktes Fahrziel gelöscht.' : '';
  emit(s, `Fritz geht direkt zur ${place}.${cancelled}`);
}
export function coupleNow(
  s: GameState,
  c: Consist,
  at: 'front' | 'rear',
  automatic = false,
) {
  delete c.signalWait;
  delete c.plan;
  const rear = at === 'rear';
  if (rear) reverseConsist(s, c);
  try {
    couple(s, c, automatic);
  } finally {
    if (rear) reverseConsist(s, c);
  }
  delete c.journey;
}
function checkSplitPoint(c: Consist, after: number) {
  if (!Number.isInteger(after) || after < 1 || after >= c.vehicleIds.length)
    throw Error('Trennstelle muss zwischen zwei Fahrzeugen liegen.');
}
export function splitConsist(
  s: GameState,
  c: Consist,
  command: CommandOf<'split'>,
  context: CommandContext,
) {
  stopped(s, c, !c.quarry);
  delete c.signalWait;
  delete c.plan;
  checkSplitPoint(c, command.after);
  checkPassengerSplit(s, c, command.after);
  delete c.journey;
  const previous = c.uncoupling;
  if (!context.automatic && beginUncoupling(s, c, command.after))
    return reportWalk(s, previous, 'Trennstelle');
  splitNow(s, c, command.after);
}
export function splitNow(s: GameState, c: Consist, after: number) {
  const leading = c.vehicleIds.slice(0, after),
    trailing = c.vehicleIds.slice(after);
  parkTrailing(s, c, leading, trailing);
  c.vehicleIds = leading;
  if (c.cab && trailing.includes(c.cab.locomotiveId)) {
    s.consists.at(-1)!.cab = c.cab;
    delete c.cab;
  }
  parkPassenger(s, c, s.consists.at(-1)!);
  c.status = 'Geteilt';
  for (const part of [c, s.consists.at(-1)!])
    if (cargoBusy(s, part)) part.status = 'Ladearbeiten';
  emit(
    s,
    `${trailing.length} Fahrzeug(e) abgekuppelt und abgestellt.`,
    'success',
  );
}
function parkTrailing(
  s: GameState,
  c: Consist,
  leading: string[],
  trailing: string[],
) {
  const offset = leading.reduce(
    (n, id) => n + s.vehicles[id].length + COUPLER_GAP,
    0,
  );
  s.consists.push({
    movementMode: c.movementMode,
    id: `c${s.nextId++}`,
    vehicleIds: trailing,
    path: structuredClone(c.path),
    head: c.head - offset,
    target: null,
    speed: 0,
    status: 'Abgestellt',
    acceleration: 0,
    stopReason: 'destination',
  });
}

export const joinShunted = (s: GameState, c: Consist, u: Uncoupling) =>
  joinNow(s, c, u, coupleNow);
