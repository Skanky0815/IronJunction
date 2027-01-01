import { manualService } from '../levels/regions/operation';
import type { GameState } from '../shared/types';
import { duty } from './level-services';
import { startManual } from './manual-run';
import { parked } from './level-kit';
import { terminalPairs } from './passenger-plan';
import { offstageAt, portalById } from './portals';
import { consistLength } from './track';
import { OWN_FLEET } from './prices';
import { lineArrival, onLine } from './line-arrival';
import { enterTraffic } from './traffic';
import { emit } from './engine-events';

export function startForest(s: GameState) {
  const guide = duty(s, 'manual')!.guide;
  const initial = s.consists.find((c) => c.id === manualService(s)!.consist)!;
  const freight = initial.vehicleIds.filter(
    (id) => s.vehicles[id].kind === 'wagon',
  );
  for (const id of initial.vehicleIds)
    if (!freight.includes(id)) delete s.vehicles[id];
  for (const [i, pair] of terminalPairs(s).entries()) {
    const engine = pair.vehicles[0].id;
    if (s.vehicles[engine]) continue;
    for (const v of pair.vehicles)
      s.vehicles[v.id] = { ...structuredClone(v), owner: OWN_FLEET };
    const ids = pair.vehicles.map((v) => v.id);
    if (!i) {
      initial.vehicleIds = [...ids, ...freight];
      continue;
    }
    waitOffstage(s, engine, ids, guide);
  }
  s.region!.forestIndex = 0;
  startManual(s, guide);
}

export function advanceForest(s: GameState) {
  const region = s.region!;
  const pairs = terminalPairs(s);
  const i = region.forestIndex!;
  const guide = duty(s, 'manual')!.guide;
  const c = s.consists.find((c) => c.vehicleIds.includes(guide.engine));
  if (!c?.offstage) return;
  if (s.guideTimes?.departure !== undefined) {
    if (!pairs[i + 1] || onLine(s, c)) return;
    region.forestIndex = i + 1;
    s.guideTimes = {};
    return;
  }
  const due = pairs[i].inbound.calls.at(-1)!.due;
  if (s.time < due) return;
  c.train = { category: 'P', number: pairs[i].inbound.number };
  if (
    !lineArrival(s, c, guide.portal, due, false).arrived ||
    !enterTraffic(s, c, guide.portal)
  )
    return;
  c.status = 'Bereit zur Einfahrt';
  emit(s, guide.inbound + ' ist zur Einfahrt bereit.');
}

function waitOffstage(
  s: GameState,
  engine: string,
  ids: string[],
  guide: import('./level-services').Guide,
) {
  const c = parked(engine, ids, guide.platform, 0, 'Bereit am Ausgangsbahnhof');
  c.movementMode = 'train';
  Object.assign(
    c,
    offstageAt(portalById(s.network, guide.portal), consistLength(s, c)),
  );
  s.consists.push(c);
}
