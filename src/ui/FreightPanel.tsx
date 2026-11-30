import { ReleaseRoute } from './RouteOperations';
import type { Command, GameState } from '../shared/types';
import { freightLabels, readyReason } from '../simulation/freight';
import { vehiclePoses, occupancy } from '../simulation/track';
import type { MapControls } from '../rendering/WorldView';

export function FreightPanel({
  state,
  command,
  controls,
}: {
  state: GameState;
  command: (c: Command) => void;
  controls: { current: MapControls | null };
}) {
  const f = state.freight;
  const driver = f
    ? state.consists.find((c) => c.id === f.consistId)
    : undefined;
  const route = driver
    ? state.reservations.find((r) => r.consistId === driver.id)
    : undefined;
  return (
    <div className="panel-content freight-panel">
      <span className="type-pill">STRECKENDIENST · LINDENAU</span>
      <h2>Übergabe mit G 8.1</h2>
      <p className="panel-description">
        Die G 8.1 bringt sechs Leerwagen auf Übergabe III. Deine T3 verteilt die
        Wagen und stellt den Abholzug zusammen. Danach übernimmt die G 8.1
        wieder den Streckendienst.
      </p>
      <p className="subtle">
        {state.interlockingMode === 'manual'
          ? 'Manuelles Stellwerk: Die G8.1 fordert Fahrwege an. Du stellst Weichen und Signalhebel. Der Lokführer fährt auf gesichertem Weg selbstständig weiter.'
          : 'Automatisches Stellwerk: Benötigte Weichen und Fahrstraßen werden automatisch bedient. Haltanforderungen bleiben wirksam.'}
      </p>
      {!f ? (
        <>
          <button
            className="primary full"
            onClick={() => command({ type: 'requestFreight' })}
          >
            Übergabezug G 8.1 anfordern
          </button>
          <p className="subtle">
            Übergabe III freihalten. Zum Umsetzen braucht die G 8.1 die
            Westzufahrt und Gleis 1. Die T3 kann währenddessen im Lokschuppen
            warten. Wagenaufträge findest du unter „Aufträge“.
          </p>
        </>
      ) : (
        <>
          <section className="traffic-schedule">
            <label>
              <input
                type="checkbox"
                checked={f.enabled}
                onChange={(e) =>
                  command({
                    type: 'freightSchedule',
                    enabled: e.target.checked,
                    interval: f.interval,
                  })
                }
              />{' '}
              Wiederkehrende Übergaben
            </label>
            <label>
              Takt{' '}
              <select
                aria-label="Übergabetakt"
                value={f.interval}
                onChange={(e) =>
                  command({
                    type: 'freightSchedule',
                    enabled: f.enabled,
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
              Übergabe {f.visit} · {f.history.length} abgeholt
              <br />
              Nächster Termin: {Math.ceil(
                Math.max(0, f.nextDue - state.time),
              )}{' '}
              s
              {f.phase !== 'complete'
                ? ' · nach Abschluss des laufenden Umlaufs'
                : ''}
            </p>
          </section>
          <div className="order-status" role="status">
            <span>
              <b>{freightLabels[f.phase]}</b>
              <small>
                {f.waitReason ||
                  'Fahrweg gesichert; Stellwerksbedienung siehe Auswahl oben.'}
              </small>
            </span>
          </div>
          {state.interlockingMode === 'manual' && driver && (
            <section className="manual-driver-route">
              {driver.plan && !driver.journey && (
                <>
                  <p>
                    Nächstes Fahrziel:{' '}
                    {state.network.edges[driver.plan.edgeId].name}
                  </p>
                  <button
                    className="primary full"
                    aria-label={`Fahrstraße für ${driver.id} festlegen`}
                    onClick={() =>
                      command({ type: 'setRoute', consistId: driver.id })
                    }
                  >
                    Fahrstraße festlegen
                  </button>
                </>
              )}
              {route && (
                <ReleaseRoute
                  autoStart={!!driver?.journey}
                  route={route}
                  command={command}
                />
              )}
            </section>
          )}
          <button
            className="secondary full"
            disabled={!!driver?.offstage}
            onClick={() => {
              const p = vehiclePoses(state).find((p) => p.id === 'g8-01')!;
              controls.current?.focus(p);
            }}
          >
            {driver?.offstage ? 'G 8.1 außerhalb · Lindenau' : 'G 8.1 anzeigen'}
          </button>
          <p className="subtle">
            Die G 8.1 wartet bei belegten oder festgelegten Fahrwegen und bei
            Haltanforderungen. Zum Rangieren bleiben ihre Hauptsignale auf Hp 0.
          </p>
          <div className="section-title">
            GEBRACHTE WAGEN<span>{f.incomingIds.length}</span>
          </div>
          <ul className="freight-wagons">
            {f.incomingIds.map((id) => (
              <li key={id}>
                <b>{state.vehicles[id].number}</b>
                <span>{state.vehicles[id].destination}</span>
              </li>
            ))}
          </ul>
          {f.phase === 'waiting' && (
            <>
              <h3>Fertigen Zug melden</h3>
              <p className="subtle">
                Erledigte Wagenaufträge auf einem freien Übergabegleis
                zusammenstellen, nach dem Halt die T3 abkuppeln und aus dem
                Gleis fahren. Mindestens 90 m Abstand zu beiden Gleisenden
                lassen.
              </p>
              {state.consists
                .filter(
                  (c) =>
                    !c.offstage &&
                    c.vehicleIds.every(
                      (id) => state.vehicles[id].kind === 'wagon',
                    ),
                )
                .map((c) => {
                  const reason = readyReason(state, c);
                  const edge = occupancy(state).find(
                    (o) => o.consistId === c.id,
                  )?.edgeId;
                  return (
                    <section className="freight-candidate" key={c.id}>
                      <b>
                        {c.id} · {c.vehicleIds.length} Wagen
                      </b>
                      <p>{edge && state.network.edges[edge].name}</p>
                      <button
                        className="primary full"
                        disabled={!!reason}
                        title={reason ?? 'G 8.1 holt diesen Zug ab'}
                        onClick={() =>
                          command({ type: 'readyFreight', consistId: c.id })
                        }
                      >
                        Zug {c.id} zur Abholung melden
                      </button>
                      {reason && <small>{reason}</small>}
                    </section>
                  );
                })}
            </>
          )}
          {f.phase === 'complete' && (
            <p className="panel-description">
              Der gemeldete Wagenzug ist mit der G 8.1 nach Lindenau abgefahren.
              Die nächste Übergabe bringt neue Wagenaufträge. Alle
              Fahrzeugidentitäten bleiben erhalten.
            </p>
          )}
        </>
      )}
    </div>
  );
}
