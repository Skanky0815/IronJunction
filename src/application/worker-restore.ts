import type { GameState, WorkerRequest, WorkerResponse } from '../shared/types';

let nextRequestId = 0;

export function restoreWorker(worker: Worker | null, state: GameState) {
  if (!worker) return Promise.reject(Error('Simulation ist nicht bereit.'));
  const requestId = ++nextRequestId;
  return new Promise<void>((resolve, reject) => {
    const cleanup = () => {
      worker.removeEventListener('message', message);
      worker.removeEventListener('error', error);
    };
    const message = (event: MessageEvent<WorkerResponse>) => {
      if (event.data.requestId !== requestId) return;
      cleanup();
      if (event.data.type === 'snapshot') resolve();
      else reject(Error(event.data.message));
    };
    const error = () => {
      cleanup();
      reject(Error('Simulation konnte den Spielstand nicht laden.'));
    };
    worker.addEventListener('message', message);
    worker.addEventListener('error', error);
    worker.postMessage({
      type: 'load',
      state,
      requestId,
    } satisfies WorkerRequest);
  });
}
