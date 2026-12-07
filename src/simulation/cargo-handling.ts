import type { CargoOrder, Commodity } from '../shared/types';

type Rate = { base: number; perTonne: number };
type Operation = CargoOrder['operation'];

const MINUTE = 60;

export const CARGO_HANDLING: Partial<
  Record<Commodity, Partial<Record<Operation, Rate>>>
> = {
  Rundholz: { unload: { base: 10 * MINUTE, perTonne: MINUTE } },
  Schnittholz: { load: { base: 6 * MINUTE, perTonne: 40 } },
  Stückgut: {
    load: { base: 4 * MINUTE, perTonne: 30 },
    unload: { base: 4 * MINUTE, perTonne: 30 },
  },
};

export function handlingDuration(
  o: Pick<CargoOrder, 'commodity' | 'amount' | 'operation'>,
) {
  const rate = CARGO_HANDLING[o.commodity]?.[o.operation];
  return rate ? Math.round(rate.base + rate.perTonne * o.amount) : null;
}
