import type { StationKey } from '../shared/district';
import { useEffect, useRef, useState } from 'react';
import { checkpoint, restoreWorker } from './worker-restore';
import { requestedTestLevel, tutorialActive } from '../test-levels/requested';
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
    if (e.data.type !== 'snapshot') return onError(e.data.message);
    if ((e.data.requestId ?? 0) < 0) return;
    const key = e.data.state.district?.station;
    if (key && (requestedTestLevel() ?? 'falkenried') !== key) stationUrl(key);
    onState(e.data.state);
    w.postMessage({ type: 'ack' } satisfies WorkerRequest);
  };
  w.onerror = () =>
    onError('Simulation konnte nicht gestartet werden. Bitte Seite neu laden.');
  return w;
}
function stationUrl(key: StationKey) {
  const url = new URL(location.href);
  url.searchParams.delete('menue');
  if (key === 'falkenried') {
    url.searchParams.delete('station');
    url.searchParams.set('menue', 'netz');
  } else url.searchParams.set('station', key);
  history.replaceState(null, '', url);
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
    const level = requestedTestLevel() ?? undefined;
    w.postMessage({
      type: 'start',
      fixedTimetable,
      level,
      tutorial: tutorialActive(),
    } satisfies WorkerRequest);
    if (!level) loadPreview(w, () => worker.current === w, setError);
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
    checkpoint: () => checkpoint(worker.current),
    restore: (state: GameState) => restoreWorker(worker.current, state),
  };
}

const PASSENGER_PREVIEWS = [
  'fahrgaeste',
  'cc-bahnsteig',
  'abteilwagen',
  'abteilwagen-kurve',
  'pw3',
  'pw3-kurve',
];
function loadPreview(
  w: Worker,
  active: () => boolean,
  onError: (message: string) => void,
) {
  if (!import.meta.env.DEV && !import.meta.env.VITE_ASSET_REVIEW) return;
  const setup = new URLSearchParams(location.search).get('aufstellung');
  const preview =
    setup === 'zugkreuzung'
      ? import('../review/passenger-crossing-game-setup').then((m) =>
          m.passengerCrossingGameSetup(),
        )
      : gamePreview(setup);
  if (preview)
    void preview
      .then((state) => {
        if (active())
          w.postMessage({ type: 'load', state } satisfies WorkerRequest);
      })
      .catch((error: unknown) => onError(String(error)));
}

function gamePreview(setup: string | null) {
  const corridor = dgPreview(setup) ?? corridorPreview(setup);
  if (corridor) return corridor;
  if (['cc', 'cc-kurve'].includes(setup ?? '')) return ccPreview(setup);
  const locomotive = locomotivePreview(setup);
  if (locomotive) return locomotive;
  return ['omk', 'omk-kurve'].includes(setup ?? '')
    ? import('../review/omk-game-setup').then((m) =>
        m.omkGameSetup(setup === 'omk-kurve'),
      )
    : PASSENGER_PREVIEWS.includes(setup ?? '')
      ? import('../review/compartment-coach-game-setup').then((m) =>
          setup === 'fahrgaeste'
            ? m.passengerPeopleGameSetup()
            : m.compartmentCoachGameSetup(setup?.endsWith('-kurve')),
        )
      : ['t3', 't3-vergleich'].includes(setup ?? '')
        ? import('../review/t3-game-setup').then((m) =>
            m.t3GameSetup(setup === 't3-vergleich'),
          )
        : setup === 'g10'
          ? import('../review/g10-game-setup').then((m) => m.g10GameSetup())
          : setup === 'schotter'
            ? import('../review/quarry-game-setup').then((m) =>
                m.quarryGameSetup(),
              )
            : null;
}

function locomotivePreview(setup: string | null) {
  const people = personnelPreview(setup);
  if (people) return people;
  if (setup === 'loks-bahnhof')
    return import('../review/locomotive-comparison-game-setup').then((m) =>
      m.locomotiveComparisonGameSetup(),
    );
  if (['p8', 'p8-kurve'].includes(setup ?? ''))
    return import('../review/p8-game-setup').then((m) =>
      m.p8GameSetup(setup === 'p8-kurve'),
    );
  if (['g81', 'g81-kurve'].includes(setup ?? ''))
    return import('../review/g81-game-setup').then((m) =>
      m.g81GameSetup(setup === 'g81-kurve'),
    );
  if (setup === 'pwpost-spiel')
    return import('../review/pwpost-game-setup').then((m) =>
      m.pwPostGameSetup(),
    );
  if (setup === 'sml')
    return import('../review/sml-game-setup').then((m) => m.smlGameSetup());
  if (['t11', 't11-kurve'].includes(setup ?? ''))
    return import('../review/t11-game-setup').then((m) =>
      m.t11GameSetup(setup === 't11-kurve'),
    );
  return null;
}

function corridorPreview(setup: string | null) {
  return setup?.startsWith('express-spiel')
    ? import('../review/express-game-setup').then((m) =>
        m.expressGameSetup(setup.endsWith('kurve')),
      )
    : null;
}

function ccPreview(setup: string | null) {
  return import('../review/cc-game-setup').then((m) =>
    m.ccGameSetup(setup === 'cc-kurve'),
  );
}

function dgPreview(setup: string | null) {
  return ['dg', 'dg-gegenrichtung'].includes(setup ?? '')
    ? import('../review/dg-game-setup').then((m) =>
        m.dgGameSetup(setup === 'dg-gegenrichtung'),
      )
    : null;
}

function personnelPreview(setup: string | null) {
  if (['personal', 'personal-kurve'].includes(setup ?? ''))
    return import('../review/personnel-game-setup').then((m) =>
      m.personnelGameSetup(
        setup === 'personal-kurve',
        new URLSearchParams(location.search).get('personal-wagen') ?? 'g10',
        new URLSearchParams(location.search).get('personal-fahrt') ??
          'geschoben',
      ),
    );
  return null;
}
