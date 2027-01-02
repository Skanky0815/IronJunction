import { VISIT_ENGINE } from './collection-plan';
import type { Consist, GameState, Network, Vehicle } from '../shared/types';
import { EPSILON } from './economy-state';
import { operatingRuns } from './operating-runs';
import { NEIGHBOURS } from './neighbours';

export type NeighbourStation = {
  id: string;
  name: string;
  portalIds: string[];
};

function neighbourName(id: string) {
  return NEIGHBOURS[id]?.name ?? id;
}

export function neighbourStations(network: Network): NeighbourStation[] {
  const found = new Map<string, NeighbourStation>();
  for (const p of network.portals) {
    if (p.link.kind !== 'virtual') continue;
    const id = p.link.neighbourId;
    const entry = found.get(id) ?? {
      id,
      name: neighbourName(id),
      portalIds: [],
    };
    entry.portalIds.push(p.id);
    found.set(id, entry);
  }
  return [...found.values()];
}

export function stationById(network: Network, id: string) {
  return neighbourStations(network).find((n) => n.id === id) ?? null;
}

export function consistsAt(s: GameState, neighbourId: string): Consist[] {
  const portals = stationById(s.network, neighbourId)?.portalIds ?? [];
  const services = [
    ...operatingRuns(s).map((trip) => trip.consistId),
    ...s.transfers.trips.flatMap((t) => t.calls?.map((c) => c.parked) ?? []),
    ...s.transfers.trips
      .filter((t) => t.phase !== 'arrived')
      .map((t) => t.consistId),
  ];
  const run = s.linked?.freightRun;
  return s.consists.filter((c) => {
    if (
      !c.offstage ||
      services.includes(c.id) ||
      c.vehicleIds.includes(VISIT_ENGINE)
    )
      return false;
    if ((s.region || run?.branches) && c.vehicleIds.length === 1) {
      const id = c.vehicleIds[0];
      if (
        s.region?.loads?.some((w) => w.vehicleId === id) ||
        run?.relay?.wagons.includes(id)
      )
        return false;
      const place = s.transfers.parkedWagons.find((w) => w.vehicleId === id);
      if (place) return place.neighbourId === neighbourId;
    }
    return portals.includes(c.offstage);
  });
}

export function vehiclesAt(s: GameState, neighbourId: string): Vehicle[] {
  return consistsAt(s, neighbourId).flatMap((c) =>
    c.vehicleIds.map((id) => s.vehicles[id]),
  );
}

export function goodsAwaiting(s: GameState, neighbourId: string) {
  return s.economy.transports
    .filter(
      (t) =>
        t.from === neighbourId && !t.cancelled && t.amount - t.loaded > EPSILON,
    )
    .map((t) => ({
      id: t.id,
      commodity: t.commodity,
      amount: t.amount - t.loaded,
      to: t.to,
    }));
}
