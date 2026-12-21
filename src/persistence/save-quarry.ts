import { isQuarry } from '../simulation/industries';
import { ownVehicle } from '../simulation/prices';
import type { Consist, GameState } from '../shared/types';
import { shape } from './save-shape';
import {
  underQuarry,
  findQuarrySite,
  quarryOrder,
  QUARRY_OPEN_TIME,
  QUARRY_CLOSE_TIME,
} from '../simulation/quarry-site';

function validQueue(s: GameState, c: Consist) {
  const q = c.quarry!,
    site = quarryOrder(s, c)?.site;
  return (
    !!site &&
    !!findQuarrySite(s.network, site) &&
    q.orderIds.length > 0 &&
    q.orderIds.length <= c.vehicleIds.length &&
    new Set(q.orderIds).size === q.orderIds.length &&
    q.orderIds.every((id) =>
      s.orders.some(
        (o) =>
          o.id === id &&
          o.site === site &&
          isQuarry(s, o.site) &&
          o.operation === 'load' &&
          o.commodity === 'Schotter' &&
          c.vehicleIds.includes(o.vehicleId),
      ),
    ) &&
    Number.isInteger(q.index) &&
    q.index >= 0 &&
    q.index < q.orderIds.length
  );
}
function validateWork(s: GameState, c: Consist) {
  const q = c.quarry!,
    o = s.orders.find((o) => o.id === q.orderIds[q.index])!;
  if (q.phase === 'position') {
    if (o.phase !== 'pending') throw Error('Ungültiger Verlade-Anfahrauftrag.');
    return;
  }
  if (
    c.target !== null ||
    c.speed !== 0 ||
    c.journey ||
    c.service ||
    c.plan ||
    s.reservations.some((r) => r.consistId === c.id) ||
    !underQuarry(s, o.vehicleId, o.site)
  )
    throw Error('Verladung bei aktiver Fahrt oder außerhalb des Auslaufs.');
  if ((q.phase === 'load') !== (o.phase === 'working'))
    throw Error('Schieberzustand widerspricht Ladearbeiten.');
  if (
    q.phase === 'open' &&
    (o.phase !== 'pending' || q.elapsed >= QUARRY_OPEN_TIME)
  )
    throw Error('Ungültige Öffnungsphase.');
  if (
    q.phase === 'close' &&
    (q.elapsed >= QUARRY_CLOSE_TIME || !['pending', 'ready'].includes(o.phase))
  )
    throw Error('Ungültige Schließphase.');
}
export function validateQuarry(s: GameState) {
  const active = s.consists.filter((c) => c.quarry !== undefined);
  const occupied = new Set<string>();
  for (const c of active) {
    if (
      invalidState(c) ||
      !validQueue(s, c) ||
      !c.vehicleIds.some(
        (id) =>
          s.vehicles[id].kind === 'locomotive' && ownVehicle(s.vehicles[id]),
      )
    )
      throw Error('Ungültige Schotterverladung.');
    const site = quarryOrder(s, c)!.site;
    if (occupied.has(site))
      throw Error('Mehrere Verbände an derselben Schotterverladung.');
    occupied.add(site);
    validateWork(s, c);
  }
  validateWorkingOrders(s, active);
}
function validateWorkingOrders(s: GameState, active: Consist[]) {
  for (const o of s.orders.filter(
    (o) => isQuarry(s, o.site) && o.phase === 'working',
  ))
    if (
      !active.some(
        (c) =>
          c.quarry!.phase === 'load' &&
          c.quarry!.orderIds[c.quarry!.index] === o.id,
      )
    )
      throw Error('Schotterauftrag ohne aktive Einzelverladung.');
}

function invalidState(c: Consist) {
  const q = c.quarry!;
  return (
    !shape(q, {
      orderIds: [''],
      index: 0,
      phase: '',
      elapsed: 0,
      stopped: false,
      startReported: false,
      closeGate: 0,
    }) ||
    !['position', 'open', 'load', 'close'].includes(q.phase) ||
    q.elapsed < 0 ||
    q.closeGate < 0 ||
    q.closeGate > 1 ||
    (q.stopped && q.phase !== 'close') ||
    !!c.offstage ||
    c.movementMode !== 'shunt'
  );
}
