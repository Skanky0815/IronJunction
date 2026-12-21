import {
  interlockingPlan,
  trackName,
  viaLabel,
} from '../../shared/level-interlocking';
import type { Network } from '../../shared/types';
import { routeStart, type CatalogRoute } from './route-switch-model';

function trackNameForLimit(n: Network, id: string) {
  return (interlockingPlan(n).names?.[id] ?? trackName(n, id)).split(' ')[0];
}
export function routeDestinationLabel(network: Network, route: CatalogRoute) {
  const plan = interlockingPlan(network);
  const direction = route.path.at(-1)?.direction;
  if (direction && plan.homeward?.[route.edgeId] === direction)
    return network.stations![0].name;
  const line = network.lines.find((l) => l.edges.includes(route.edgeId));
  if (route.shuntOnly && !route.partnerSignalId)
    return line ? 'Ra 10' : 'Ra 10 ' + trackNameForLimit(network, route.edgeId);
  return (
    line?.name.split(' · ')[0].replace(/^Strecke\s+/, '') ??
    plan.names?.[route.edgeId] ??
    trackName(network, route.edgeId)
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
      {viaLabel(network, route.path) && (
        <em className="route-switch-via">
          über {viaLabel(network, route.path)}
        </em>
      )}
    </>
  );
}
