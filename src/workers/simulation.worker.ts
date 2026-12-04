import type { WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT, tick } from '../simulation/engine';
import { createGame } from '../simulation/fixed-timetable';
import { createWorld } from '../simulation/world';
import { validateSave } from '../persistence/save';
let state = createWorld();
const publish = (requestId?: number) =>
  self.postMessage({
    type: 'snapshot',
    state,
    requestId,
  } satisfies WorkerResponse);
self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  const request = event.data;
  const requestId = request.type === 'load' ? request.requestId : undefined;
  try {
    if (request.type === 'command') applyCommand(state, request.command);
    if (request.type === 'load') state = validateSave(request.state);
    if (request.type === 'start')
      state = request.fixedTimetable ? createGame() : createWorld();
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
  for (let i = 0; i < state.speed; i++) tick(state, FIXED_DT);
  publish();
}, FIXED_DT * 1000);
publish();
