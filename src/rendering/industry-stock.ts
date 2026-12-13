import type { GameState, Network } from '../shared/types';
import { placeAssembly, point, transform } from './modular/assembly';
import type { Part, PlacedPart } from './modular/assembly';
import { gravelStockParts } from './quarry-plant-model';
import { quarryPlacement } from './quarry-placement';
import { GOODS_SHED_SITE, goodsShedStockPart } from './village-goods-shed';
import { storeLevel } from './stock-levels';

type Site = { x: number; y: number; angle: number };

function placed(id: string, root: string, parts: Part[], site: Site) {
  return placeAssembly(
    { id, parts: [{ id: root, origin: point(), shapes: [] }, ...parts] },
    {},
  )
    .filter((p) => p.shapes.length)
    .map((p) => ({
      ...p,
      position: transform(p.position, point(site.x, site.y), site.angle),
      angle: p.angle + site.angle,
    }));
}

export const quarryLevel = (s: GameState) => storeLevel(s, 'mine', 'Schotter');

export const goodsShedLevel = (s: GameState) =>
  storeLevel(s, 'goodsShed', 'Stückgut', 'Expressgut', 'Post', 'Seefisch');

export function quarryStockParts(n: Network, level: number): PlacedPart[] {
  if (!level) return [];
  const site = quarryPlacement(n);
  return placed('quarry:stock', 'quarry', gravelStockParts(level), site);
}

export function goodsShedStockParts(level: number): PlacedPart[] {
  if (!level) return [];
  return placed(
    'goods-shed:stock',
    'house',
    [goodsShedStockPart(level)],
    GOODS_SHED_SITE,
  );
}
