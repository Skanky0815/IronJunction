import type { GameState, TransportOrder } from '../shared/types';
import { operatingRegion, isDistributor } from '../levels/regions';
import { routesTo, stopPartners } from '../levels/regions/routes';
import { localPickups } from './collection-plan';
import { occupancy } from './track';
import { plannedLimit } from './district-deliveries';
import { peakVans } from './depot-freight';
import { wagonClass } from './wagon-classes';
import { stock } from './economy-state';
import { industry, storeConfig } from './industries';
import { unassigned } from './economy-assign';
import { outboundLoads } from './region-transfer';

function missing(s: GameState, t: TransportOrder) {
  const store = storeConfig(t.to, t.commodity, s);
  return !!store && stock(s, t.to, t.commodity) < store.minimum;
}
function consists(s: GameState, ids: string[]) {
  const offered = new Set(s.transfers.trips.map((t) => t.consistId));
  return s.consists.flatMap((c) =>
    c.offstage || offered.has(c.id)
      ? []
      : c.vehicleIds.filter(
          (id) =>
            ids.includes(id) &&
            !s.transfers.lineEngines?.jobs.some((j) => j.wagonIds.includes(id)),
        ),
  );
}
function districtCars(s: GameState, id: string) {
  return s.region!.district!.trains.flatMap((train) =>
    train.wagons.filter(
      (w) =>
        (train.arrived === undefined || !w.vehicleId) &&
        w.delivered === undefined &&
        (train.arrived === undefined ? w.forecast : w.destination) === id,
    ),
  );
}
function availableLoads(s: GameState, id: string) {
  return consists(
    s,
    localPickups(s, id).map((o) => o.vehicleId),
  );
}
function stationRow(s: GameState, id: string) {
  const r = operatingRegion(s),
    hub = isDistributor(s);
  const outstanding = s.economy.transports.filter(
    (t) => !t.cancelled && t.amount > t.delivered,
  );
  const inbound = outstanding.filter(
    (t) => t.from === id && !industry(t.to, s).external,
  );
  const outbound = outstanding.filter(
    (t) => t.to === id && !industry(t.from, s).external,
  );
  const ready = availableLoads(s, id);
  const expected = districtCars(s, hub ? id : s.levelId!).filter(
    () => hub || id === r.distribution.hub,
  );
  const pending = outbound.filter((t) => unassigned(t) > 0);
  return {
    id,
    name: r.places[id].name,
    ready,
    expected,
    pending,
    inbound,
    urgent: [...inbound, ...outbound].some((t) => missing(s, t)),
  };
}
function routePreview(
  s: GameState,
  path: string[],
  ready: Map<string, string[]>,
) {
  const r = operatingRegion(s);
  const label = path.map((id) => r.places[id].name).join(' → ');
  const groups = path
    .toReversed()
    .map((id) => ({
      id,
      name: r.places[id].name,
      ids: ready.get(id) ?? [],
    }))
    .filter((g) => g.ids.length);
  if (groups.length < 2 || groups[0].id !== path.at(-1))
    return { label, groups: [], limit: null };
  const loads = groups.flatMap((g) =>
    g.ids.map((id) => ({
      to: g.id,
      wagon: s.vehicles[id],
    })),
  );
  return { label, groups, limit: plannedLimit(r, path, loads) };
}

export function transferBook(s: GameState) {
  const d = operatingRegion(s).distribution;
  const hub = isDistributor(s);
  const ids = hub ? Object.keys(d.paths) : stopPartners(d, s.levelId!);
  const rows = ids.map((id) => stationRow(s, id));
  const ready = new Map(rows.map((row) => [row.id, row.ready]));
  return rows
    .sort((a, b) => Number(b.urgent) - Number(a.urgent))
    .map((row) => ({
      ...row,
      routes: hub
        ? routesTo(d, row.id).map((path) => routePreview(s, path, ready))
        : [],
    }));
}
export function wagonGroups(s: GameState, ids: string[], path: string[]) {
  const loads = outboundLoads(s, ids);
  return path.map((id) => ({
    id,
    name: operatingRegion(s).places[id].name,
    count: loads.filter((o) => o.to === id).length,
  }));
}

export function wagonTracks(s: GameState) {
  const tracks = new Map<string, string[]>();
  for (const p of occupancy(s)) {
    const list = tracks.get(p.vehicleId) ?? [];
    list.push(s.network.edges[p.edgeId].name);
    tracks.set(p.vehicleId, list);
  }
  return tracks;
}
export function guardVans(s: GameState) {
  const peak = peakVans(s.region!.district!, s.time, operatingRegion(s));
  const vans = Object.values(s.vehicles).filter(
    (v) => v.kind === 'wagon' && wagonClass(v.model)?.key === 'pwg',
  );
  const tracks = wagonTracks(s);
  const local = consists(
    s,
    vans.map((v) => v.id),
  ).map((id) => ({
    number: s.vehicles[id].number,
    track: tracks.get(id)?.join(' / '),
  }));
  return { peak, local };
}
