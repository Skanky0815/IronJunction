import { transferSet, type TransferFleet } from '../levels/stock';
import { levelStock } from '../levels/catalog';
import type { FreightWagonSpec, Vehicle, GameState } from '../shared/types';
import { wagonClasses } from './wagon-classes';
import { wagonVehicle, loadKind } from './wagon-vehicles';
import { initialWagonFacing } from './vehicle-orientation';
import { standardVariant } from './vehicle-variants';
import { finishedWagon } from './finished-vehicles';

export const FREIGHT_BAGGAGE = transferSet.baggage.id;
export const FREIGHT_OWNER = transferSet.owner;
export const MAX_FREIGHT_WAGONS = transferSet.maxWagons;
export function transferFleet(s: GameState): TransferFleet {
  const plan = levelStock(s).transfer;
  if (!plan) throw Error('Keine Übergabeflotte im Level.');
  return plan;
}
export function freightVanId(s: GameState) {
  return transferFleet(s).baggage.id;
}
export function freightBaggage(s: GameState): Vehicle {
  const { baggage, owner } = transferFleet(s);
  const { model, ...identity } = baggage;
  const c = wagonClasses.find((c) => c.key === model);
  if (!c) throw Error('Unbekannter Übergabe-Pw.');
  return { ...wagonVehicle(c, { ...identity, owner }), facing: -1 };
}
export function visitingWagonId(
  visit: number,
  slot: number,
  plan: TransferFleet,
) {
  return `${plan.prefix}${visit === 1 ? '' : '-' + visit}-wagen-${slot}`;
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
  seed: number,
  plan: TransferFleet,
): Vehicle {
  const c = freightWagonClass(spec);
  const id = visitingWagonId(visit, slot, plan);
  return {
    ...wagonVehicle(
      c,
      {
        id,
        number: `${c.mark} ${plan.serial + (visit - 1) * 100 + slot}`,
        owner: plan.owner,
      },
      { ...standardVariant, brakeCab: spec.brakeCab },
    ),
    kind: loadKind(c),
    facing: initialWagonFacing(id, seed),
  };
}

export function visitingFleet(
  s: GameState,
  specs: FreightWagonSpec[],
  visit = 1,
): Record<string, Vehicle> {
  const plan = transferFleet(s);
  const seed = s.seed;
  if (!Array.isArray(specs) || specs.length > plan.maxWagons)
    throw Error('Ungültige Wagenliste im Übergabezug.');
  return Object.fromEntries(
    specs.map((spec, i) => {
      const v = visitingWagon(spec, visit, i + 1, seed, plan);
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

export function fleetForVisit(s: GameState, visit: number) {
  return visitingFleet(s, freightSpecsAt(s, visit), visit);
}
