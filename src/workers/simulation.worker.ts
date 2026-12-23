import { snapshotWriter } from './snapshot-writer';
import { defaultStation, isStationKey } from '../shared/district';
import { startStation } from '../simulation/district';
import type { GameState, WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT } from '../simulation/engine';
import { validateSave } from '../persistence/save';
import { snapshotGate } from './snapshot-gate';
import { advanceStation } from '../simulation/district-traffic';
import { buildTestLevel } from '../test-levels/levels';
let state: GameState;
function start(request: Extract<WorkerRequest, { type: 'start' }>) {
  const id = request.level ?? defaultStation;
  if (isStationKey(id)) return startStation(id, request.fixedTimetable);
  if (__TEST_LEVELS__) return buildTestLevel(id);
  throw Error('Unbekannter Bahnhof.');
}
function handle(request: WorkerRequest) {
  if (request.type === 'start') state = start(request);
  if (request.type === 'load') state = validateSave(request.state);
  if (request.type === 'command') applyCommand(state, request.command);
}
const encode = snapshotWriter();
const gate = snapshotGate((requestId) =>
  self.postMessage(encode(state, requestId)),
);
const publish = (requestId?: number) => gate.publish(requestId);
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
        state,
        requestId,
      } satisfies WorkerResponse);
      return;
    }
    handle(request);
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
  if (!state || state.paused) return;

  for (let i = 0; i < state.speed; i++) {
    advanceStation(state, FIXED_DT);
  }
  publish();
}, FIXED_DT * 1000);
