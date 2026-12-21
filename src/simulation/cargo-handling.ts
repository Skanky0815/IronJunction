import type { CargoOrder, Commodity } from '../shared/types';

type Rate = { base: number; perTonne: number };
type Operation = CargoOrder['operation'];

const MINUTE = 60;

export const CARGO_HANDLING: Partial<
  Record<Commodity, Partial<Record<Operation, Rate>>>
> = {
  Rundholz: { unload: { base: 10 * MINUTE, perTonne: 3.5 * MINUTE } },
  Kohle: { unload: { base: 10 * MINUTE, perTonne: 4 * MINUTE } },
  Schnittholz: { load: { base: 6 * MINUTE, perTonne: 5 * MINUTE } },
  Stückgut: {
    load: { base: 10 * MINUTE, perTonne: 7.5 * MINUTE },
    unload: { base: 10 * MINUTE, perTonne: 7.5 * MINUTE },
  },
  Bier: {
    load: { base: 6 * MINUTE, perTonne: 6 * MINUTE },
    unload: { base: 6 * MINUTE, perTonne: 6 * MINUTE },
  },
  Seefisch: { unload: { base: 6 * MINUTE, perTonne: 6 * MINUTE } },
  Expressgut: {
    load: { base: 6 * MINUTE, perTonne: 6 * MINUTE },
    unload: { base: 6 * MINUTE, perTonne: 6 * MINUTE },
  },
  Post: {
    load: { base: 5 * MINUTE, perTonne: 6 * MINUTE },
    unload: { base: 5 * MINUTE, perTonne: 6 * MINUTE },
  },
};

export function handlingDuration(
  o: Pick<CargoOrder, 'commodity' | 'amount' | 'operation'>,
) {
  const rate = CARGO_HANDLING[o.commodity]?.[o.operation];
  return rate ? Math.round(rate.base + rate.perTonne * o.amount) : null;
}
