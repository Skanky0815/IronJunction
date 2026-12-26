import type { Consist, GameState, Point } from '../../shared/types';
import { platformDoorSide } from '../../rendering/compartment-coach-platform';
import { operatingRuns } from '../../simulation/operating-runs';
import { passengerCall } from '../../simulation/passenger-exchange';
import { vehiclePoses } from '../../simulation/track';

export type Boarded = { time: number; ids: ReadonlySet<string> };

const MAX_STEP_SECONDS = 5;

const leaves = (c: Consist) =>
  c.speed > 0 || (c.target !== null && !c.signalWait);

function departurePhases(state: GameState) {
  const phases = new Map<string, string>();
  for (const trip of operatingRuns(state))
    if (['boarding', 'departing'].includes(trip.phase))
      if (passengerCall(state, trip)) phases.set(trip.consistId, trip.phase);
  return phases;
}

const recent = (prev: Boarded | undefined, state: GameState) =>
  prev && state.time > prev.time && state.time - prev.time <= MAX_STEP_SECONDS
    ? prev.ids
    : new Set<string>();

function guardPlace(state: GameState, consistId: string): Point | null {
  const coaches = vehiclePoses(state).filter(
    (pose) =>
      pose.consistId === consistId &&
      state.vehicles[pose.id].kind === 'coach' &&
      platformDoorSide(state, pose) !== 0,
  );
  return coaches[Math.floor(coaches.length / 2)] ?? null;
}

export function guardCalls(prev: Boarded | undefined, state: GameState) {
  const phases = departurePhases(state);
  const before = recent(prev, state);
  const ids = new Set<string>();
  const calls: Point[] = [];
  for (const c of state.consists) {
    const phase = phases.get(c.id);
    if (!phase || c.offstage || c.movementMode !== 'train') continue;
    const waited = before.has(c.id);
    if (!leaves(c)) {
      if (waited || phase === 'boarding') ids.add(c.id);
    } else if (waited) {
      const place = guardPlace(state, c.id);
      if (place) calls.push(place);
    }
  }
  return { calls, boarded: { time: state.time, ids } };
}
