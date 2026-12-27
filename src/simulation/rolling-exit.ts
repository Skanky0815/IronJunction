import type { Consist, GameState, Portal } from '../shared/types';
import { rollingPassage } from './linked-schedule';
import { regularRun } from './operating-runs';
import { runEnds } from './run-intent';
import { exitGoal, withinZone } from './portals';
import { consistLength, locate } from './track';
import { lineTrainOf, sectionLength } from './virtual-line';
import { virtualConflict } from './virtual-line-dispatch';
import { runLimit } from './line-run';
import { brakingDistance } from './motion';

export function rollingRoom(s: GameState, c: Consist) {
  if (
    !s.linked?.plans?.[c.id] ||
    c.cab ||
    c.stopReason !== 'destination' ||
    c.target === null ||
    c.movementMode !== 'train'
  )
    return 0;
  if (c.target - c.head > brakingDistance(c.speed) + 10) return 0;
  const trip = regularRun(s, c.id);
  if (!trip || !['passing', 'departing', 'leaving'].includes(trip.phase))
    return 0;
  const portal = runEnds(s, trip).exit;
  if (!fitsExit(s, c, portal)) return 0;
  const line = s.lineBlocks.find((l) => l.id === portal.lineId);
  if (
    !line ||
    virtualConflict(s, line, 'outbound', c.id) ||
    !rollingPassage(s, c, line.id)
  )
    return 0;
  return Math.max(0, sectionLength(s, line.id) - consistLength(s, c) - 10);
}

export function continueExit(s: GameState, c: Consist, speed: number) {
  const trip = regularRun(s, c.id);
  if (trip?.kind === 'dispatch') trip.run.cooldown = 0;
  return () => {
    const t = lineTrainOf(s, c.id);
    if (t?.direction === 'outbound') t.speed = Math.min(speed, runLimit(s, c));
  };
}

function fitsExit(s: GameState, c: Consist, portal: Portal) {
  const goal = exitGoal(s.network, portal);
  const end = locate(s.network, c.path, c.target!);
  if (
    end.edgeId !== goal.edgeId ||
    end.direction !== portal.position.direction ||
    Math.abs(end.distance - goal.distance) > 1e-6
  )
    return false;
  const tail = end.distance - end.direction * consistLength(s, c);
  return withinZone(portal, {
    edgeId: end.edgeId,
    low: Math.min(tail, end.distance),
    high: Math.max(tail, end.distance),
  });
}
