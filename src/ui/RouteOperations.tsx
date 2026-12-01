import { canReleaseMoving } from '../simulation/signalling';
import { Unlock } from 'lucide-react';
import type { Command, RouteReservation } from '../shared/types';

function releaseLabel(route: RouteReservation) {
  if (route.released) return 'Aufgelöst · Restfahrweg gesichert';
  return route.phase === 'active' && !canReleaseMoving(route)
    ? 'Warten bis letzter Wagen die Weichen räumt'
    : 'Fahrstraße auflösen';
}

function StartRouteButton({
  route,
  command,
}: {
  route: RouteReservation;
  command: (c: Command) => void;
}) {
  return (
    <button
      className="primary full start-route"
      aria-label={`Fahrt ${route.id} starten`}
      onClick={() => command({ type: 'startRoute', routeId: route.id })}
    >
      Fahrt starten
    </button>
  );
}

export function ReleaseRoute({
  route,
  command,
  autoStart = false,
}: {
  route: RouteReservation;
  autoStart?: boolean;
  command: (c: Command) => void;
}) {
  return (
    <>
      {route.phase === 'set' && !autoStart && (
        <StartRouteButton route={route} command={command} />
      )}
      <button
        className="secondary full release-route"
        aria-label={`Fahrstraße ${route.id} auflösen`}
        disabled={
          route.released ||
          (route.phase === 'active' && !canReleaseMoving(route))
        }
        onClick={() => command({ type: 'releaseRoute', routeId: route.id })}
      >
        <Unlock size={14} />
        {releaseLabel(route)}
      </button>
    </>
  );
}
