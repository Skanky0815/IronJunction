import { commodityName } from '../shared/commodity-name';
import type { CargoOrder, GameState } from '../shared/types';
import { underQuarry } from './quarry-site';
import { cargoCall } from './cargo-radio';
import { radio } from './radio';

function sameStock(a: CargoOrder, b: CargoOrder) {
  return (
    a.site === b.site &&
    a.commodity === b.commodity &&
    a.operation === b.operation
  );
}

export function quarryWaiting(s: GameState, o: CargoOrder) {
  return s.consists.some((c) => {
    const q = c.quarry;
    if (!q?.startReported || q.stopped || q.orderIds[q.index] !== o.id)
      return false;
    if (q.phase === 'position')
      return (
        !c.journey &&
        c.target === null &&
        c.speed === 0 &&
        underQuarry(s, o.vehicleId, o.site)
      );
    return q.phase === 'open' || q.phase === 'load';
  });
}

export function checkStockWait(
  s: GameState,
  o: CargoOrder,
  active: boolean,
  reason: string | null,
) {
  if (!active) {
    delete o.stockWaitReported;
    return;
  }
  if (!reason || o.stockWaitReported) return;
  const reported = s.orders.some(
    (other) => other.stockWaitReported && sameStock(o, other),
  );
  o.stockWaitReported = true;
  if (reported) return;
  const id = o.operation === 'load' ? 'stock-empty' : 'stock-full';
  radio(
    s,
    cargoCall(s, o, { id, vars: { goods: commodityName(o.commodity) } }),
    reason,
    'warning',
  );
}

export function resumeStockWork(
  s: GameState,
  o: CargoOrder,
  freshUnload: boolean,
) {
  for (const other of s.orders)
    if (sameStock(o, other)) delete other.stockWaitReported;
  if (freshUnload) return;
  const action = o.operation === 'load' ? 'Beladen' : 'Entladen';
  const call = cargoCall(s, o, {
    id: 'stock-resumed',
    vars: { action, goods: commodityName(o.commodity) },
  });
  radio(
    s,
    call,
    `${action} von ${commodityName(o.commodity)} geht weiter.`,
    'success',
  );
}
