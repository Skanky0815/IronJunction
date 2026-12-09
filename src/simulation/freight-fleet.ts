import type { FreightWagonSpec, Vehicle, GameState } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle, loadKind } from './wagon-vehicles';
import { initialWagonFacing } from './vehicle-orientation';
import { standardVariant } from './vehicle-variants';
import { finishedWagon } from './finished-vehicles';

export const FREIGHT_BAGGAGE = 'uebergabe-pw';
export const FREIGHT_OWNER = 'Streckendienst Lindenau';
export const MAX_FREIGHT_WAGONS = 32;

export function freightBaggage(): Vehicle {
  const c = wagonClasses.find((c) => c.key === 'pw')!;
  return {
    ...wagonVehicle(c, {
      id: FREIGHT_BAGGAGE,
      number: 'Pw · Halle 4095',
      owner: FREIGHT_OWNER,
    }),
    facing: -1,
  };
}

export function visitingWagonId(visit: number, slot: number) {
  return visit === 1 ? `zug-wagen-${slot}` : `zug-${visit}-wagen-${slot}`;
}

export function freightWagonClass(spec: FreightWagonSpec) {
  const c = wagonClasses.find((c) => c.key === spec?.classKey);
  if (!c?.goods || !finishedWagon(c) || typeof spec.brakeCab !== 'boolean')
    throw Error('Unbekannte Wagenbauart im Übergabezug.');
  return c;
}

export function visitingWagon(
  spec: FreightWagonSpec,
  visit: number,
  slot: number,
  seed = 294691,
): Vehicle {
  const c = freightWagonClass(spec);
  const id = visitingWagonId(visit, slot);
  return {
    ...wagonVehicle(
      c,
      {
        id,
        number: `${c.mark} ${52100 + (visit - 1) * 100 + slot}`,
        owner: FREIGHT_OWNER,
      },
      { ...standardVariant, brakeCab: spec.brakeCab },
    ),
    kind: loadKind(c),
    facing: initialWagonFacing(id, seed),
  };
}

export function visitingFleet(
  specs: FreightWagonSpec[],
  visit = 1,
  seed = 294691,
): Record<string, Vehicle> {
  if (!Array.isArray(specs) || specs.length > MAX_FREIGHT_WAGONS)
    throw Error('Ungültige Wagenliste im Übergabezug.');
  return Object.fromEntries(
    specs.map((spec, i) => {
      const v = visitingWagon(spec, visit, i + 1, seed);
      return [v.id, v];
    }),
  );
}

export function freightSpecsAt(s: GameState, visit: number) {
  const specs =
    s.freight?.visit === visit
      ? s.freight.wagons
      : s.freight?.history.find((h) => h?.visit === visit)?.wagons;
  if (!specs) throw Error('Übergabeumlauf ohne gespeicherte Wagenliste.');
  return specs;
}
