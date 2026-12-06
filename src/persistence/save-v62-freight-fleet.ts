import { savedExpressBaggage } from './save-v62-express-fleet';
import type { GameState, ThroughServiceId, Vehicle } from '../shared/types';
import { throughFleet } from '../simulation/through-fleet';
import { standardVariant } from '../simulation/vehicle-variants';
import { wagonClasses } from '../simulation/wagon-classes';
import { wagonVehicle } from '../simulation/wagon-vehicles';
import { visitingFleet } from '../simulation/world';

type LegacyDgSlot = [slot: number, mark: string, brakeCab: boolean];

const legacyDgSlots: LegacyDgSlot[] = [
  [4, 'Omk', true],
  [5, 'Omk', false],
  [12, 'Omk', false],
  [14, 'Omk', true],
  [17, 'Sml (Ru)', false],
];

function legacyDgWagon([slot, mark, brakeCab]: LegacyDgSlot) {
  const wagonClass = wagonClasses.find((c) => c.mark === mark)!;
  return wagonVehicle(
    wagonClass,
    {
      id: `dg-wagen-${slot}`,
      number: `K.P.E.V. ${mark} ${61300 + slot}`,
      owner: 'Durchgangsgüterverkehr',
    },
    { ...standardVariant, brakeCab },
  );
}

function isLegacyGroup(s: GameState, wagons: Vehicle[]) {
  return wagons.every((legacy) => {
    const saved = s.vehicles?.[legacy.id];
    return saved?.model === legacy.model && saved.length === legacy.length;
  });
}

function withLegacyGroup(
  s: GameState,
  current: Record<string, Vehicle>,
  legacy: Vehicle[],
) {
  if (isLegacyGroup(s, legacy))
    for (const wagon of legacy) current[wagon.id] = wagon;
  return current;
}

export function savedThroughFleet(s: GameState, service: ThroughServiceId) {
  const current = throughFleet(service);
  if (service === 'express') return savedExpressBaggage(s, current);
  return service === 'goods'
    ? withLegacyGroup(s, current, legacyDgSlots.map(legacyDgWagon))
    : current;
}

export function savedVisitingFleet(
  s: GameState,
  base: Record<string, Vehicle>,
  visit: number,
) {
  const current = visitingFleet(base, visit);
  if (visit % 2 !== 0) return current;
  const legacy = [2, 3].map((slot) => {
    const id = `zug-${visit}-wagen-${slot}`;
    return { ...base[`wagen-0${slot}`], id };
  });
  return withLegacyGroup(s, current, legacy);
}
