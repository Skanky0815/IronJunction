import type { Network } from '../../shared/types';
import { routeStart, type CatalogRoute } from './route-switch-model';

const DESTINATIONS: Record<string, string> = {
  bwLead: 'Bw',
  shed: 'Lokschuppen',
  shedTwo: 'Lokschuppen',
  coal: 'Bw-Kohle',
  saw: 'Anschl. Sägewerk',
  sawLogs: 'Anschl. Sägewerk',
  sawLead: 'Anschl. Sägewerk',
  mine: 'Anschl. Schotterwerk',
  mineSiding: 'Anschl. Schotterwerk',
  mineLead: 'Anschl. Schotterwerk',
  goodsShed: 'Güterschuppen',
  de: 'Anschl. Industrie',
};

function destination(network: Network, route: CatalogRoute) {
  if (/^g[0-4]$/.test(route.edgeId))
    return String(Number(route.edgeId.slice(1)) + 1);
  const line = network.lines.find((l) => l.edges.includes(route.edgeId));
  return (
    line?.name.replace(/^Strecke\s+/, '') ??
    DESTINATIONS[route.edgeId] ??
    network.edges[route.edgeId].name
  );
}

export function RouteSwitchPlate({
  network,
  route,
}: {
  network: Network;
  route: CatalogRoute;
}) {
  return (
    <>
      <b className="route-switch-plate">
        <span>{routeStart(network, route)}</span>
        <span className="route-switch-plate-rule" aria-hidden="true" />
        <span>{destination(network, route)}</span>
      </b>
      {route.path.some((l) => l.edgeId === 'ekwSlip') && (
        <em className="route-switch-via">über EKW</em>
      )}
    </>
  );
}
