import type { Command, GameState, Interlocking } from '../shared/types';
import type { RouteOption } from '../simulation/detected-routes';
import { detectedRoutes, routeCatalog } from '../simulation/detected-routes';
import { admissionConflict } from '../simulation/signalling';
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
  onHover,
}: {
  onHover: (route: RouteOption | null) => void;
  state: GameState;
  box: Interlocking;
  command: (c: Command) => void;
}) {
  const routes = routeCatalog(state.network, box.id);
  const detected = detectedRoutes(state, box.id);
  return (
    <section className="route-preparation" aria-label="Fahrstraße sperren">
      <div className="route-switches">
        {routes.map((route) => {
          const current = detected.find(
            (p) =>
              p.signalId === route.signalId &&
              p.edgeId === route.edgeId &&
              p.path.length === route.path.length &&
              p.path.every(
                (leg, i) =>
                  leg.edgeId === route.path[i].edgeId &&
                  leg.direction === route.path[i].direction,
              ),
          );
          const existing = state.preparedRoutes.find(
            (p) => p.signalId === route.signalId && p.edgeId === route.edgeId,
          );
          const active = state.reservations.find(
            (r) =>
              current && r.signals.some((a) => a.signalId === route.signalId),
          );
          const reason =
            existing || active
              ? null
              : current
                ? admissionConflict(state, current.reservation)
                : 'Weichenlage nicht eingestellt';
          const label = `${route.signalId} – ${route.endSignalId ?? shortTrack(route.edgeId)}`;
          const detail = `Signal ${route.signalId} → ${route.endSignalId ? `Signal ${route.endSignalId}` : state.network.edges[route.edgeId].name}`;
          return (
            <div
              className="detected-route"
              key={route.id}
              onPointerEnter={() => onHover(route)}
              onPointerLeave={() => onHover(null)}
              onFocus={() => onHover(route)}
              onBlur={() => onHover(null)}
              data-testid={
                current
                  ? `detected-route-${route.signalId}`
                  : `route-option-${route.signalId}-${route.edgeId}`
              }
            >
              <button
                className={`route-switch ${existing ? 'is-set' : ''}`}
                data-testid={existing ? 'prepared-route' : undefined}
                title={`${detail} · ${route.points
                  .map((p) => {
                    const sw = state.network.switches.find(
                      (sw) => sw.id === p.switchId,
                    )!;
                    return `${sw.id} ${p.branch === sw.branches[0] ? '+' : '−'}`;
                  })
                  .join(
                    ', ',
                  )} · ${existing?.usedBy ? `Befahren durch ${existing.usedBy}; bleibt gesperrt bis zum Auflösen (klicken)` : existing ? 'Gesperrt; klicken zum Auflösen' : active ? 'Fahrt hat den Fahrweg übernommen' : (reason ?? 'Weichenlage erkannt; klicken zum Sperren')}`}
                disabled={!!active || !!reason}
                aria-label={
                  existing
                    ? `Vorbereitete Fahrstraße ${existing.id} auflösen`
                    : current
                      ? `Fahrstraße ab ${route.signalId} sperren`
                      : `Fahrstraße ${route.signalId} nach ${route.endSignalId ?? shortTrack(route.edgeId)} nicht eingestellt`
                }
                aria-pressed={!!existing || !!active}
                onClick={() =>
                  command(
                    existing
                      ? { type: 'releasePreparedRoute', routeId: existing.id }
                      : {
                          type: 'lockDetectedRoute',
                          signalId: route.signalId,
                          expectedEdgeId: route.edgeId,
                        },
                  )
                }
              >
                <span className="route-switch-handle" />
                <b>{label}</b>
                <small>
                  {existing?.usedBy
                    ? 'BEFAHREN'
                    : existing
                      ? 'GESPERRT'
                      : active
                        ? 'IN FAHRT'
                        : !current
                          ? 'WEICHEN'
                          : reason
                            ? 'BELEGT'
                            : 'FREI'}
                </small>
              </button>
            </div>
          );
        })}
      </div>
      {!routes.length && (
        <p className="subtle">Keine Fahrstraße für dieses Stellwerk.</p>
      )}
    </section>
  );
}
