import type { Command, GameState, Interlocking } from '../shared/types';
import type { RouteOption } from '../simulation/detected-routes';
import { lineConflict } from '../simulation/line-blocks';
import { detectedRoutes, routeCatalog } from '../simulation/detected-routes';
import {
  admissionConflict,
  blockedRouteHint,
  reservationConflict,
} from '../simulation/signalling';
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
  onNotice,
}: {
  onHover: (route: RouteOption | null) => void;
  onNotice: (message: string) => void;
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
          const misaligned = route.points
            .map((p) => {
              const sw = state.network.switches.find(
                (sw) => sw.id === p.switchId,
              )!;
              return sw.active === p.branch
                ? null
                : `${sw.id} ${p.branch === sw.branches[0] ? '+' : '−'}`;
            })
            .filter(Boolean);
          // Hard conflicts prevent locking; an occupied block only yields a
          // notice (the main signal then stays at Halt until it is free).
          const reason =
            existing || active
              ? null
              : current
                ? (reservationConflict(state, current.reservation) ??
                  lineConflict(state, current.reservation, current.path))
                : `Weichenlage nicht eingestellt${misaligned.length ? `: ${misaligned.join(', ')} umlegen` : ''}`;
          const notice =
            !reason && !existing && !active && current
              ? admissionConflict(state, current.reservation, current.path)
              : null;
          const hint = notice
            ? blockedRouteHint(state, route.signalId, notice)
            : null;
          const status = existing?.usedBy
            ? 'BEFAHREN'
            : existing
              ? 'GESPERRT'
              : active
                ? 'IN FAHRT'
                : !current
                  ? 'WEICHEN'
                  : !reason
                    ? notice
                      ? 'BELEGT'
                      : 'FREI'
                    : reason.includes('Fahrstraßenkonflikt')
                      ? 'KONFLIKT'
                      : reason.includes('Halt angefordert')
                        ? 'SIGNAL'
                        : 'BELEGT';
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
                className={`route-switch ${existing ? 'is-set' : ''} ${hint ? 'has-notice' : ''}`}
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
                  )} · ${existing?.usedBy ? `Befahren durch ${existing.usedBy}; bleibt gesperrt bis zum Auflösen (klicken)` : existing ? 'Gesperrt; klicken zum Auflösen' : active ? 'Fahrt hat den Fahrweg übernommen' : (reason ?? (hint ? `${hint} Sperren trotzdem möglich (klicken).` : 'Weichenlage erkannt; klicken zum Sperren'))}`}
                disabled={!!active || !!reason}
                aria-label={
                  existing
                    ? `Vorbereitete Fahrstraße ${existing.id} auflösen`
                    : current
                      ? `Fahrstraße ab ${route.signalId} sperren`
                      : `Fahrstraße ${route.signalId} nach ${route.endSignalId ?? shortTrack(route.edgeId)} nicht eingestellt`
                }
                aria-pressed={!!existing || !!active}
                onClick={() => {
                  command(
                    existing
                      ? { type: 'releasePreparedRoute', routeId: existing.id }
                      : {
                          type: 'lockDetectedRoute',
                          signalId: route.signalId,
                          expectedEdgeId: route.edgeId,
                        },
                  );
                  if (!existing && hint) onNotice(hint);
                }}
              >
                <span className="route-switch-handle" />
                <b>{label}</b>
                <small>{status}</small>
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
