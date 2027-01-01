import { dayOf } from './service-day';
import { viaHarbour } from '../levels/network/district-links';
import { branchAt } from './branch-station';
import { STATION_LINES, lineId } from '../levels/network/station-graph';
import type { BranchId } from '../levels/network/branch-yards';
import type { GameState } from '../shared/types';
import { remainingYardLength } from './neighbour-yard-work';
import { neighbourWait } from './industries';
import { readyStock } from './ready-stock';
import { COUPLER_GAP } from './track';
import { emit } from './engine-events';
import { yardRouteFree } from './neighbour-yard-routes';
import { neighbourYard } from './neighbour-yard-layout';
import {
  coveredRequests,
  cancelNeighbourWagonRequest,
} from './neighbour-wagon-requests';

export const relayPaths: Record<BranchId, string[]> = {
  grossstadt: [...viaHarbour.slice(1), 'lindenau'],
  oststadt: ['rosenburg', 'lindenau'],
  kleinwalde: ['lindenau'],
  rosenburg: ['lindenau'],
  eichenfeld: [...viaHarbour, 'lindenau'],
};

export function relaySeconds(from: BranchId) {
  const stops = [from, ...relayPaths[from]];
  let seconds = 0;
  for (const [i, next] of relayPaths[from].entries()) {
    const line = STATION_LINES.find(
      (l) => l.complete && l.id === lineId(stops[i], next),
    );
    if (!line) throw Error('Keine durchgehende Verbindung nach Lindenau.');
    seconds += Math.ceil(line.meters / (30 / 3.6));
  }
  return seconds;
}

export function relayPlan(s: GameState, from: BranchId, ids: string[]) {
  if (!branchAt(s, from) || s.linked?.freightRun?.relay)
    throw Error('Die Zubringerfahrt ist belegt.');
  const wait = neighbourWait(from, s.time, s);
  if (wait) throw Error(wait);
  const ready = readyStock(s, from);
  if (
    !ids.length ||
    new Set(ids).size !== ids.length ||
    ids.some((id) => !ready.some((w) => w.id === id))
  )
    throw Error('Bereitstehende Wagen wählen.');
  const track = relayTrack(s, from, ids, ready);
  return {
    from,
    wagons: [...ids],
    arrival: s.time + relaySeconds(from),
    track: track.id,
  };
}

export function requestRelay(s: GameState, from: BranchId, ids: string[]) {
  const relay = relayPlan(s, from, ids);
  const covered = coveredRequests(s, from, ids);
  for (const w of s.transfers.parkedWagons) {
    if (!ids.includes(w.vehicleId)) continue;
    w.neighbourId = 'lindenau';
    w.track = relay.track;
  }
  for (const c of s.consists)
    if (c.vehicleIds.some((id) => ids.includes(id)))
      c.status = 'Unterwegs nach Lindenau';
  const run = s.linked!.freightRun!;
  run.relay = relay;
  run.relayLog = (run.relayLog ?? []).filter(
    (r) => dayOf(r.arrival) >= dayOf(s.time),
  );
  run.relayLog.push({ from, arrival: relay.arrival });
  for (const request of covered) cancelNeighbourWagonRequest(s, request.id);
  emit(s, 'Zubringer nach Lindenau unterwegs.');
}

export function finishRelay(s: GameState) {
  const run = s.linked?.freightRun;
  if (!run?.relay || run.relay.arrival > s.time) return;
  for (const c of s.consists) {
    if (c.vehicleIds.some((id) => run.relay!.wagons.includes(id)))
      c.status = 'Abgestellt · Lindenau · ' + run.relay.track;
  }
  emit(
    s,
    'Wagen auf Gleis ' + run.relay.track + ' in Lindenau zur Übergabe bereit.',
  );
  delete run.relay;
}

function relayTrack(
  s: GameState,
  from: BranchId,
  ids: string[],
  ready: ReturnType<typeof readyStock>,
) {
  const length = wagonLength(s, ids);
  const start = neighbourYard(from).find(
    (t) => t.roles.includes('receive') && t.length >= length,
  );
  if (
    !start ||
    ready.some(
      (w) =>
        ids.includes(w.id) &&
        (!w.track || !yardRouteFree(s, from, w.track, start.id)),
    )
  )
    throw Error('Ausfahrt belegt.');
  const track = neighbourYard('lindenau').find(
    (t) =>
      t.roles.includes('park') &&
      remainingYardLength(s, { neighbourId: 'lindenau' }, t.id) >= length,
  );
  if (!track) throw Error('Kein freies Abstellgleis in Lindenau.');
  return track;
}

function wagonLength(s: GameState, ids: string[]) {
  return ids.reduce((sum, id) => sum + s.vehicles[id].length + COUPLER_GAP, 0);
}
