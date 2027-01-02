import type { Commodity, IndustryId, LoadingSite } from '../shared/types';
export type Hours = [number, number][];
export type StoreConfig = {
  tradeOutlet?: boolean;
  commodity: Commodity;
  role: 'input' | 'output';
  capacity: number;
  initial: number;
  minimum: number;
  target: number;
};
export type RecipeConfig = {
  name: string;
  inputs: { commodity: Commodity; amount: number }[];
  outputs: { commodity: Commodity; amount: number }[];
  duration: number;
};
export type IndustryConfig = {
  id: IndustryId;
  recipient?: string;
  existingLoads?: Partial<Record<Commodity, Partial<Record<string, number>>>>;
  contact?: import('../shared/characters').CharacterId;
  name: string;
  external: boolean;
  openDemand?: boolean;
  regionalOnly?: boolean;
  regionalStores?: Partial<Record<Commodity, IndustryId>>;
  siding: LoadingSite | null;
  loadingSide?: -1 | 1;
  tracks?: Partial<
    Record<LoadingSite, { name: string; side: -1 | 1; goods: Commodity[] }>
  >;
  loadingFacility?: {
    operations: ('load' | 'unload')[];
    requiresLocomotive: boolean;
    handling: 'zone' | 'quarry';
  };
  stores: StoreConfig[];
  recipes: RecipeConfig[];
  secondsPerTonne?: Partial<Record<Commodity, number>>;
  hours: Hours;
  loading: Hours;
  produceBeforeStart?: boolean;
  reportShiftStart?: boolean;
  unloadGangs?: number;
  workGangs?: number;
  collectionTrack?: string;
  report?: 'loading' | 'receiving' | 'coal' | 'ramp' | 'logs';
};
export type IndustryRole = 'Produzent' | 'Verarbeiter' | 'Verbraucher';
