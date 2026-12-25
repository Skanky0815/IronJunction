import { snapshotReader } from './snapshot-reader';
import { useEffect, useRef, useState } from 'react';
import type { LinkedAnswer, LinkedInfo } from '../shared/linked-protocol';
import { rememberLink, requestedLink } from './linked-request';
import { checkpoint, restoreWorker } from './worker-restore';
import {
  fixedTimetableRequested,
  requestedLevel,
  stationUrl,
  requestedStation,
  developmentLevel,
  tutorialActive,
} from '../test-levels/requested';
import type {
  Command,
  GameState,
  WorkerRequest,
  WorkerResponse,
} from '../shared/types';
function startWorker(
  onState: (state: GameState) => void,
  onError: (message: string) => void,
  onLinked: (info: LinkedInfo) => void,
) {
  const w = new Worker(
    new URL('../workers/simulation.worker.ts', import.meta.url),
    { type: 'module' },
  );
  const read = snapshotReader();
  w.onmessage = (e: MessageEvent<WorkerResponse>) => {
    if (e.data.type === 'error') return onError(e.data.message);
    if (e.data.type === 'linked') {
      rememberLink(e.data.info);
      return onLinked(e.data.info);
    }
    const requestId = e.data.type === 'snapshot' ? e.data.requestId : undefined;
    if ((requestId ?? 0) < 0) return;
    const state = read(e.data);
    if (requestId) showStation(state.levelId);
    onState(state);
    w.postMessage({ type: 'ack' } satisfies WorkerRequest);
  };
  w.onerror = () =>
    onError('Simulation konnte nicht gestartet werden. Bitte Seite neu laden.');
  return w;
}
function showStation(key: GameState['levelId']) {
  if (
    key &&
    (requestedLevel() !== key || tutorialActive() || developmentLevel())
  )
    history.replaceState(null, '', stationUrl(key, 'netz'));
}
function firstRequest(): WorkerRequest {
  const start = requestedLink();
  if (start) return { type: 'joinLinked', start };
  return {
    type: 'start',
    fixedTimetable: fixedTimetableRequested(),
    level: requestedLevel(),
    tutorial: tutorialActive(),
  };
}
export function useSimulation() {
  const [linked, setLinked] = useState<LinkedInfo | null>(null);
  const [state, setState] = useState<GameState | null>(null),
    [error, setError] = useState('');
  const worker = useRef<Worker | null>(null);
  useEffect(() => {
    const w = startWorker(setState, setError, setLinked);
    worker.current = w;
    const first = firstRequest();
    w.postMessage(first);
    if (first.type === 'start' && !requestedStation() && !developmentLevel())
      loadPreview(w, () => worker.current === w, setError);
    return () => {
      w.terminate();
      worker.current = null;
    };
  }, []);
  const send = (request: WorkerRequest) => worker.current?.postMessage(request);
  return {
    state,
    error,
    linked,
    answerLinked: (answer: LinkedAnswer) =>
      send({ type: 'answerLinked', answer }),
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
