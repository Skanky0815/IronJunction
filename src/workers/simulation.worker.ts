import type { DistrictStates, StationKey } from '../shared/district';
import {
  createDistrict,
  districtCommand,
  tickDistrict,
} from '../simulation/district';
import { unpackDistrict, districtSnapshot } from '../simulation/district-save';
import type { WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT, tick } from '../simulation/engine';
import { createGame } from '../simulation/fixed-timetable';
import { createWorld } from '../simulation/world';
import { validateSave } from '../persistence/save';
import { snapshotGate } from './snapshot-gate';
import { tickKleinwaldeTutorial } from '../simulation/kleinwalde-tutorial';
import { westhafen } from '../simulation/westhafen';
import { kleinwalde } from '../simulation/kleinwalde';
import { buildTestLevel } from '../test-levels/levels';
function newGame(fixedTimetable: boolean) {
  const game = fixedTimetable ? createGame() : createWorld();
  game.paused = true;
  return game;
}
let state = newGame(false);
let advance = tick;
let district: DistrictStates | undefined;
function startDistrict(key: StationKey) {
  district = createDistrict(key);
  return district[key];
}
function restore(value: unknown) {
  const loaded = validateSave(value);
  district = loaded.district ? unpackDistrict(loaded) : undefined;
  return loaded;
}
function start(request: Extract<WorkerRequest, { type: 'start' }>) {
  district = undefined;
  const level = request.level;
  if (
    request.fixedTimetable &&
    !request.tutorial &&
    (!level || level === 'westhafen' || level === 'kleinwalde')
  )
    return startDistrict(level || 'falkenried');
  return startState(request);
}
function command(request: WorkerRequest) {
  if (request.type !== 'command') return;
  if (district) districtCommand(district, state, request.command);
  else applyCommand(state, request.command);
}
const gate = snapshotGate((requestId) =>
  self.postMessage({
    type: 'snapshot',
    state,
    requestId,
  } satisfies WorkerResponse),
);
const publish = (requestId?: number) => gate.publish(requestId);
function startState(request: Extract<WorkerRequest, { type: 'start' }>) {
  if (request.level === 'westhafen') return westhafen(request.fixedTimetable);
  if (request.level === 'kleinwalde') return kleinwalde();
  if (__TEST_LEVELS__ && request.level) return buildTestLevel(request.level);
  return newGame(request.fixedTimetable);
}
self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  if (request.type === 'ack') return gate.acknowledge();
  const requestId =
    request.type === 'load' || request.type === 'checkpoint'
      ? request.requestId
      : undefined;
  try {
    if (request.type === 'checkpoint') {
      self.postMessage({
        type: 'snapshot',
        state: district ? districtSnapshot(district, state) : state,
        requestId,
      } satisfies WorkerResponse);
      return;
    }
    command(request);
    if (request.type === 'load') {
      state = restore(request.state);
      advance = tick;
    }
    if (request.type === 'start') {
      state = start(request);
      advance =
        request.level === 'kleinwalde' && request.tutorial
          ? tickKleinwaldeTutorial
          : tick;
    }
    publish(requestId);
  } catch (e) {
    self.postMessage({
      type: 'error',
      requestId,
      message: e instanceof Error ? e.message : 'Worker-Fehler',
    } satisfies WorkerResponse);
  }
};
setInterval(() => {
  if (state.paused) return;
  for (let i = 0; i < state.speed; i++) {
    if (district) tickDistrict(district, state);
    else advance(state, FIXED_DT);
  }
  publish();
}, FIXED_DT * 1000);
