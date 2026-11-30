import { canReleaseMoving } from '../simulation/signalling';
import { Unlock } from 'lucide-react';
import type { Command, RouteReservation } from '../shared/types';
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
        <button
          className="primary full start-route"
          aria-label={`Fahrt ${route.id} starten`}
          onClick={() => command({ type: 'startRoute', routeId: route.id })}
        >
          Fahrt starten
        </button>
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
        {route.released
          ? 'Aufgelöst · Restfahrweg gesichert'
          : route.phase === 'active' && !canReleaseMoving(route)
            ? 'Warten bis letzter Wagen die Weichen räumt'
            : 'Fahrstraße auflösen'}
      </button>
    </>
  );
}
