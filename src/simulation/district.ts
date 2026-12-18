import { startCounter } from './district-counter';
import { districtPlan } from './district-plan';
import type { GameState, Command } from '../shared/types';
import {
  stations,
  type DistrictStates,
  type StationKey,
  type Movement,
} from '../shared/district';
import { createGame } from './fixed-timetable';
import { westhafen } from './westhafen';
import { kleinwalde } from './kleinwalde';
import { tickKleinwaldeTutorial } from './kleinwalde-tutorial';
import { applyCommand, tick, emit } from './engine';
import { linkTrains, seedGoods } from './district-traffic';
import { stampTrain, stampable } from './timetable';
import { changeServiceDay, dayEndReason } from './day-end';
import { resetHarbour } from './westhafen-schedule';
import { locate } from './track';

export function createDistrict(active: StationKey) {
  const states = {
    falkenried: createGame(),
    westhafen: westhafen(),
    kleinwalde: kleinwalde(),
  };
  const journeys: Movement[] = [];
  const branch = {};
  for (const [station] of stations) {
    states[station].district = { station, journeys, branch, plan: [] };
    states[station].paused = station === active;
  }
  if (active !== 'falkenried') states.falkenried.interlockingMode = 'automatic';
  startCounter(states);
  seedGoods(states);
  updatePlan(states);
  return states;
}

function updatePlan(states: DistrictStates) {
  const plan = districtPlan(states);
  for (const s of Object.values(states)) s.district!.plan = plan;
}

function branchTrain(s: GameState) {
  const trip = s.district!.branch;
  if (trip.departure !== undefined) return;
  const c = s.consists.find((c) => c.vehicleIds.includes('t11-01'));
  if (!c || c.offstage) return;
  const p = locate(s.network, c.path, c.head);
  if (p.edgeId !== 'platform') return;
  if (!c.speed && p.direction === 1) trip.arrival ??= s.time;
  if (c.speed && p.direction === -1 && c.movementMode === 'train')
    trip.departure = s.time;
}

function backgroundLog(s: GameState) {
  for (const e of s.timetable.entries)
    if (
      stampable(s, e) &&
      s.timetable.entries.findLast(
        (x) => x.service === e.service && x.number === e.number,
      ) === e
    )
      stampTrain(s, e.service, e.number);
}

export function tickDistrict(states: DistrictStates, active: GameState) {
  if (active.paused) return;
  const { falkenried: f, westhafen: w, kleinwalde: k } = states;
  tick(f);
  tick(w);
  tickKleinwaldeTutorial(k);
  branchTrain(k);
  linkTrains(states);
  if (active !== f) backgroundLog(f);
  if (f.paused || w.paused || k.paused) {
    for (const s of [f, w, k]) s.paused = s === active;
  }
}

export function districtCommand(
  states: DistrictStates,
  active: GameState,
  cmd: Command,
) {
  if (cmd.type !== 'endDay') return applyCommand(active, cmd);
  const table = states.westhafen.turntable!;
  if (table.angle !== table.target)
    return emit(active, 'Drehscheibe noch in Bewegung.', 'warning');
  const block = Object.values(states).map(dayEndReason).find(Boolean);
  if (block) return emit(active, block, 'warning');
  const harbour = states.westhafen;
  if (
    harbour.westhafenRuns!.some((r) => r.phase !== 'scheduled') ||
    active.district!.journeys.some((j) => j.arrived === undefined)
  )
    return emit(active, 'Noch ein Zug im Netz unterwegs.', 'warning');
  for (const s of Object.values(states)) changeServiceDay(s);
  active.district!.journeys.length = 0;
  const branch = {};
  for (const s of Object.values(states)) s.district!.branch = branch;
  resetHarbour(harbour);
  seedGoods(states);
  updatePlan(states);
}
