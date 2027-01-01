import { regionalSnapshot } from './regional-reports';
import {
  freightPreview,
  districtPreview,
} from '../test-levels/regional-freight';
import { forestPreview } from '../test-levels/forest-connection';
import {
  advanceForestRegion,
  type ForestRegion,
} from '../simulation/regional-forest';
import {
  advanceFreightRegion,
  type FreightRegion,
} from '../simulation/regional-freight';
import {
  advanceExpressRegion,
  type ExpressRegion,
} from '../simulation/regional-express';
import { regionalPreview } from '../test-levels/regional-express';
import { snapshotWriter } from './snapshot-writer';
import { defaultStation, isStationKey } from '../shared/district';
import { startStation } from '../simulation/district';
import { startRegion } from '../simulation/region-start';
import type { GameState, WorkerRequest, WorkerResponse } from '../shared/types';
import { applyCommand, FIXED_DT } from '../simulation/engine';
import { validateSave } from '../persistence/save';
import type { LinkedStart } from '../shared/linked-protocol';
import { snapshotGate } from './snapshot-gate';
import { advanceStation } from '../simulation/district-traffic';
import { LinkedGame } from './linked-game';
import { buildTestLevel } from '../test-levels/levels';
let freight: FreightRegion | undefined;
let forest: ForestRegion | undefined;
let region: ExpressRegion | undefined;
let state: GameState;
let linked: LinkedGame | null = null;
const post = (message: WorkerResponse) => self.postMessage(message);
function start(request: Extract<WorkerRequest, { type: 'start' }>) {
  const id = request.level ?? defaultStation;
  forest = __TEST_LEVELS__ ? forestPreview(id) : undefined;
  region = __TEST_LEVELS__ ? regionalPreview(id) : undefined;
  freight =
    __TEST_LEVELS__ && id === 'region-holz' ? freightPreview() : undefined;
  if (__TEST_LEVELS__ && (id === 'region-dg' || id === 'region-dg-kohle'))
    freight = districtPreview(id === 'region-dg-kohle');
  if (freight) return freight.home.state;
  if (forest) return forest.view;
  if (region) return region.source.state;
  if (isStationKey(id))
    return (request.tutorial ? startStation : startRegion)(
      id,
      request.fixedTimetable,
    );
  if (__TEST_LEVELS__) return buildTestLevel(id);
  throw Error('Unbekannter Bahnhof.');
}
function join(start: LinkedStart) {
  forest = undefined;
  region = undefined;
  freight = undefined;
  linked = new LinkedGame(start, {
    state(next) {
      state = next;
      publish();
    },
    info: (info) => post({ type: 'linked', info }),
    error: (message) => post({ type: 'error', message }),
  });
  linked
    .open()
    .catch((e) => post({ type: 'error', message: String(e.message) }));
}
function handle(request: WorkerRequest) {
  if (request.type === 'joinLinked') return join(request.start);
  if (request.type === 'answerLinked') return linked?.answer(request.answer);
  if (linked && request.type === 'command')
    return linked.command(request.command);
  if (request.type === 'start') state = start(request);
  if (request.type === 'load') {
    forest = undefined;
    state = validateSave(request.state);
    region = undefined;
    freight = undefined;
  }
  if (request.type === 'command') {
    if (
      region?.train.calls.at(-1)?.arrived !== undefined ||
      (freight?.run.phase === 'home' && !freight.run.district) ||
      forest?.done
    )
      return;
    applyCommand(state, request.command);
  }
}
const encode = snapshotWriter();
const gate = snapshotGate((requestId) =>
  self.postMessage(
    encode(regionalSnapshot(state, freight, forest, region), requestId),
  ),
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
      if (region || freight || forest)
        throw Error('Regionale Probefahrten können nicht gespeichert werden.');
      self.postMessage({
        type: 'snapshot',
        state,
        requestId,
      } satisfies WorkerResponse);
      return;
    }
    handle(request);
    if (!linked) publish(requestId);
  } catch (e) {
    self.postMessage({
      type: 'error',
      requestId,
      message: e instanceof Error ? e.message : 'Worker-Fehler',
    } satisfies WorkerResponse);
  }
};
setInterval(() => {
  if (linked) return void linked.step();
  if (!state || state.paused) return;

  for (let i = 0; i < state.speed; i++) {
    if (__TEST_LEVELS__ && region) advanceExpressRegion(region);
    else if (__TEST_LEVELS__ && forest) advanceForestRegion(forest);
    else if (__TEST_LEVELS__ && freight) advanceFreightRegion(freight);
    else advanceStation(state, FIXED_DT);
  }
  publish();
}, FIXED_DT * 1000);
