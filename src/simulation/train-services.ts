import type { GameState, Vehicle } from '../shared/types';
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
    dwell: 60,
    owner: 'Personenverkehr',
    destination: 'Falkenried',
    locomotive: {
      id: 't11-01',
      model: 'Preußische T 11',
      number: 'K.P.E.V. T 11 · 7510',
    },
  },
  freight: {
    category: 'Üb',
    numberBase: 44000,
    runIn: { west: 300, east: 300 },
    dwell: null,
    owner: 'Streckendienst Lindenau',
    destination: 'Falkenried · Übergabe III',
    locomotive: {
      id: 'g8-01',
      model: 'Preußische G 8.1',
      number: 'K.P.E.V. G 8.1 · 5159',
    },
  },
} satisfies Record<'passenger' | 'freight', ServiceLine>;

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
  const c = approvedClass(line, assignment);
  return {
    ...base['lok-01'],
    id: assignment.id,
    facing: 1,
    number: assignment.number,
    model: c.model,
    length: c.length,
    weight: c.weight,
    power: c.power,
    tractiveEffort: c.tractiveEffort,
    maxSpeed: c.maxSpeed,
    fuel: c.fuel,
    water: c.water,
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
  return serviceLocomotive(base, line, {
    id: v.id,
    model: v.model,
    number: v.number,
  });
}

export function serviceLocomotiveShort(
  s: GameState,
  service: 'passenger' | 'freight',
) {
  const id = s[service]?.locomotiveId;
  return locomotiveShort(
    id ? s.vehicles[id] : serviceLines[service].locomotive,
  );
}

export function serviceTrain(s: GameState, service: 'passenger' | 'freight') {
  const id = s[service]?.consistId;
  return s.consists.find((c) => c.id === id)?.train;
}
