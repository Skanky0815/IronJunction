import { mixedWagon } from './mixed-passenger';
import { shortTrack } from '../shared/level-interlocking';
import type { ScheduledRun } from '../shared/scheduled-run';
import type { Consist, GameState } from '../shared/types';
import { tablePlan } from './level-depot';
import { passengerSiding } from './passenger-storage';
import { assignedPlatform } from './regional-platform';
import { consistLength, locate } from './track';
import { groupBlocked } from './wagon-handover';

export function manualPassenger(s: GameState, id: string) {
  return s.scheduledRuns?.find(
    (r) =>
      (r.consistId === id || r.coachId === id) &&
      (r.phase === 'preparing' ||
        (r.phase === 'scheduled' && r.counter && !!passengerSiding(s, r))),
  );
}

export function takePassenger(s: GameState, c: Consist) {
  const r = manualPassenger(s, c.id);
  if (r && r.phase === 'scheduled') r.phase = 'preparing';
}

function hasCoach(s: GameState, r: ScheduledRun, ids: string[]) {
  return ids.some((id) => id !== r.consistId && !mixedWagon(s, r, id));
}
export function passengerPair(s: GameState, c: Consist, other: Consist) {
  const r = manualPassenger(s, c.id) ?? manualPassenger(s, other.id);
  if (!r) return;
  if (
    c.id === r.consistId &&
    other.vehicleIds.every((id) => mixedWagon(s, r, id))
  )
    return;
  if (c.id !== r.consistId || other.id !== r.coachId)
    throw Error(
      'Die Zuglok und ihre Personenwagen bleiben für den P-Zug reserviert.',
    );
  delete r.coachId;
  r.phase = 'preparing';
}

export function checkPassengerSplit(s: GameState, c: Consist, after: number) {
  const r = manualPassenger(s, c.id);
  if (!r) return;
  if (
    !hasCoach(s, r, c.vehicleIds.slice(0, after)) ||
    !hasCoach(s, r, c.vehicleIds.slice(after))
  )
    return;
  throw Error('Nur die Zuglok abkuppeln. Die Personenwagen bleiben zusammen.');
}

export function parkPassenger(s: GameState, c: Consist, other: Consist) {
  const r = manualPassenger(s, c.id);
  if (!r) return;
  const engine = other.vehicleIds.includes(r.consistId) ? other : c;
  const detached = engine === c ? other : c;
  if (engine === other) [c.id, other.id] = [other.id, c.id];
  if (hasCoach(s, r, detached.vehicleIds)) r.coachId = detached.id;
}

function onTrack(s: GameState, c: Consist, track: string) {
  const front = locate(s.network, c.path, c.head);
  const rear = locate(s.network, c.path, c.head - consistLength(s, c));
  return front.edgeId === track && rear.index === front.index;
}

function storageReason(s: GameState, r: ScheduledRun, c: Consist) {
  const siding = passengerSiding(s, r)!;
  const cars = s.consists.find((x) => x.id === r.coachId);
  if (!cars || groupBlocked(s, cars) || !onTrack(s, cars, siding.edgeId))
    return (
      'Wagen auf ' + siding.edgeId.toUpperCase() + ' abstellen und abkuppeln.'
    );
  const home = siding.locomotive;
  if ('stall' in home) {
    const bay = tablePlan(s.network).bays.find(
      (b) => b.stall === home.stall && !b.outdoor,
    );
    if (!bay || !onTrack(s, c, bay.track))
      return 'Lok in Stand ' + home.stall + ' fahren.';
  } else if (!onTrack(s, c, home.edgeId))
    return 'Lok ins Bw auf ' + home.edgeId.replace(/^bw/, '') + ' fahren.';
  return null;
}

export function passengerReason(s: GameState, r: ScheduledRun, c: Consist) {
  if (
    groupBlocked(s, c) ||
    c.cab ||
    c.service ||
    c.plan ||
    c.reverseGoal ||
    c.signalWait
  )
    return 'Rangierfahrt abschließen und Fahrstraße auflösen.';
  if (c.vehicleIds.some((id) => mixedWagon(s, r, id)))
    return 'Güterwagen abstellen und abkuppeln.';
  if (r.terminates) return storageReason(s, r, c);
  if (r.coachId) {
    const cars = s.consists.find((x) => x.id === r.coachId)!;
    const edge = locate(s.network, cars.path, cars.head).edgeId;
    const track = shortTrack(s.network, edge);
    return `${cars.vehicleIds.length} Wagen auf ${track} ankuppeln.`;
  }
  const front = locate(s.network, c.path, c.head);
  const at = assignedPlatform(s, c, r, front.edgeId);
  if (!at || !onTrack(s, c, front.edgeId))
    return 'Zug vollständig an einem passenden Bahnsteig bereitstellen.';
  const index = front.direction === at.direction ? -1 : 0;
  if (c.vehicleIds.at(index) !== r.consistId)
    return 'Lok ans andere Zugende umsetzen.';
  return null;
}
