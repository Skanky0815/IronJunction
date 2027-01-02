import { occupiedPit } from './slag-pit';
import { stopShuntingCargo } from './station-loading';
import { dropShuntPermits } from './shunt-permits';
import {
  startQuarryLoading,
  stopQuarryLoading,
  quarryOrders,
} from './quarry-loading';
import { waitForWorkshop } from './workshop';
import { MAINTENANCE, maintenanceDue } from './maintenance';
import { chargeService } from './settlement';
import { planCoalService } from './coal-service';
import type { Consist, GameState, ServiceKind } from '../shared/types';
import { readyFreight } from './freight';
import { cancellableService, canService, SERVICE_DURATION } from './service';
import { brakingDistance } from './motion';
import { locate } from './track';
import { cancelReservation, holdReservation } from './signalling';
import { emit } from './engine-events';
import { stopped } from './engine-guards';
import { reverseConsist } from './engine-coupling';
import { RETURN_STATUS } from './shunter-uncoupling';
import type { CommandOf } from './engine-command-types';

const SERVICE_STATUS = {
  deslag: 'Entschlacken',
  smokebox: 'Rauchkammerreinigung',
  coal: 'Bekohlung',
  water: 'Wasserfassen',
  sand: 'Besandung',
  repair: 'Reparatur',
} as const;
export const PARK_FOR_CARGO =
  'Wagen in der Ladezone abstellen und die Lok abkuppeln; die Arbeit beginnt nach fünf Minuten von selbst.';
export function startCargoWork(s: GameState, c: Consist) {
  if (quarryOrders(s, c).length) return startQuarryLoading(s, c);
  throw Error(PARK_FOR_CARGO);
}
export function reportFreightReady(s: GameState, c: Consist) {
  readyFreight(s, c);
}
export function setMovementMode(
  s: GameState,
  c: Consist,
  command: CommandOf<'movementMode'>,
) {
  stopped(s, c);
  if (c.movementMode !== command.mode) {
    delete c.journey;
    delete c.signalWait;
    delete c.plan;
  }
  if (!['shunt', 'train'].includes(command.mode))
    throw Error('Ungültige Betriebsart.');
  c.movementMode = command.mode;
  emit(s, `${command.mode === 'shunt' ? 'Rangierfahrt' : 'Zugfahrt'} gewählt.`);
}
export function startService(
  s: GameState,
  c: Consist,
  command: CommandOf<'service'>,
) {
  stopped(s, c);
  const reason = canService(s, c, command.kind);
  if (reason) throw Error(reason);
  if (!Object.hasOwn(SERVICE_DURATION, command.kind))
    throw Error('Unbekannte Versorgung.');
  delete c.signalWait;
  delete c.plan;
  delete c.journey;
  if (command.kind === 'repair' && waitForWorkshop(s, c)) return;
  chargeService(s, c, command.kind);
  c.service = plannedService(s, c, command.kind);
  c.status = SERVICE_STATUS[command.kind];
  const place =
    command.kind === 'deslag'
      ? 'auf ' + occupiedPit(s, c)!.label
      : SERVICE_PLACE[command.kind];
  emit(s, `${c.status} ${place} begonnen.`);
}
function plannedService(
  s: GameState,
  c: Consist,
  kind: ServiceKind,
): NonNullable<Consist['service']> {
  if (kind === 'coal') {
    const coal = planCoalService(s, c);
    return { kind, remaining: coal.duration, coal };
  }
  if (kind === 'repair' && maintenanceDue(s.vehicles[c.vehicleIds[0]]))
    return { kind, remaining: MAINTENANCE.duration, maintenance: true };
  return { kind, remaining: SERVICE_DURATION[kind] };
}
const SERVICE_PLACE = {
  smokebox: 'am Rauchkammerplatz',
  water: 'am Wasserstand',
  sand: 'am Sandturm',
  coal: 'am Bekohlungskran',
  repair: 'am Wartungsstand',
};
function settleStop(s: GameState, c: Consist, continuous: boolean) {
  c.target = null;
  c.acceleration = 0;
  if (continuous) {
    delete c.journey;
    cancelReservation(s, c);
  } else holdReservation(s, c);
}
export function stopConsist(s: GameState, c: Consist) {
  if (c.uncoupling?.nextGoal) {
    delete c.uncoupling.nextGoal;
    c.status = RETURN_STATUS;
    return emit(s, 'Vorgemerktes Fahrziel gelöscht.');
  }
  if (cancellableService(c.service)) delete c.service;
  stopShuntingCargo(s, c);
  stopQuarryLoading(s, c);
  const continuous = !!c.journey;
  delete c.reverseGoal;
  delete c.signalWait;
  delete c.plan;
  delete c.journey;
  if (c.target === null) {
    c.status = 'Fahrauftrag abgebrochen';
    c.stopReason = 'manual';
    return;
  }
  c.target = Math.min(c.target, c.head + brakingDistance(c.speed));
  if (continuous) {
    const end = locate(s.network, c.path, c.target);
    c.journey = { edgeId: end.edgeId, distance: end.distance };
  }
  c.stopReason = 'manual';
  c.status = c.speed > 0 ? 'Betriebsbremsung' : 'Angehalten';
  if (c.speed > 0) return;
  settleStop(s, c, continuous);
  if (c.cab) cancelReservation(s, c);
}
export function reverseDirection(s: GameState, c: Consist) {
  stopped(s, c);
  delete c.signalWait;
  delete c.plan;
  delete c.journey;
  delete c.reverseGoal;
  reverseConsist(s, c);
  dropShuntPermits(s, c.id);
  c.status = 'Richtung gewechselt';
  emit(s, 'Fahrtrichtung gewechselt.');
}
