import type { GameState, Commodity } from '../../src/shared/types';
import { applyCommand } from '../../src/simulation/engine';
import { assignableWagons } from '../../src/simulation/wagon-assignment';
import { unassigned } from '../../src/simulation/economy-assign';

export function assignLoad(
  s: GameState,
  vehicleId: string,
  from: string,
  to: string,
  commodity?: Commodity,
) {
  const t = s.economy.transports.find(
    (t) =>
      t.from === from &&
      t.to === to &&
      (!commodity || t.commodity === commodity) &&
      unassigned(t) > 0,
  )!;
  const { capacity } = assignableWagons(s, t).find(
    (w) => w.vehicle.id === vehicleId,
  )!;
  applyCommand(s, {
    type: 'assignTransportWagon',
    vehicleId,
    transportId: t.id,
    amount: Math.min(capacity, unassigned(t)),
  });
  if (
    !s.orders.some((o) => o.vehicleId === vehicleId && o.transportId === t.id)
  )
    throw Error(s.events.at(-1)?.message);
}
