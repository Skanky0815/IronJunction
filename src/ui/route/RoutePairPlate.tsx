import type { Network } from '../../shared/types';
import type { RoutePair } from './route-pairs';
import { routeDestinationLabel } from './RouteSwitchPlate';
import { routeStart, type CatalogRoute } from './route-switch-model';

function DirectionLabel({
  network,
  route,
  arrow,
}: {
  network: Network;
  route?: CatalogRoute;
  arrow: string;
}) {
  return (
    <span className="route-pair-direction">
      <span aria-hidden="true">{arrow}</span>
      <span>
        {route ? (
          <>
            {routeStart(network, route)}
            <br />
            {routeDestinationLabel(network, route)}
          </>
        ) : (
          '—'
        )}
      </span>
    </span>
  );
}

export function RoutePairPlate({
  network,
  pair,
}: {
  network: Network;
  pair: RoutePair;
}) {
  return (
    <b className="route-switch-plate route-pair-plate">
      <DirectionLabel network={network} route={pair.forward} arrow="↑" />
      <span className="route-switch-plate-rule" aria-hidden="true" />
      <DirectionLabel network={network} route={pair.backward} arrow="↓" />
    </b>
  );
}
