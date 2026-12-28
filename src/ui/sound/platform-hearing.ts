import {
  platformDoorOpening,
  platformDoorSide,
} from '../../rendering/compartment-coach-platform';
import type { GameState, Point } from '../../shared/types';
import { operatingRuns } from '../../simulation/operating-runs';
import { passengerCall, stopClock } from '../../simulation/passenger-exchange';
import type { vehiclePoses } from '../../simulation/track';
import type { PlatformTake } from './recorded-industry';

type Poses = ReturnType<typeof vehiclePoses>;
export type Cue = { name: PlatformTake; at: Point; cents: number };
type Stop = {
  id: string;
  elapsed: number;
  remaining: number;
  closing: boolean;
};

function stops(state: GameState) {
  const calls: Stop[] = [];
  for (const trip of operatingRuns(state)) {
    if (!['boarding', 'unloading', 'departing'].includes(trip.phase)) continue;
    if (!passengerCall(state, trip)) continue;
    const id = trip.consistId;
    const train = state.consists.find((c) => c.id === id);
    if (
      !train ||
      train.offstage ||
      train.speed ||
      train.movementMode !== 'train'
    )
      continue;
    const closing = train.doorHold !== undefined;
    calls.push({ id, closing, ...stopClock(state, trip) });
  }
  return calls;
}

function positions(state: GameState, poses: Poses, id: string) {
  const points: Point[] = [];
  for (const pose of poses) {
    if (pose.consistId !== id || state.vehicles[pose.id].kind !== 'coach')
      continue;
    const side = platformDoorSide(state, pose);
    if (!side) continue;
    points.push({
      x: pose.x - 1.6 * side * Math.sin(pose.angle),
      y: pose.y + 1.6 * side * Math.cos(pose.angle),
    });
  }
  return points;
}

function doors(points: Point[], before: number, now: number): Cue[] {
  const opening = before < now;
  const cues: Cue[] = [];
  const count = Math.min(points.length, 6);
  for (let i = 0; i < count; i++) {
    const index = Math.floor((i * points.length) / count);
    const threshold = 0.06 + (0.5 * ((i * 5) % 7)) / 7;
    const crossed =
      Math.min(before, now) < threshold && Math.max(before, now) >= threshold;
    if (!crossed) continue;
    const name = opening ? 'coachOpen' : 'coachShut';
    cues.push({ name, at: points[index], cents: ((i * 79) % 180) - 90 });
  }
  return cues;
}

function exchange(points: Point[], from: number, stop: Stop, speed: number) {
  const cues: Cue[] = [];
  const cycle = Math.floor(stop.elapsed / 48);
  for (const round of [cycle - 1, cycle]) {
    if (round < 0) continue;
    const add = (name: PlatformTake, time: number, index: number) => {
      const t = time + round * 48;
      if (from >= t || stop.elapsed < t || stop.remaining < speed * 1.5) return;
      const at = points[(index + round) % points.length];
      cues.push({ name, at, cents: ((round * 83 + index * 43) % 160) - 80 });
    };
    add('steps', 2.6, 1);
    add('case', 11, 0);
    if (!round) add('trolley', 22, 0);
    if (speed <= 4) add('steps', 31, 2);
    if (speed <= 2) add('case', 39, 2);
  }
  return cues;
}

export function platformCues(
  prev: GameState | null,
  state: GameState,
  poses: Poses,
) {
  const dt = prev ? state.time - prev.time : 0;
  if (dt < 0 || dt > 5) return [];
  const cues: Cue[] = [];
  for (const stop of stops(state)) {
    const now = platformDoorOpening(state, stop.id);
    const before = prev
      ? platformDoorOpening(prev, stop.id)
      : stop.elapsed < 1
        ? 0
        : now;
    if (!now && !before) continue;
    const points = positions(state, poses, stop.id);
    if (!points.length) continue;
    cues.push(...doors(points, before, now));
    if (!stop.closing && stop.remaining > 0) {
      cues.push(...exchange(points, stop.elapsed - dt, stop, state.speed));
    }
  }
  return cues;
}
