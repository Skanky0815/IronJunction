import type {
  Command,
  Consist,
  GameState,
  PassengerTraffic,
} from '../shared/types';
import type { MapControls } from '../rendering/WorldView';
import { vehiclePoses } from '../simulation/track';
import { passengerLabels } from '../simulation/passenger';
import { ReleaseRoute } from './RouteOperations';

type CommandFn = (c: Command) => void;

function PassengerInterval({
  p,
  command,
}: {
  p: PassengerTraffic;
  command: CommandFn;
}) {
  return (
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
  );
}

function PassengerEnabled({
  p,
  command,
}: {
  p: PassengerTraffic;
  command: CommandFn;
}) {
  return (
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
  );
}

function PassengerSchedule({
  state,
  p,
  command,
}: {
  state: GameState;
  p: PassengerTraffic;
  command: CommandFn;
}) {
  return (
    <section className="traffic-schedule">
      <PassengerEnabled p={p} command={command} />
      <PassengerInterval p={p} command={command} />
      <p>
        Fahrt {p.visit} · {p.stops} Bahnsteighalte · {p.completedVisits}{' '}
        abgeschlossen
        <br />
        Nächster Termin: {Math.ceil(Math.max(0, p.nextDue - state.time))} s
      </p>
    </section>
  );
}

function passengerDetail(p: PassengerTraffic) {
  return (
    p.waitReason ||
    `${p.direction === 'westbound' ? 'Nach Westhafen' : 'Nach Lindenau'}${p.phase === 'boarding' ? ` · ${Math.ceil(p.dwellRemaining)} s Aufenthalt` : ''}`
  );
}

function PassengerStatus({ p }: { p: PassengerTraffic }) {
  return (
    <div className="order-status" role="status">
      <span>
        <b>{passengerLabels[p.phase]}</b>
        <small>{passengerDetail(p)}</small>
      </span>
    </div>
  );
}

function ManualDriverRoute({
  state,
  c,
  command,
}: {
  state: GameState;
  c: Consist;
  command: CommandFn;
}) {
  const r = state.reservations.find((r) => r.consistId === c.id);
  return (
    <section className="manual-driver-route">
      {c.plan && !c.journey && (
        <>
          <p>Nächstes Fahrziel: {state.network.edges[c.plan.edgeId].name}</p>
          <button
            className="primary full"
            onClick={() => command({ type: 'setRoute', consistId: c.id })}
          >
            Fahrstraße für Personenzug festlegen
          </button>
        </>
      )}
      {r && (
        <ReleaseRoute autoStart={!!c?.journey} route={r} command={command} />
      )}
    </section>
  );
}

type PanelProps = {
  state: GameState;
  command: CommandFn;
  controls: { current: MapControls | null };
};

function ShowT11Button({
  state,
  c,
  controls,
}: Omit<PanelProps, 'command'> & { c: Consist | undefined }) {
  return (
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
  );
}

function ActivePassenger({
  state,
  command,
  controls,
  p,
}: PanelProps & { p: PassengerTraffic }) {
  const c = state.consists.find((c) => c.id === p.consistId);
  return (
    <>
      <PassengerSchedule state={state} p={p} command={command} />
      <PassengerStatus p={p} />
      {state.interlockingMode === 'manual' && c && (
        <ManualDriverRoute state={state} c={c} command={command} />
      )}
      <ShowT11Button state={state} c={c} controls={controls} />
    </>
  );
}

function EnablePassengerButton({ command }: { command: CommandFn }) {
  return (
    <button
      className="primary full"
      onClick={() =>
        command({ type: 'passengerSchedule', enabled: true, interval: 900 })
      }
    >
      Personenzug T 11 einsetzen
    </button>
  );
}

export function PassengerPanel({ state, command, controls }: PanelProps) {
  const p = state.passenger;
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
        <EnablePassengerButton command={command} />
      ) : (
        <ActivePassenger {...{ state, command, controls, p }} />
      )}
      <p className="subtle">
        Zugfahrten beachten Haupt- und Gleissperrsignale. Im manuellen Stellwerk
        stellst du Weichen und Signale. Nach Freigabe fährt der Lokführer
        automatisch weiter. Ein belegter Fahrweg bleibt gesperrt.
      </p>
    </div>
  );
}
