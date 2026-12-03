import { useEffect, useRef, useState } from 'react';
import type {
  Command,
  GameState,
  WorkerRequest,
  WorkerResponse,
} from '../shared/types';
function startWorker(
  onState: (state: GameState) => void,
  onError: (message: string) => void,
) {
  const w = new Worker(
    new URL('../workers/simulation.worker.ts', import.meta.url),
    { type: 'module' },
  );
  w.onmessage = (e: MessageEvent<WorkerResponse>) => {
    if (e.data.type === 'snapshot') onState(e.data.state);
    else onError(e.data.message);
  };
  w.onerror = () =>
    onError('Simulation konnte nicht gestartet werden. Bitte Seite neu laden.');
  return w;
}
export function useSimulation() {
  const [state, setState] = useState<GameState | null>(null),
    [error, setError] = useState('');
  const worker = useRef<Worker | null>(null);
  useEffect(() => {
    const w = startWorker(setState, setError);
    worker.current = w;
    const fixedTimetable =
      new URLSearchParams(window.location.search).get('fahrplan') !== 'aus';
    w.postMessage({ type: 'start', fixedTimetable } satisfies WorkerRequest);
    return () => {
      w.terminate();
      worker.current = null;
    };
  }, []);
  const send = (request: WorkerRequest) => worker.current?.postMessage(request);
  return {
    state,
    error,
    command: (command: Command) => send({ type: 'command', command }),
    restore: (state: GameState) => send({ type: 'load', state }),
  };
}
