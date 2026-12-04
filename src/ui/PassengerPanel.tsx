import type {
  Command,
  Consist,
  GameState,
  PassengerTraffic,
} from '../shared/types';
import type { MapControls } from '../rendering/WorldView';
import { vehiclePoses } from '../simulation/track';
import { passengerLabels } from '../simulation/passenger';
import { trainLabel } from '../simulation/train-numbers';
import {
  serviceLines,
  serviceLocomotiveShort,
} from '../simulation/train-services';
import { useState } from 'react';
import { locomotiveShort } from '../simulation/locomotive-classes';
import {
  AssignedLocomotive,
  LocomotiveSelect,
} from './timetable/LocomotiveChoice';
import { ReleaseRoute } from './RouteOperations';
import { useDebug } from './common/debug';
import { clockMinutes } from './app/derive';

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
  const debug = useDebug();
  return (
    <section className="traffic-schedule">
      <AssignedLocomotive state={state} command={command} service="passenger" />
      {debug && <PassengerEnabled p={p} command={command} />}
      {debug && <PassengerInterval p={p} command={command} />}
      <p>
        Fester Takt alle {p.interval / 60} min · nächste Fahrt{' '}
        {clockMinutes(p.nextDue)} Uhr
        <br />
        Fahrt {p.visit} · {p.stops} Bahnsteighalte · {p.completedVisits}{' '}
        abgeschlossen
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

function PassengerStatus({
  state,
  p,
}: {
  state: GameState;
  p: PassengerTraffic;
}) {
  const train = trainLabel(
    state.consists.find((c) => c.id === p.consistId)?.train,
  );
  return (
    <div className="order-status" role="status">
      <span>
        <b>
          {train && `${train} · `}
          {passengerLabels[p.phase]}
        </b>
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
        const pose = vehiclePoses(state).find((p) => p.id === c?.vehicleIds[0]);
        if (pose) controls.current?.focus(pose);
      }}
    >
      {c?.offstage
        ? `${serviceLocomotiveShort(state, 'passenger')} außerhalb · nächste Fahrt`
        : `${serviceLocomotiveShort(state, 'passenger')} anzeigen`}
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
      <PassengerStatus state={state} p={p} />
      {state.interlockingMode === 'manual' && c && (
        <ManualDriverRoute state={state} c={c} command={command} />
      )}
      <ShowT11Button state={state} c={c} controls={controls} />
    </>
  );
}

function EnablePassengerButton({ command }: { command: CommandFn }) {
  const [model, setModel] = useState(serviceLines.passenger.locomotive.model);
  return (
    <>
      <section className="traffic-schedule">
        <LocomotiveSelect
          service="passenger"
          value={model}
          onChange={setModel}
        />
      </section>
      <button
        className="primary full"
        onClick={() =>
          command({
            type: 'passengerSchedule',
            enabled: true,
            interval: 900,
            locomotiveModel: model,
          })
        }
      >
        Personenzug {locomotiveShort({ model })} einsetzen
      </button>
    </>
  );
}

function NoPassengerService({ command }: { command: CommandFn }) {
  return useDebug() ? (
    <EnablePassengerButton command={command} />
  ) : (
    <p className="subtle">
      Personenzüge fahren ab einem neuen Spiel nach festem Fahrplan.
    </p>
  );
}

export function PassengerPanel({ state, command, controls }: PanelProps) {
  const p = state.passenger;
  return (
    <div className="panel-content">
      <span className="type-pill">PERSONENVERKEHR · WESTHAFEN ↔ LINDENAU</span>
      <h2>Personenzug mit {serviceLocomotiveShort(state, 'passenger')}</h2>
      <PassengerDescription />
      {!p ? (
        <NoPassengerService command={command} />
      ) : (
        <ActivePassenger {...{ state, command, controls, p }} />
      )}
      {state.counterPassenger && (
        <CounterPassenger
          {...{ state, command, controls }}
          p={state.counterPassenger}
        />
      )}
      <p className="subtle">
        Zugfahrten beachten Haupt- und Gleissperrsignale. Im manuellen Stellwerk
        stellst du Weichen und Signale. Nach Freigabe fährt der Lokführer
        automatisch weiter. Ein belegter Fahrweg bleibt gesperrt.
      </p>
    </div>
  );
}

function CounterPassenger({
  state,
  command,
  controls,
  p,
}: PanelProps & { p: PassengerTraffic }) {
  const c = state.consists.find((c) => c.id === p.consistId);
  return (
    <section>
      <h3>Kreuzungspersonenzug · Gleis 2</h3>
      <PassengerStatus state={state} p={p} />
      {state.interlockingMode === 'manual' && c && (
        <ManualDriverRoute state={state} c={c} command={command} />
      )}
      <ShowT11Button state={state} c={c} controls={controls} />
    </section>
  );
}

function PassengerDescription() {
  return (
    <p className="panel-description">
      Personenzüge mit einem Pw3 hinter der Lok und vier Abteilwagen halten
      regelmäßig an Gleis 1. Gegen 10:20 und 16:20 Uhr kreuzt ein zweiter
      Personenzug auf Gleis 2. Die Züge warten aufeinander. Nach zwei
      Betriebsminuten für Fahrgastwechsel und Gepäckwechsel fahren sie weiter.
      Züge nach Westhafen tragen gerade, Züge nach Lindenau ungerade Nummern.
    </p>
  );
}
