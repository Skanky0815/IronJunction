import type { GameState, WorkerRequest, WorkerResponse } from '../shared/types';

let nextRequestId = 0;

function requestSnapshot(worker: Worker | null, state?: GameState) {
  if (!worker) return Promise.reject(Error('Simulation ist nicht bereit.'));
  const requestId = state ? ++nextRequestId : -++nextRequestId;
  return new Promise<GameState>((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', message);
      worker.removeEventListener('error', error);
    };
    const message = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.type === 'update' || event.data.type === 'linked') return;
      if (event.data.requestId !== requestId) return;
      cleanup();
      if (event.data.type === 'snapshot') resolve(event.data.state);
      else reject(Error(event.data.message));
    };
    const error = () => {
      cleanup();
      reject(Error('Simulation konnte den Spielstand nicht laden.'));
    };
    worker.addEventListener('message', message);
    worker.addEventListener('error', error);
    const request: WorkerRequest = state
      ? { type: 'load', state, requestId }
      : { type: 'checkpoint', requestId };
    worker.postMessage(request);
  });
}

export async function restoreWorker(worker: Worker | null, state: GameState) {
  await requestSnapshot(worker, state);
}
export function checkpoint(worker: Worker | null) {
  return requestSnapshot(worker);
}
