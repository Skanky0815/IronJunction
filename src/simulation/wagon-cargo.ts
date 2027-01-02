import type { Commodity } from '../shared/types';
import type { CargoSpec } from './wagon-classes';

export function freightLoad(
  commodity: Commodity,
  amount: number,
  minutesPerTonne: number,
): CargoSpec {
  return {
    commodity,
    amount,
    duration: Math.round(amount * minutesPerTonne * 60),
  };
}

export function coveredFreight(
  amount: number,
  duration: number,
  empties: number,
  grain = 12,
): CargoSpec[] {
  return [
    { commodity: 'Stückgut', amount, duration },
    freightLoad('Kartoffeln', 12, 1),
    freightLoad('Getreidesäcke', grain, 1),
    freightLoad('Malz', 12, 6),
    freightLoad('Mehl', 12, 6),
    freightLoad('Zucker', 12, 6),
    freightLoad('Salz', 12, 6),
    freightLoad('Konserven', amount, 7.5),
    freightLoad('Weißblech', 12, 7.5),
    freightLoad('Leere Fässer', empties, 7.5),
    freightLoad('Leere Stückgutkisten', empties, 7.5),
  ];
}

export function mineralFreight(
  amount: number,
  gravelSeconds: number,
  coalSeconds: number,
): CargoSpec[] {
  return [
    { commodity: 'Schotter', amount, duration: gravelSeconds },
    { commodity: 'Kohle', amount, duration: coalSeconds },
    freightLoad('Eisenerz', amount, 4),
    freightLoad('Kalkstein', amount, 4),
  ];
}

export function highSideFreight(): CargoSpec[] {
  return [
    ...mineralFreight(20, 120, 180),
    freightLoad('Zuckerrüben', 20, 4),
    freightLoad('Rübenschnitzel', 15, 4),
    freightLoad('Ton', 20, 4),
  ];
}

export function stakeFreight(): CargoSpec[] {
  return [
    { commodity: 'Rundholz', amount: 14, duration: 150 },
    { commodity: 'Schnittholz', amount: 14, duration: 150 },
    freightLoad('Größere Fahrzeuge', 14, 10),
    freightLoad('Maschinen', 14, 10),
    freightLoad('Stahlprofile', 14, 5),
  ];
}
