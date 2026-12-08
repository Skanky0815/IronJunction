import { useState } from 'react';
import type { Command, GameState, ServiceId } from '../../shared/types';
import { classesFor } from '../../simulation/locomotive-classes';
import { locomotiveChangeAllowed } from '../../simulation/locomotive-assignment';
import { serviceLines } from '../../simulation/train-services';

const serviceTitle = {
  passenger: 'Personenzüge',
  freight: 'Übergaben',
  express: 'D-Züge',
  rapid: 'S-Züge',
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

const CHANGE_HINT =
  'Lokwechsel zwischen zwei Fahrten außerhalb der Betriebsstelle.';

export function AssignedLocomotive({
  state,
  command,
  service,
}: {
  state: GameState;
  command: (c: Command) => void;
  service: ServiceId;
}) {
  const current = state.vehicles[state[service]!.locomotiveId].model;
  const [model, setModel] = useState(current);
  const allowed = locomotiveChangeAllowed(state, service);
  const submit = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    command({ type: 'assignLocomotive', service, model });
  };
  return (
    <form className="locomotive-form" onSubmit={submit}>
      <LocomotiveSelect service={service} value={model} onChange={setModel} />
      <button
        type="submit"
        className="secondary"
        disabled={!allowed || model === current}
      >
        Lok übernehmen
      </button>
      {!allowed && <small className="subtle">{CHANGE_HINT}</small>}
    </form>
  );
}
