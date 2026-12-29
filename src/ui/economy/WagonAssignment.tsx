import { useState } from 'react';
import type { Command, GameState, TransportOrder } from '../../shared/types';
import { bulkGoods } from '../../simulation/bulk-goods';
import {
  assignableWagons,
  canAssignTransport,
} from '../../simulation/wagon-assignment';
import { wagonLocation } from '../../simulation/wagon-work';
import { TransferSelect } from '../transfers/TransferSelect';
import { tonnes } from './economy-view';
import './wagon-assignment.css';

type Props = {
  state: GameState;
  t: TransportOrder;
  command: (command: Command) => void;
};
type Option = ReturnType<typeof assignableWagons>[number];

export function WagonAssignment(p: Props) {
  if (!canAssignTransport(p.state, p.t)) return null;
  return (
    <details className="wagon-assignment">
      <summary>Wagen zuweisen</summary>
      <AssignmentForm {...p} />
    </details>
  );
}

function useAssignment({ state, t }: Props) {
  const [id, setId] = useState('');
  const [amount, setAmount] = useState('');
  const options = assignableWagons(state, t);
  const selected = options.find((o) => o.vehicle.id === id);
  const max = selected?.capacity ?? 0;
  function choose(vehicleId: string) {
    const next = options.find((o) => o.vehicle.id === vehicleId);
    setId(vehicleId);
    setAmount(next ? String(next.capacity) : '');
  }
  return {
    options,
    max,
    amount,
    setAmount,
    choose,
    id: selected?.vehicle.id ?? '',
  };
}

function AssignmentForm(p: Props) {
  const { options, max, amount, setAmount, choose, id } = useAssignment(p);
  const value = Number(amount);
  const fixed = !id || bulkGoods(p.t.commodity);
  const canConfirm = !!id && value > 0 && value <= max;
  if (!options.length)
    return <p>Kein geeigneter freier Leerwagen im Bahnhof.</p>;
  return (
    <form
      className="wagon-assignment-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (canConfirm)
          p.command({
            type: 'assignTransportWagon',
            transportId: p.t.id,
            vehicleId: id,
            amount: value,
          });
      }}
    >
      <WagonChoice state={p.state} options={options} id={id} choose={choose} />
      <AssignmentAmount {...{ max, amount, setAmount }} disabled={fixed} />
      <button type="submit" className="primary compact" disabled={!canConfirm}>
        Zuweisung bestätigen
      </button>
    </form>
  );
}

function AssignmentAmount({
  max,
  amount,
  setAmount,
  disabled,
}: {
  max: number;
  amount: string;
  setAmount: (n: string) => void;
  disabled: boolean;
}) {
  return (
    <label className="transfer-form-field">
      <span>Höchstmenge in t</span>
      <input
        type="number"
        step="any"
        min={0}
        max={max}
        value={amount}
        disabled={disabled}
        onChange={(e) => setAmount(e.target.value)}
      />
    </label>
  );
}

function WagonChoice({
  state,
  options,
  id,
  choose,
}: {
  state: GameState;
  options: Option[];
  id: string;
  choose: (vehicleId: string) => void;
}) {
  return (
    <label className="transfer-form-field">
      <span>Freier Wagen</span>
      <TransferSelect value={id} onChange={(e) => choose(e.target.value)}>
        <option value="">Wagen auswählen</option>
        {options.map(({ vehicle, consist, capacity }) => (
          <option value={vehicle.id} key={vehicle.id}>
            {vehicle.number} · {wagonLocation(state, consist, vehicle.id)} ·{' '}
            {tonnes(capacity)}
          </option>
        ))}
      </TransferSelect>
    </label>
  );
}
