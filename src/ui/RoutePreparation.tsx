import './route/route-block-apparatus.css';
import { RouteSwitchPlate } from './route/RouteSwitchPlate';
import type { Command, GameState, Interlocking } from '../shared/types';
import type { RouteOption } from '../simulation/detected-routes';
import { detectedRoutes, routeCatalog } from '../simulation/detected-routes';
import {
  routeSwitchAriaLabel,
  routeSwitchModel,
  routeSwitchTitle,
  type CatalogRoute,
  type RouteSwitchModel,
} from './route/route-switch-model';

type RouteSwitchProps = {
  state: GameState;
  route: CatalogRoute;
  m: RouteSwitchModel;
  command: (c: Command) => void;
  onNotice: (message: string) => void;
};

function routeSwitchCommand(route: CatalogRoute, m: RouteSwitchModel): Command {
  return m.existing
    ? { type: 'releasePreparedRoute', routeId: m.existing.id }
    : {
        type: 'lockDetectedRoute',
        signalId: route.signalId,
        expectedEdgeId: route.edgeId,
      };
}

function RouteSwitchButton({
  state,
  route,
  m,
  command,
  onNotice,
}: RouteSwitchProps) {
  const { existing, active, reason, hint } = m;
  const onClick = () => {
    command(routeSwitchCommand(route, m));
    if (!existing && hint) onNotice(hint);
  };
  return (
    <button
      className={`route-switch ${existing || active ? 'is-set' : ''} ${hint ? 'has-notice' : ''}`}
      data-testid={existing ? 'prepared-route' : undefined}
      title={routeSwitchTitle(state, route, m)}
      disabled={!!active || !!reason}
      aria-label={routeSwitchAriaLabel(state, route, m)}
      aria-pressed={!!existing || !!active}
      onClick={onClick}
    >
      <span className="route-block-plunger" aria-hidden="true" />
      <span className="route-block-window" aria-hidden="true" />
      <RouteSwitchPlate network={state.network} route={route} />
      <small>{m.status}</small>
      <span className="route-switch-handle" aria-hidden="true" />
    </button>
  );
}

function DetectedRouteSwitch({
  onHover,
  ...props
}: RouteSwitchProps & { onHover: (route: RouteOption | null) => void }) {
  const { route, m } = props;
  return (
    <div
      className="detected-route"
      onPointerEnter={() => onHover(route)}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(route)}
      onBlur={() => onHover(null)}
      data-testid={
        m.current
          ? `detected-route-${route.signalId}`
          : `route-option-${route.signalId}-${route.edgeId}`
      }
    >
      <RouteSwitchButton {...props} />
    </div>
  );
}

type RoutePreparationProps = {
  onHover: (route: RouteOption | null) => void;
  onNotice: (message: string) => void;
  state: GameState;
  box: Interlocking;
  command: (c: Command) => void;
};

export function RoutePreparation(props: RoutePreparationProps) {
  const { state, box, command, onHover, onNotice } = props;
  const routes = routeCatalog(state.network, box.id);
  const detected = detectedRoutes(state, box.id);
  return (
    <section className="route-preparation" aria-label="Fahrstraße sperren">
      <div className="route-switches">
        {routes.map((route) => (
          <DetectedRouteSwitch
            key={route.id}
            m={routeSwitchModel(state, route, detected)}
            {...{ state, route, command, onNotice, onHover }}
          />
        ))}
      </div>
      {!routes.length && (
        <p className="subtle">Keine Fahrstraße für dieses Stellwerk.</p>
      )}
    </section>
  );
}
