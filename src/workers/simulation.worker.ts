import type { WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT, tick } from '../simulation/engine';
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
    publish();
  } catch (e) {
    self.postMessage({
      type: 'error',
      message: e instanceof Error ? e.message : 'Worker-Fehler',
    } satisfies WorkerResponse);
  }
};
// Integer ticks are independent of requestAnimationFrame. Background tabs slow wall time;
// there is deliberately no unbounded offline catch-up.
setInterval(() => {
  for (let i = 0; i < state.speed; i++) tick(state, FIXED_DT);
  publish();
}, FIXED_DT * 1000);
publish();
