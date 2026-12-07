import { useState } from 'react';
import { ownVehicle } from '../../simulation/prices';
import type { AppCtx } from '../app/derive';
import { locomotiveName } from '../app/derive';
import { TransferActions } from './TransferActions';

export function TransferDeparture({ ctx }: { ctx: AppCtx }) {
  const locomotives = Object.values(ctx.state.vehicles).filter(
    (v) => v.kind === 'locomotive' && ownVehicle(v),
  );
  const [id, setId] = useState(ctx.sel.vehicle?.id ?? '');
  const vehicle = locomotives.find((v) => v.id === id) ?? locomotives[0];
  const consist =
    vehicle &&
    ctx.state.consists.find((c) => c.vehicleIds.includes(vehicle.id));
  if (!vehicle || !consist) return null;
  return (
    <section
      className="transfer-departure"
      aria-label="Eigene Übergabe anmelden"
    >
      <label>
        Lok für eigene Übergabe
        <select value={vehicle.id} onChange={(e) => setId(e.target.value)}>
          {locomotives.map((v) => (
            <option key={v.id} value={v.id}>
              {locomotiveName(v)} · {v.number}
            </option>
          ))}
        </select>
      </label>
      <TransferActions ctx={ctx} vehicle={vehicle} consist={consist} />
    </section>
  );
}
