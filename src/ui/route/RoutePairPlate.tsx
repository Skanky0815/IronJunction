import type { Network } from '../../shared/types';
import type { RouteSwitchModel } from './route-switch-model';
import { routeDestinationLabel } from './RouteSwitchPlate';
import { routeStart, type CatalogRoute } from './route-switch-model';

type Direction = { route: CatalogRoute; model: RouteSwitchModel };

type LabelProps = { network: Network; choice?: Direction; arrow: string };

function DirectionLabel({ network, choice, arrow }: LabelProps) {
  const route = choice?.route;
  const hold = choice?.model.hold;
  return (
    <span
      className="route-pair-direction"
      data-held={!!hold}
      title={hold?.reason}
    >
      <span aria-hidden="true">{arrow}</span>
      <span>
        {route ? (
          <>
            {hold ? route.signalId + ' · Halt' : routeStart(network, route)}
            <br />
            {hold?.track
              ? hold.track + ' belegt'
              : routeDestinationLabel(network, route)}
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
  forward,
  backward,
}: {
  network: Network;
  forward: Direction;
  backward?: Direction;
}) {
  return (
    <b className="route-switch-plate route-pair-plate">
      <DirectionLabel network={network} choice={forward} arrow="↑" />
      <span className="route-switch-plate-rule" aria-hidden="true" />
      <DirectionLabel network={network} choice={backward} arrow="↓" />
    </b>
  );
}
