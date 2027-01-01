import type { Origin } from './objects';
import type {
  Commodity,
  IndustryId,
  Point,
  LoadingSite,
} from '../shared/types';

export type StockSource = { site: IndustryId; goods: readonly Commodity[] };
export function source(
  site: IndustryId,
  ...goods: [Commodity, ...Commodity[]]
): StockSource {
  return { site, goods };
}

export type StockSlot = Point & { z: number; angle?: number };
export type StockDisplay = {
  id: string;
  building?: string;
} & (
  | {
      model: 'mill';
      building: string;
      logTrack: LoadingSite;
      sources: [logs: StockSource, boards: StockSource];
    }
  | {
      model: 'ramp';
      sources: readonly (StockSource & {
        slot: 'logs' | 'freight' | 'potatoes' | 'grain' | 'coal' | 'bricks';
      })[];
    }
  | { model: 'gravel'; sources: [StockSource] }
  | { model: 'supplies' | 'shed'; building: string; sources: [StockSource] }
  | {
      model: 'piles';
      sources: [StockSource];
      material:
        'boxes' | 'boards' | 'casks' | 'coal' | 'sacks' | 'fish' | 'mound';
      origin: Origin;
      slots: StockSlot[];
    }
);
