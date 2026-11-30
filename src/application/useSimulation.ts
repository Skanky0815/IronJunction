import { useEffect, useRef, useState } from 'react';
import type {
  Command,
  GameState,
  WorkerRequest,
  WorkerResponse,
} from '../shared/types';
export function useSimulation() {
  const [state, setState] = useState<GameState | null>(null),
    [error, setError] = useState('');
  const worker = useRef<Worker | null>(null);
  useEffect(() => {
    const w = new Worker(
      new URL('../workers/simulation.worker.ts', import.meta.url),
      { type: 'module' },
    );
    worker.current = w;
    w.onmessage = (e: MessageEvent<WorkerResponse>) => {
      if (e.data.type === 'snapshot') setState(e.data.state);
      else setError(e.data.message);
    };
    w.onerror = () =>
      setError(
        'Simulation konnte nicht gestartet werden. Bitte Seite neu laden.',
      );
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
