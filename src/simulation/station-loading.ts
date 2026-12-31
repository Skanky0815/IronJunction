import { pointLoading } from './point-loading';
import type { CargoStep } from '../shared/shunting-types';
import type { CargoOrder, Consist, GameState } from '../shared/types';
import {
  loadingFacility,
  industryTracks,
  activeIndustries,
  loadingSiding,
} from './industries';
import { cargoReason, loadingTimeReason, syncCargoVehicle } from './cargo';
import { powered, stopped } from './engine-guards';
import { ownVehicle } from './prices';
import { automaticConsist } from './freight';
import { startQuarryLoading } from './quarry-loading';
import { emit } from './engine-events';

export const cargoStep = (step: { kind: string }): step is CargoStep =>
  step.kind === 'load' || step.kind === 'unload';
export { loadingFacility };
export function loadingSites(s: GameState) {
  return activeIndustries(s).flatMap(industryTracks);
}
export function supportsStep(
  s: GameState,
  step: Pick<CargoStep, 'site' | 'kind'>,
) {
  if (
    !s.network.edges[step.site] ||
    !loadingSites(s).some((id) => id === loadingSiding(step.site, s.network))
  )
    return false;
  const facility = loadingFacility(step.site, s);
  return (
    !facility?.requiresLocomotive || facility.operations.includes(step.kind)
  );
}
export function stationOrders(s: GameState, step: CargoStep): CargoOrder[] {
  if (!supportsStep(s, step))
    throw Error(
      'Diese Ladeanlage unterstützt die gewählte Aktion mit Lok nicht.',
    );
  if (
    !Array.isArray(step.orderIds) ||
    !step.orderIds.length ||
    new Set(step.orderIds).size !== step.orderIds.length
  )
    throw Error('Keine eindeutigen Wagenaufträge für den Ladeschritt.');
  return step.orderIds.map((id) => {
    const o = s.orders.find((order) => order.id === id);
    if (
      !o ||
      o.site !== loadingSiding(step.site, s.network) ||
      o.operation !== step.kind ||
      o.phase === 'collected'
    )
      throw Error('Wagenauftrag passt nicht mehr zur Ladeanlage oder Aktion.');
    return o;
  });
}
export function stationConsist(s: GameState, c: Consist, orders: CargoOrder[]) {
  if (
    automaticConsist(s, c) ||
    !powered(s, c) ||
    !c.vehicleIds.some(
      (id) =>
        s.vehicles[id].kind === 'locomotive' && ownVehicle(s.vehicles[id]),
    )
  )
    throw Error('Eigene Lok für die Ladeanlage auswählen.');
  if (!orders.every((o) => c.vehicleIds.includes(o.vehicleId)))
    throw Error(
      'Die vorgesehenen Ladewagen müssen an dieser Lok angekuppelt sein.',
    );
}
export function startStationCargo(
  s: GameState,
  command: { consistId: string; step: CargoStep },
) {
  const c = s.consists.find((c) => c.id === command.consistId);
  if (!c) throw Error('Lokomotive auswählen.');
  const orders = stationOrders(s, command.step);
  stationConsist(s, c, orders);
  stopped(s, c);
  if (c.movementMode !== 'shunt')
    throw Error('Ladeanlage als Rangierfahrt bedienen.');
  c.stopReason = 'destination';
  const pending = orders.filter((o) => o.phase !== 'ready');
  if (!pending.length) return;
  if (pending.some((o) => pointLoading(s, o)))
    return startQuarryLoading(
      s,
      c,
      pending.map((o) => o.id),
    );
  const reason = pending
    .map((o) => cargoReason(s, o) ?? loadingTimeReason(s, o))
    .find(Boolean);
  if (reason) throw Error(reason);
  for (const o of pending) o.phase = 'working';
  c.status = command.step.kind === 'load' ? 'Beladen' : 'Entladen';
  emit(s, `${c.status} für ${pending.length} Wagen begonnen.`);
}
export function stopShuntingCargo(s: GameState, c: Consist) {
  const plan = s.shunting.find(
    (o) => o.status === 'running' && c.vehicleIds.includes(o.locomotiveId),
  );
  const step = plan?.steps[plan.current];
  if (!step || !cargoStep(step)) return;
  for (const o of s.orders.filter(
    (o) => step.orderIds.includes(o.id) && o.phase === 'working',
  )) {
    o.phase = 'pending';
    syncCargoVehicle(s.vehicles[o.vehicleId], o, s);
  }
}
