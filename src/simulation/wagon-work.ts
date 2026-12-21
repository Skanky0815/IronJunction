import type { CargoOrder, Consist, GameState } from '../shared/types';
import { industry, siteIndustry, siteLabel } from './industries';
import { portalNeighbour } from './line-run';
import { stationById } from './neighbour-stock';
import { COUPLER_GAP, locate } from './track';

export function wagonOrder(s: GameState, vehicleId: string) {
  return s.orders.find(
    (o) => o.vehicleId === vehicleId && !!wagonNextAction(o, s),
  );
}

export function wagonNextAction(order: CargoOrder, s: GameState) {
  if (order.phase === 'collected') return null;
  if (order.phase === 'ready') {
    return order.operation === 'load'
      ? {
          action: 'Bereit zur Übergabe',
          place: industry(order.to, s).name,
          short: 'Bereit zur Übergabe',
        }
      : null;
  }
  return {
    action: order.operation === 'load' ? 'Beladen' : 'Entladen',
    place: siteLabel(order.site, s),
    short: `→ ${siteIndustry(order.site, s).name}`,
  };
}

export function wagonLocation(s: GameState, consist: Consist, id: string) {
  if (!consist.offstage) {
    const before = consist.vehicleIds.slice(0, consist.vehicleIds.indexOf(id));
    const offset = before.reduce(
      (n, other) => n + s.vehicles[other].length + COUPLER_GAP,
      0,
    );
    const { edgeId } = locate(
      s.network,
      consist.path,
      consist.head - offset - s.vehicles[id].length / 2,
    );
    return s.network.edges[edgeId].name;
  }
  const portal = s.network.portals.find((p) => p.id === consist.offstage);
  const station = portal && portalNeighbour(portal);
  const parked = s.transfers.parkedWagons.find((w) => w.vehicleId === id);
  const name = station ? stationById(s.network, station)?.name : portal?.name;
  return [name, parked?.track].filter(Boolean).join(' · ');
}
