import type { Network } from '../../shared/types';
import { routeStart, type CatalogRoute } from './route-switch-model';

const DESTINATIONS: Record<string, string> = {
  bwLead: 'Bw',
  shed: 'Lokschuppen',
  shedLead: 'Gleis 2 / Abstellung',
  standby: 'Abstellgleis',
  shedTwo: 'Lokschuppen',
  coalLead: 'Bw Süd',
  smokebox: 'Bw Gleis 4',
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

export function routeDestinationLabel(network: Network, route: CatalogRoute) {
  if (route.edgeId === 'de' && route.path.at(-1)?.direction === -1)
    return 'Falkenried';
  if (/^g[0-4]$/.test(route.edgeId))
    return String(Number(route.edgeId.slice(1)) + 1);
  const line = network.lines.find((l) => l.edges.includes(route.edgeId));
  if (line && route.shuntOnly) return 'Ra 10';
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
        <span>{routeDestinationLabel(network, route)}</span>
      </b>
      {route.path.some((l) => l.edgeId === 'ekwSlip') && (
        <em className="route-switch-via">über EKW</em>
      )}
    </>
  );
}
