import { mound } from './bulk-unloading';
import { fishBasket } from './fish-basket';
import { freightSacks } from './freight-sacks';
import type { Network } from '../shared/types';
import type { StockDisplay, StockSlot } from '../levels/stock-displays';
import {
  placeAssembly,
  point,
  transform,
  type Part,
  type PlacedPart,
} from './modular/assembly';
import { resolveLocation } from './object-placement';
import { timberStack, cooperage } from './westhafen-freight';
import { westhafenCargoParts } from './westhafen-loading-model';
import { coalHeap } from './westhafen-coal';
import { shownShare, STOCK_STEPS } from './stock-levels';
type Piles = Extract<StockDisplay, { model: 'piles' }>;

function pileModel(material: Piles['material'], step: number): Part[] {
  switch (material) {
    case 'coal':
      return [
        { id: 'heap', origin: point(), shapes: coalHeap(step / STOCK_STEPS) },
      ];
    case 'sacks':
      return Array.from({ length: step * 2 }, (_, i) => ({
        id: 'sacks' + i,
        origin: point((i % 4) * 0.95, Math.floor(i / 4) * 0.68),
        shapes: freightSacks(0, 0, 0, 'potatoes', 3),
      }));
    case 'fish':
      return Array.from({ length: step * 2 }, (_, i) =>
        fishBasket('fish' + i, point((i % 4) * 0.96, Math.floor(i / 4) * 0.86)),
      );
    case 'mound':
      return [{ id: 'mound', origin: point(), shapes: yardCoal(step) }];
    case 'boards':
      return timberStack();
    case 'casks':
      return cooperage();
    case 'boxes':
      return westhafenCargoParts();
  }
}

function anchor(network: Network, origin: Piles['origin'], slot: StockSlot) {
  const p = resolveLocation(network, { ...slot, origin });
  return p && { position: point(p.x, p.y, slot.z), angle: p.angle };
}
export function pileParts(
  network: Network,
  display: Piles,
  step: number,
): PlacedPart[] {
  if (!step) return [];
  const slots =
    display.material === 'coal'
      ? display.slots
      : shownShare(display.slots, step);
  const parts = placeAssembly(
    { id: display.id, parts: pileModel(display.material, step) },
    {},
  );
  return slots.flatMap((slot, i) => {
    const site = anchor(network, display.origin, slot);
    if (!site) return [];
    return parts.map((part) => ({
      ...part,
      id: display.id + ':' + i + ':' + part.id,
      position: transform(part.position, site.position, site.angle),
      angle: part.angle + site.angle,
    }));
  });
}

function yardCoal(step: number) {
  return mound('coal', 1 + 0.36 * step, 0.65 + 0.12 * step, 0.35 * step);
}
