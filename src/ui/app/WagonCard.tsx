import { siteLabel, industry } from '../../simulation/industries';
import { locate } from '../../simulation/track';
import { portalNeighbour } from '../../simulation/line-run';
import { stationById } from '../../simulation/neighbour-stock';
import type { VehicleProps } from './derive';
import { Spec } from './Spec';

function location({ ctx, vehicle, consist }: VehicleProps) {
  const state = ctx.state;
  if (!consist.offstage)
    return state.network.edges[
      locate(state.network, consist.path, consist.head).edgeId
    ].name;
  const portal = state.network.portals.find((p) => p.id === consist.offstage);
  const station = portal && portalNeighbour(portal);
  const parked = state.transfers.parkedWagons.find(
    (w) => w.vehicleId === vehicle.id,
  );
  return [
    station ? stationById(state.network, station)?.name : portal?.name,
    parked?.track,
  ]
    .filter(Boolean)
    .join(' · ');
}

export function WagonCard(p: VehicleProps) {
  const { ctx, vehicle } = p;
  if (vehicle.kind !== 'wagon') return null;
  const order = ctx.state.orders.find(
    (o) => o.vehicleId === vehicle.id && o.phase !== 'collected',
  );
  const destination = ctx.state.transfers.wagonDestinations[vehicle.id];
  const next = destination
    ? stationById(ctx.state.network, destination)?.name
    : null;
  const action =
    order?.phase === 'ready'
      ? 'Bereit zur Übergabe'
      : order?.operation === 'unload'
        ? 'Entladen'
        : 'Beladen';
  return (
    <>
      <Spec label="Eigentümer">{vehicle.owner}</Spec>
      <Spec label="Standort">{location(p)}</Spec>
      {(order || next) && (
        <Spec label="Nächster Auftrag">
          {order
            ? `${order.commodity} · ${order.phase === 'ready' ? industry(order.to).name : siteLabel(order.site)} · ${action}`
            : `Leerwagen nach ${next}`}
        </Spec>
      )}
    </>
  );
}
