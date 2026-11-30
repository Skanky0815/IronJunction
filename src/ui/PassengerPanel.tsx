import type { Command, GameState } from '../shared/types';
import type { MapControls } from '../rendering/WorldView';
import { vehiclePoses } from '../simulation/track';
import { passengerLabels } from '../simulation/passenger';
import { ReleaseRoute } from './RouteOperations';
export function PassengerPanel({
  state,
  command,
  controls,
}: {
  state: GameState;
  command: (c: Command) => void;
  controls: { current: MapControls | null };
}) {
  const p = state.passenger,
    c = p ? state.consists.find((c) => c.id === p.consistId) : undefined;
  const r = c
    ? state.reservations.find((r) => r.consistId === c.id)
    : undefined;
  return (
    <div className="panel-content">
      <span className="type-pill">PERSONENVERKEHR · WESTHAFEN ↔ LINDENAU</span>
      <h2>Personenzug mit T 11</h2>
      <p className="panel-description">
        Eine preußische T 11 mit drei Abteilwagen hält regelmäßig am Bahnsteig.
        Nach 60 Betriebssekunden Fahrgastwechsel fährt sie weiter. Rückfahrten
        kommen aus der Gegenrichtung.
      </p>
      {!p ? (
        <button
          className="primary full"
          onClick={() =>
            command({ type: 'passengerSchedule', enabled: true, interval: 900 })
          }
        >
          Personenzug T 11 einsetzen
        </button>
      ) : (
        <>
          <section className="traffic-schedule">
            <label>
              <input
                type="checkbox"
                checked={p.enabled}
                onChange={(e) =>
                  command({
                    type: 'passengerSchedule',
                    enabled: e.target.checked,
                    interval: p.interval,
                  })
                }
              />{' '}
              Wiederkehrende Personenzüge
            </label>
            <label>
              Takt{' '}
              <select
                aria-label="Personenzugtakt"
                value={p.interval}
                onChange={(e) =>
                  command({
                    type: 'passengerSchedule',
                    enabled: p.enabled,
                    interval: Number(e.target.value),
                  })
                }
              >
                {[300, 600, 900, 1800, 3600].map((value) => (
                  <option key={value} value={value}>
                    {value / 60} Betriebsminuten
                  </option>
                ))}
              </select>
            </label>
            <p>
              Fahrt {p.visit} · {p.stops} Bahnsteighalte · {p.completedVisits}{' '}
              abgeschlossen
              <br />
              Nächster Termin: {Math.ceil(
                Math.max(0, p.nextDue - state.time),
              )}{' '}
              s
            </p>
          </section>
          <div className="order-status" role="status">
            <span>
              <b>{passengerLabels[p.phase]}</b>
              <small>
                {p.waitReason ||
                  `${p.direction === 'westbound' ? 'Nach Westhafen' : 'Nach Lindenau'}${p.phase === 'boarding' ? ` · ${Math.ceil(p.dwellRemaining)} s Aufenthalt` : ''}`}
              </small>
            </span>
          </div>
          {state.interlockingMode === 'manual' && c && (
            <section className="manual-driver-route">
              {c.plan && !c.journey && (
                <>
                  <p>
                    Nächstes Fahrziel: {state.network.edges[c.plan.edgeId].name}
                  </p>
                  <button
                    className="primary full"
                    onClick={() =>
                      command({ type: 'setRoute', consistId: c.id })
                    }
                  >
                    Fahrstraße für Personenzug festlegen
                  </button>
                </>
              )}
              {r && (
                <ReleaseRoute
                  autoStart={!!c?.journey}
                  route={r}
                  command={command}
                />
              )}
            </section>
          )}
          <button
            className="secondary full"
            disabled={!!c?.offstage}
            onClick={() => {
              const pose = vehiclePoses(state).find((p) => p.id === 't11-01');
              if (pose) controls.current?.focus(pose);
            }}
          >
            {c?.offstage ? 'T 11 außerhalb · nächste Fahrt' : 'T 11 anzeigen'}
          </button>
        </>
      )}
      <p className="subtle">
        Zugfahrten beachten Haupt- und Gleissperrsignale. Im manuellen Stellwerk
        stellst du Weichen und Signale. Nach Freigabe fährt der Lokführer
        automatisch weiter. Ein belegter Fahrweg bleibt gesperrt.
      </p>
    </div>
  );
}
