import type { Command, GameState, ServiceId } from '../../shared/types';
import { classesFor } from '../../simulation/locomotive-classes';
import { locomotiveChangeAllowed } from '../../simulation/locomotive-assignment';
import { serviceLines } from '../../simulation/train-services';

const serviceTitle = {
  passenger: 'Personenzüge',
  freight: 'Übergaben',
  express: 'Schnellzüge',
  goods: 'Durchgangsgüterzüge',
  special: 'Militärsonderzüge',
};

type Props = {
  service: ServiceId;
  value: string;
  disabled?: boolean;
  onChange: (model: string) => void;
};

export function LocomotiveSelect({
  service,
  value,
  disabled,
  onChange,
}: Props) {
  return (
    <label>
      Lok{' '}
      <select
        aria-label={`Lok für ${serviceTitle[service]}`}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
      >
        {classesFor(serviceLines[service].category).map((c) => (
          <option key={c.model} value={c.model}>
            {c.short} · {c.tender ? 'Schlepptender' : 'Tenderlok'} ·{' '}
            {c.maxSpeed} km/h
          </option>
        ))}
      </select>
    </label>
  );
}

export function AssignedLocomotive({
  state,
  command,
  service,
}: {
  state: GameState;
  command: (c: Command) => void;
  service: ServiceId;
}) {
  const t = state[service]!;
  const allowed = locomotiveChangeAllowed(state, service);
  return (
    <>
      <LocomotiveSelect
        service={service}
        value={state.vehicles[t.locomotiveId].model}
        disabled={!allowed}
        onChange={(model) =>
          command({ type: 'assignLocomotive', service, model })
        }
      />
      {!allowed && (
        <small className="subtle">
          Lokwechsel zwischen zwei Fahrten außerhalb der Betriebsstelle.
        </small>
      )}
    </>
  );
}
