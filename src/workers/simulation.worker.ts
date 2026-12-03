import type { WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT, tick } from '../simulation/engine';
import { createGame } from '../simulation/fixed-timetable';
import { createWorld } from '../simulation/world';
import { validateSave } from '../persistence/save';
let state = createWorld();
const publish = () =>
  self.postMessage({ type: 'snapshot', state } satisfies WorkerResponse);
self.onmessage = (event: MessageEvent<WorkerRequest>) => {
  try {
    const request = event.data;
    if (request.type === 'command') applyCommand(state, request.command);
    if (request.type === 'load') state = validateSave(request.state);
    if (request.type === 'start')
      state = request.fixedTimetable ? createGame() : createWorld();
    publish();
  } catch (e) {
    self.postMessage({
      type: 'error',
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
