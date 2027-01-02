import type { Vehicle } from '../shared/types';
import { tailAxleAllowance } from './transfer-tail-rule';
import { brakeEquipment, servedBrake } from './freight-brakes';
import { wagonClass } from './wagon-classes';

export type FormationViolation = {
  code: string;
  message: string;
  fine: number;
};
export const FORMATION_FINES = {
  pwg: 100,
  braking: 150,
  distribution: 100,
  tail: 100,
  pushed: 150,
};

export function formationVehicles(vehicles: Vehicle[]) {
  if (vehicles[0]?.kind === 'locomotive') return vehicles;
  const reverse = vehicles.toReversed();
  if (reverse[0]?.kind === 'locomotive') return reverse;
  return vehicles.map((v) => v.id).join('/') <
    reverse.map((v) => v.id).join('/')
    ? vehicles
    : reverse;
}

export function isGuardVan(v: Vehicle) {
  return ['pwg', 'bay243', 'pw', 'pw3', 'mffepw3'].includes(
    wagonClass(v.model)?.key ?? '',
  );
}

export function pwgViolation(vehicles: Vehicle[]): FormationViolation[] {
  if (!vehicles.some((v) => wagonClass(v.model)?.group === 'Güter')) return [];
  const firstWagon = vehicles.findIndex((v) => v.kind !== 'locomotive');
  if (firstWagon > 0 && isGuardVan(vehicles[firstWagon])) return [];
  return [
    {
      code: 'pwg',
      fine: FORMATION_FINES.pwg,
      message: 'Pwg unmittelbar hinter Lok beziehungsweise Tender einreihen.',
    },
  ];
}

export function tailViolation(
  vehicles: Vehicle[],
  brakemen: string[],
  gradient: number,
  speedKmh: number,
): FormationViolation[] {
  const wagons = vehicles.filter((v) => v.kind !== 'locomotive');
  const lastBrake = wagons.findLastIndex((v) => servedBrake(v, brakemen) > 0);
  if (gradient > 5 && lastBrake !== wagons.length - 1)
    return requiredTailBrake();
  const tail = wagons
    .slice(lastBrake + 1)
    .reduce((sum, v) => sum + brakeEquipment(v).axles, 0);
  const brakeAxles =
    lastBrake < 0 ? 0 : brakeEquipment(wagons[lastBrake]).axles;
  const allowed = tailAxleAllowance(brakeAxles, gradient, speedKmh);
  return gradient <= 5 && tail > allowed
    ? [
        {
          code: 'tail',
          fine: FORMATION_FINES.tail,
          message: `Am Zugende folgen ${tail} ungebremste Achsen; höchstens ${allowed} zulässig. Einen besetzten Bremswagen weiter hinten einreihen.`,
        },
      ]
    : [];
}

function requiredTailBrake(): FormationViolation[] {
  return [
    {
      code: 'tail',
      fine: FORMATION_FINES.tail,
      message:
        'Auf dieser Strecke muss der letzte Wagen eine bediente Bremse haben.',
    },
  ];
}
