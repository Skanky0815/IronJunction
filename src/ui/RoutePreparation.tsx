import type { Command, GameState, Interlocking } from '../shared/types';
import { detectedRoutes } from '../simulation/detected-routes';
import { reservationConflict } from '../simulation/signalling';
const shortTrack = (id: string) =>
  /^g[1-4]$/.test(id)
    ? `Gl${id.slice(1)}`
    : ({
        lead: 'West',
        approachEast: 'Ost',
        depot: 'Bw',
        saw: 'Säge',
        mine: 'Werk',
      }[id] ?? id);
export function RoutePreparation({
  state,
  box,
  command,
}: {
  state: GameState;
  box: Interlocking;
  command: (c: Command) => void;
}) {
  const routes = detectedRoutes(state, box.id);
  return (
    <section className="route-preparation" aria-label="Fahrstraße sperren">
      <h3>FAHRSTRASSEN</h3>
      <div className="route-switches">
        {routes.map((route) => {
          const existing = state.preparedRoutes.find(
            (p) => p.signalId === route.signalId,
          );
          const active = state.reservations.find((r) =>
            r.signals.some((a) => a.signalId === route.signalId),
          );
          const reason =
            existing || active
              ? null
              : reservationConflict(state, route.reservation);
          const label = `${route.signalId} – ${shortTrack(route.edgeId)}`;
          const detail = `Signal ${route.signalId} → ${state.network.edges[route.edgeId].name}`;
          return (
            <div
              className="detected-route"
              key={route.signalId}
              data-testid={`detected-route-${route.signalId}`}
            >
              <button
                className={`route-switch ${existing ? 'is-set' : ''}`}
                data-testid={existing ? 'prepared-route' : undefined}
                title={`${detail} · ${existing ? 'Gesperrt; klicken zum Auflösen' : active ? 'Fahrt hat den Fahrweg übernommen' : (reason ?? 'Weichenlage erkannt; klicken zum Sperren')}`}
                disabled={!!active || !!reason}
                aria-label={
                  existing
                    ? `Vorbereitete Fahrstraße ${existing.id} auflösen`
                    : `Fahrstraße ab ${route.signalId} sperren`
                }
                aria-pressed={!!existing || !!active}
                onClick={() =>
                  command(
                    existing
                      ? { type: 'releasePreparedRoute', routeId: existing.id }
                      : { type: 'lockDetectedRoute', signalId: route.signalId },
                  )
                }
              >
                <span className="route-switch-handle" />
                <b>{label}</b>
                <small>
                  {existing
                    ? 'GESPERRT'
                    : active
                      ? 'IN FAHRT'
                      : reason
                        ? 'BELEGT'
                        : 'FREI'}
                </small>
              </button>
            </div>
          );
        })}
      </div>
      {!routes.length && <p className="subtle">Kein Fahrweg eingestellt.</p>}
    </section>
  );
}
