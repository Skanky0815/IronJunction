import { costFields } from './prices';
import type {
  GameState,
  ServiceId,
  ThroughServiceId,
  Vehicle,
} from '../shared/types';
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
  category: TrainCategory;
  numberBase: number;
  runIn: { west: number; east: number };
  ends: { west: string; east: string };
  dwell: number | null;
  owner: string;
  destination: string;
  locomotive: LocomotiveAssignment;
};

export const serviceLines = {
  passenger: {
    category: 'P',
    numberBase: 800,
    runIn: { west: 300, east: 150 },
    ends: { west: 'west', east: 'east' },
    dwell: 120,
    owner: 'Personenverkehr',
    destination: 'Falkenried',
    locomotive: {
      id: 't11-01',
      model: 'Preußische T 11',
      number: 'T 11 · 7510',
    },
  },
  freight: {
    category: 'Üb',
    numberBase: 44000,
    runIn: { west: 300, east: 300 },
    ends: { west: 'west', east: 'east' },
    dwell: null,
    owner: 'Streckendienst Lindenau',
    destination: 'Falkenried · Übergabe III',
    locomotive: {
      id: 'g8-01',
      model: 'Preußische G 8.1',
      number: 'G 8.1 · 5159',
    },
  },
  express: {
    category: 'D',
    numberBase: 100,
    runIn: { west: 240, east: 240 },
    ends: { west: 'west', east: 'east' },
    dwell: 180,
    owner: 'Schnellzugdienst',
    destination: 'Westhafen ↔ Lindenau · Halt in Falkenried',
    locomotive: {
      id: 'p8-01',
      model: 'Preußische P 8',
      number: 'P 8 · 2424',
    },
  },
  rapid: {
    category: 'S',
    numberBase: 10,
    runIn: { west: 220, east: 220 },
    ends: { west: 'west', east: 'east' },
    dwell: 0,
    owner: 'Schnellzugdienst',
    destination: 'Westhafen ↔ Lindenau · ohne Halt',
    locomotive: {
      id: 's9-01',
      model: 'Preußische S 9',
      number: 'S 9 · 908',
    },
  },
  goods: {
    category: 'Dg',
    numberBase: 6700,
    runIn: { west: 360, east: 360 },
    ends: { west: 'west', east: 'east' },
    dwell: 0,
    owner: 'Durchgangsgüterverkehr',
    destination: 'Westhafen ↔ Lindenau · ohne Halt',
    locomotive: {
      id: 'g8-02',
      model: 'Preußische G 8.1',
      number: 'G 8.1 · 5160',
    },
  },
  special: {
    category: 'Msdz',
    numberBase: 30100,
    runIn: { west: 300, east: 300 },
    ends: { west: 'west', east: 'east' },
    dwell: 0,
    owner: 'Militärverwaltung',
    destination: 'Westhafen ↔ Lindenau · ohne Halt',
    locomotive: {
      id: 'g10-90',
      model: 'Preußische G 10',
      number: 'G 10 · 5490',
    },
  },
} satisfies Record<ServiceId, ServiceLine>;

export const THROUGH_SERVICES: ThroughServiceId[] = [
  'express',
  'rapid',
  'goods',
  'special',
];
export const REGULAR_SERVICES = [
  'passenger',
  'counterPassenger',
  ...THROUGH_SERVICES,
] as const;
export const SERVICES: ServiceId[] = [
  'passenger',
  'freight',
  ...THROUGH_SERVICES,
];
export const SERVICE_NAMES: Record<ServiceId, string> = {
  passenger: 'Personenzug',
  freight: 'Übergabezug',
  express: 'Schnellzug (D)',
  rapid: 'Schnellzug (S)',
  goods: 'Durchgangsgüterzug',
  special: 'Militärsonderzug',
};

function approvedClass(line: ServiceLine, assignment: LocomotiveAssignment) {
  const c = locomotiveClass(assignment.model);
  if (
    !c ||
    c.tractiveEffort === null ||
    !locomotiveAllowed({ kind: 'locomotive', ...c }, line.category)
  )
    throw Error(
      `${c?.short ?? assignment.model} ist für ${line.category}-Leistungen nicht freigegeben.`,
    );
  return { ...c, tractiveEffort: c.tractiveEffort };
}

export function serviceLocomotive(
  base: Record<string, Vehicle>,
  line: ServiceLine,
  assignment: LocomotiveAssignment = line.locomotive,
): Vehicle {
  if (
    line.category === 'Msdz' &&
    assignment.model !== serviceLines.special.locomotive.model
  )
    throw Error('Der Militärsonderzug fährt nur mit G 10.');
  return buildLocomotive(base, line, assignment);
}

function buildLocomotive(
  base: Record<string, Vehicle>,
  line: ServiceLine,
  assignment: LocomotiveAssignment,
): Vehicle {
  const c = approvedClass(line, assignment);
  return {
    ...base['lok-01'],
    id: assignment.id,
    facing: 1,
    number: assignment.number,
    model: c.model,
    administration: c.administration,
    length: c.length,
    weight: c.weight,
    ...costFields(c.model, 'locomotive'),
    power: c.power,
    tractiveEffort: c.tractiveEffort,
    maxSpeed: c.maxSpeed,
    fuel: c.fuel,
    water: c.water,
    sand: c.sand,
    owner: line.owner,
    destination: line.destination,
    orderId: null,
  };
}

export function assignedLocomotive(
  s: GameState,
  base: Record<string, Vehicle>,
  id: unknown,
  line: ServiceLine,
) {
  const v = typeof id === 'string' ? s.vehicles?.[id] : undefined;
  if (!v || !locomotiveAllowed(v, line.category))
    throw Error('Ungültige Lokzuordnung.');
  return buildLocomotive(base, line, {
    id: v.id,
    model: v.model,
    number: v.number,
  });
}

export function serviceLocomotiveShort(s: GameState, service: ServiceId) {
  const id = s[service]?.locomotiveId;
  return locomotiveShort(
    id ? s.vehicles[id] : serviceLines[service].locomotive,
  );
}

export function serviceTrain(s: GameState, service: ServiceId) {
  const id = s[service]?.consistId;
  return s.consists.find((c) => c.id === id)?.train;
}
