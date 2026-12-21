import { THROUGH_SERVICES } from '../shared/services';
export { SERVICES, THROUGH_SERVICES } from '../shared/services';
import { serviceLines } from '../levels/network/service-lines';
import { locomotiveVehicle } from './locomotive-vehicle';
import {
  levelData,
  networkLevel,
  stateLevel,
  levelStock,
} from '../levels/catalog';
import type { GameState, Network, ServiceId, Vehicle } from '../shared/types';
import {
  locomotiveAllowed,
  locomotiveClass,
  locomotiveShort,
} from './locomotive-classes';
import type { TrainCategory } from './train-categories';

export type LocomotiveAssignment = {
  id: string;
  model: string;
  number: string;
};

export type ServiceLine = {
  consistId: string;
  category: TrainCategory;
  fixedModel?: boolean;
  numberBase: number;
  runIn: { west: number; east: number };
  ends: { west: string; east: string };
  dwell: number | null;
  owner: string;
  destination: string;
  locomotive: LocomotiveAssignment;
};

export { serviceLines };
export const REGULAR_SERVICES = [
  'passenger',
  'counterPassenger',
  ...THROUGH_SERVICES,
] as const;
export const SERVICE_NAMES: Record<ServiceId, string> = {
  passenger: 'Personenzug',
  freight: 'Übergabezug',
  express: 'Schnellzug (D)',
  rapid: 'Schnellzug (S)',
  goods: 'Durchgangsgüterzug',
  special: 'Militärsonderzug',
};

export function lineAllowsEngine(
  line: ServiceLine,
  vehicle: Pick<Vehicle, 'kind' | 'model'> | undefined,
) {
  return (
    (!line.fixedModel || vehicle?.model === line.locomotive.model) &&
    locomotiveAllowed(vehicle, line.category)
  );
}

function approvedClass(line: ServiceLine, assignment: LocomotiveAssignment) {
  const c = locomotiveClass(assignment.model);
  if (
    !c ||
    c.tractiveEffort === null ||
    !lineAllowsEngine(line, { kind: 'locomotive', model: c.model })
  )
    throw Error(
      `${c?.short ?? assignment.model} ist für ${line.category}-Leistungen nicht freigegeben.`,
    );
  return { ...c, tractiveEffort: c.tractiveEffort };
}

export function serviceLocomotive(
  _base: Record<string, Vehicle>,
  line: ServiceLine,
  assignment = line.locomotive,
): Vehicle {
  return buildLocomotive(line, assignment, 100);
}
function requireLine(
  level: ReturnType<typeof stateLevel>,
  service: ServiceId,
): ServiceLine {
  const line = level?.stock.lines[service];
  if (!line) throw Error('Keine Linie im Level für ' + service);
  return line;
}
export function networkLine(n: Network, service: ServiceId) {
  return requireLine(
    networkLevel(n) ??
      (n.isolatedServiceLevel && levelData(n.isolatedServiceLevel)),
    service,
  );
}
export function lineFor(s: GameState, service: ServiceId) {
  return requireLine(stateLevel(s), service);
}
export function serviceEngine(
  s: GameState,
  line: ServiceLine,
  assignment = line.locomotive,
): Vehicle {
  return buildLocomotive(line, assignment, levelStock(s).serviceCondition);
}
function buildLocomotive(
  line: ServiceLine,
  assignment: LocomotiveAssignment,
  condition: number,
): Vehicle {
  if (line.fixedModel && assignment.model !== line.locomotive.model)
    throw Error(
      `Diese Leistung fährt nur mit ${locomotiveShort(line.locomotive)}.`,
    );
  const c = approvedClass(line, assignment);
  return {
    ...locomotiveVehicle(c, assignment.id, assignment.number),
    condition,
    owner: line.owner,
    destination: line.destination,
  };
}
export function assignedLocomotive(
  s: GameState,
  _base: Record<string, Vehicle>,
  id: unknown,
  line: ServiceLine,
) {
  const v = typeof id === 'string' ? s.vehicles?.[id] : undefined;
  if (!v || !lineAllowsEngine(line, v)) throw Error('Ungültige Lokzuordnung.');
  return serviceEngine(s, line, { id: v.id, model: v.model, number: v.number });
}
export function serviceLocomotiveShort(s: GameState, service: ServiceId) {
  const id = s[service]?.locomotiveId;
  return locomotiveShort(id ? s.vehicles[id] : lineFor(s, service).locomotive);
}

export function serviceTrain(s: GameState, service: ServiceId) {
  const id = s[service]?.consistId;
  return s.consists.find((c) => c.id === id)?.train;
}
