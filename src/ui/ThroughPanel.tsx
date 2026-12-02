import { useState } from 'react';
import type {
  Command,
  GameState,
  ThroughServiceId,
  ThroughTraffic,
} from '../shared/types';
import { throughLabels, throughNames } from '../simulation/through';
import { trainLabel } from '../simulation/train-numbers';
import {
  serviceLines,
  serviceLocomotiveShort,
  serviceTrain,
} from '../simulation/train-services';
import { locomotiveShort } from '../simulation/locomotive-classes';
import {
  AssignedLocomotive,
  LocomotiveSelect,
} from './timetable/LocomotiveChoice';

type CommandFn = (c: Command) => void;
type ServiceProps = {
  state: GameState;
  service: ThroughServiceId;
  command: CommandFn;
};
const INTERVALS = [900, 1800, 3600, 7200];

function schedule(
  service: ThroughServiceId,
  t: ThroughTraffic,
  change: Partial<Pick<ThroughTraffic, 'enabled' | 'interval'>>,
): Command {
  return {
    type: 'throughSchedule',
    service,
    enabled: change.enabled ?? t.enabled,
    interval: change.interval ?? t.interval,
  };
}

type ControlProps = Omit<ServiceProps, 'state'> & { t: ThroughTraffic };

function ThroughEnabled({ service, t, command }: ControlProps) {
  return (
    <label>
      <input
        type="checkbox"
        checked={t.enabled}
        onChange={(e) =>
          command(schedule(service, t, { enabled: e.target.checked }))
        }
      />{' '}
      Wiederkehrende Fahrten
    </label>
  );
}

function ThroughControls({ service, t, command }: ControlProps) {
  return (
    <>
      <ThroughEnabled service={service} t={t} command={command} />
      <label>
        Takt{' '}
        <select
          aria-label={`Takt ${throughNames[service]}`}
          value={t.interval}
          onChange={(e) =>
            command(schedule(service, t, { interval: Number(e.target.value) }))
          }
        >
          {INTERVALS.map((value) => (
            <option key={value} value={value}>
              {value / 60} Betriebsminuten
            </option>
          ))}
        </select>
      </label>
    </>
  );
}

function detail(state: GameState, t: ThroughTraffic) {
  if (t.waitReason) return t.waitReason;
  const to = t.direction === 'westbound' ? 'Nach Westhafen' : 'Nach Lindenau';
  if (!t.siding) return to;
  return `${to} · Überholgleis ${state.network.edges[t.siding].name}`;
}

function ThroughStatus({ state, service }: Omit<ServiceProps, 'command'>) {
  const t = state[service]!;
  const train = trainLabel(serviceTrain(state, service));
  return (
    <div className="order-status" role="status">
      <span>
        <b>
          {train && `${train} · `}
          {throughLabels[t.phase]}
        </b>
        <small>{detail(state, t)}</small>
      </span>
    </div>
  );
}

function ActiveThrough({ state, service, command }: ServiceProps) {
  const t = state[service]!;
  return (
    <>
      <section className="traffic-schedule">
        <AssignedLocomotive state={state} command={command} service={service} />
        <ThroughControls service={service} t={t} command={command} />
        <p>
          Fahrt {t.visit} · {t.completedVisits} abgeschlossen
          {service === 'goods' && ` · ${t.overtakes} Überholungen`}
          <br />
          Nächster Termin: {Math.ceil(Math.max(0, t.nextDue - state.time))} s
        </p>
      </section>
      <ThroughStatus state={state} service={service} />
    </>
  );
}

function EnableThrough({ service, command }: Omit<ServiceProps, 'state'>) {
  const [model, setModel] = useState(serviceLines[service].locomotive.model);
  return (
    <>
      <section className="traffic-schedule">
        <LocomotiveSelect service={service} value={model} onChange={setModel} />
      </section>
      <button
        className="primary full"
        onClick={() =>
          command({
            type: 'throughSchedule',
            service,
            enabled: true,
            interval: 1800,
            locomotiveModel: model,
          })
        }
      >
        {throughNames[service]} {locomotiveShort({ model })} einsetzen
      </button>
    </>
  );
}

function ThroughService(props: ServiceProps) {
  const { state, service } = props;
  const line = serviceLines[service];
  return (
    <section
      className="through-service"
      aria-label={`${throughNames[service]} (${line.category})`}
    >
      <h3>
        {throughNames[service]} ({line.category}) mit{' '}
        {serviceLocomotiveShort(state, service)}
      </h3>
      {state[service] ? (
        <ActiveThrough {...props} />
      ) : (
        <EnableThrough service={service} command={props.command} />
      )}
    </section>
  );
}

export function ThroughPanel({
  state,
  command,
}: {
  state: GameState;
  command: CommandFn;
}) {
  return (
    <div className="panel-content">
      <span className="type-pill">DURCHGANGSVERKEHR · OHNE HALT</span>
      <h2>Durchfahrende Züge</h2>
      <p className="panel-description">
        Schnellzüge und Durchgangsgüterzüge fahren ohne Halt durch Falkenried.
        Naht ein Schnellzug, fährt der Güterzug in ein freies Gleis der
        Gleisharfe und wartet dort, bis er überholt wurde.
      </p>
      <ThroughService state={state} service="express" command={command} />
      <ThroughService state={state} service="goods" command={command} />
      <p className="subtle">
        Durchfahrten brauchen Fahrt zeigende Einfahr-, Ausfahr- und
        Blocksignale. Im manuellen Stellwerk stellst du die Fahrstraßen. Steht
        kein Überholgleis frei, fährt der Güterzug über Gleis 1 und der
        Schnellzug folgt ihm.
      </p>
    </div>
  );
}
