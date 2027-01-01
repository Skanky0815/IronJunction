import { manualService } from '../levels/regions/operation';
import { advanceForest } from './forest-service';
import { moveRun } from './run-cycle';
import { freightReady, freightMovement } from './freight';
import { tickNeighbourStock } from './neighbour-wagon-requests';
import { operatingRuns, type OperatingRun } from './operating-runs';
import type { GameState } from '../shared/types';
import { duties, firstSlot, type LineId } from './level-services';
import { routeFor } from './district-plan';
import { configurePassenger, passengerMovement } from './passenger';
import { configureThrough, throughMovement } from './through';
import { announceExpressGoods } from './express-goods';
import { registerRun } from './scheduled-plan';
import { scheduledMovement } from './scheduled-movement';
import { manualMovement, startManual } from './manual-run';

function startDispatch(s: GameState, service: LineId) {
  const { interval, variable } = routeFor(s, service);
  if (service === 'passenger') configurePassenger(s, true, interval);
  else configureThrough(s, service, true, interval);
  if (!variable) s[service]!.nextDue = firstSlot(s, service);
}
export function startTimetable(s: GameState) {
  for (const job of duties(s))
    if (job.kind === 'dispatch') startDispatch(s, job.service);
}
export function startProgram(s: GameState, fixed: boolean) {
  for (const job of duties(s)) {
    if (job.kind === 'manual') startManual(s, job.guide);
    else if (!fixed) continue;
    else if (job.kind === 'dispatch') startDispatch(s, job.service);
    else registerRun(s, job);
  }
  if (fixed) announceExpressGoods(s);
}
function advanceRun(s: GameState, trip: OperatingRun, dt: number) {
  if (trip.kind === 'transfer' && !freightReady(trip.run)) return;
  const state = trip.kind === 'manual' ? trip : trip.run;
  moveRun(s, state, dt, (c) => {
    if (trip.kind === 'transfer') return freightMovement(s, trip.run, c);
    if (trip.kind === 'manual') return manualMovement(s, trip, c);
    if (trip.kind === 'slot') return scheduledMovement(s, trip.run, c);
    if (trip.service === 'passenger') return passengerMovement(s, trip.run, c);
    return throughMovement({ s, service: trip.service, t: trip.run }, c);
  });
}
export function tickProgram(s: GameState, dt: number) {
  if (manualService(s)) advanceForest(s);
  tickNeighbourStock(s, dt);
  for (const trip of operatingRuns(s)) advanceRun(s, trip, dt);
}
