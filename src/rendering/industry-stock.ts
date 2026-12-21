import { objectSite } from './object-placement';
import type { GameState, Network } from '../shared/types';
import { placeAssembly, point, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import { gravelStockParts } from './quarry-plant-model';
import { quarryBuilding } from './quarry-placement';
import { goodsShedStockPart } from './village-goods-shed';
import { modelLevels } from './stock-levels';

type Site = { z?: number; x: number; y: number; angle: number };

function placed(id: string, root: string, parts: Part[], site: Site) {
  return placeAssembly(
    { id, parts: [{ id: root, origin: point(), shapes: [] }, ...parts] },
    {},
  )
    .filter((p) => p.shapes.length)
    .map((p) => ({
      ...p,
      position: transform(
        p.position,
        point(site.x, site.y, site.z),
        site.angle,
      ),
      angle: p.angle + site.angle,
    }));
}

export const quarryLevel = (s: GameState, building?: string) =>
  modelLevels(s, 'gravel', building)[0] ?? 0;
export const goodsShedLevel = (s: GameState, building?: string) =>
  modelLevels(s, 'shed', building)[0] ?? 0;

export function quarryStockParts(
  n: Network,
  level: number,
  building?: string,
): PlacedPart[] {
  if (!level) return [];
  const site = quarryBuilding(n, building);
  if (!site) return [];
  return placed('quarry:stock', 'quarry', gravelStockParts(level), site);
}

export function goodsShedStockParts(
  level: number,
  n: Network,
  building?: string,
): PlacedPart[] {
  const site = objectSite(n, 'goodsShed', building);
  if (!site) return [];
  if (!level) return [];
  return placed('goods-shed:stock', 'house', [goodsShedStockPart(level)], site);
}
