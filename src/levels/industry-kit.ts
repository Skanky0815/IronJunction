import { PLACES } from './regions/falkenried/places';
import type { Commodity } from '../shared/types';
import type {
  Hours,
  IndustryConfig,
  StoreConfig,
} from '../simulation/industry-config';
export const COAL_STORE_CAPACITY = 20;
export const MIN_LOT = 5;
export const HOUR = 3600;
export const ALL_DAY: Hours = [[0, 24]];

export const store = (
  commodity: Commodity,
  role: StoreConfig['role'],
  [capacity, initial, minimum, target]: number[],
): StoreConfig => ({ commodity, role, capacity, initial, minimum, target });

export const flow = (commodity: Commodity, amount: number) => ({
  commodity,
  amount,
});

export function depotIndustry(initial: number): IndustryConfig {
  return {
    id: 'bw',
    recipient: 'fürs Bw',
    name: 'Bw · Bekohlung',
    external: false,
    siding: 'coal',
    contact: 'maenne-schulze',
    loadingSide: 1,
    stores: [store('Kohle', 'input', [COAL_STORE_CAPACITY, initial, 10, 18])],
    recipes: [],
    hours: ALL_DAY,
    loading: [[10, 15]],
    unloadGangs: 1,
  };
}
export const LINDENAU: IndustryConfig = {
  id: 'lindenau',
  contact: PLACES.lindenau.dispatcher,
  name: 'Lindenau',
  external: true,
  siding: null,
  stores: [
    store('Kohle', 'output', [300, 120, 0, 0]),
    store('Rundholz', 'output', [300, 120, 0, 0]),
    store('Stückgut', 'output', [100, 40, 0, 0]),
    store('Expressgut', 'output', [20, 6, 0, 0]),
    store('Bier', 'input', [30, 0, 0, 0]),
    store('Post', 'output', [40, 12, 0, 0]),
    store('Schotter', 'input', [200, 40, 60, 160]),
  ],
  recipes: [
    {
      name: 'Holzeinschlag',
      inputs: [],
      outputs: [flow('Rundholz', 6)],
      duration: HOUR,
    },
    {
      name: 'Stückgutaufkommen',
      inputs: [],
      outputs: [flow('Stückgut', 2)],
      duration: HOUR,
    },
    {
      name: 'Expressgutaufkommen',
      inputs: [],
      outputs: [flow('Expressgut', 0.5)],
      duration: HOUR,
    },
    {
      name: 'Postaufkommen',
      inputs: [],
      outputs: [flow('Post', 1)],
      duration: HOUR,
    },
    {
      name: 'Bahnbau',
      inputs: [flow('Schotter', 3)],
      outputs: [],
      duration: HOUR,
    },
  ],
  hours: ALL_DAY,
  loading: [[9, 17]],
};
