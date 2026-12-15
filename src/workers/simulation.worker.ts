import type { WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT, tick } from '../simulation/engine';
import { createGame } from '../simulation/fixed-timetable';
import { createWorld } from '../simulation/world';
import { validateSave } from '../persistence/save';
import { snapshotGate } from './snapshot-gate';
import { tickKleinwaldeTutorial } from '../simulation/kleinwalde-tutorial';
import { kleinwalde } from '../simulation/kleinwalde';
import { buildTestLevel } from '../test-levels/levels';
function newGame(fixedTimetable: boolean) {
  const game = fixedTimetable ? createGame() : createWorld();
  game.paused = true;
  return game;
}
let state = newGame(false);
let advance = tick;
const gate = snapshotGate((requestId) =>
  self.postMessage({
    type: 'snapshot',
    state,
    requestId,
  } satisfies WorkerResponse),
);
const publish = (requestId?: number) => gate.publish(requestId);
function startState(request: Extract<WorkerRequest, { type: 'start' }>) {
  if (request.level === 'kleinwalde') return kleinwalde();
  if (__TEST_LEVELS__ && request.level) return buildTestLevel(request.level);
  return newGame(request.fixedTimetable);
}
self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  if (request.type === 'ack') return gate.acknowledge();
  const requestId = request.type === 'load' ? request.requestId : undefined;
  try {
    if (request.type === 'command') applyCommand(state, request.command);
    if (request.type === 'load') {
      state = validateSave(request.state);
      advance = tick;
    }
    if (request.type === 'start') {
      state = startState(request);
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
  for (let i = 0; i < state.speed; i++) advance(state, FIXED_DT);
  publish();
}, FIXED_DT * 1000);
