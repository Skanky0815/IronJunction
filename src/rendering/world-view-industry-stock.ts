import { kleinwaldeStock } from './kleinwalde';
import { storeLevel } from './stock-levels';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { DisplayPool } from './display-pool';
import type { PlacedPart } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import type { WorldContext } from './world-view-types';
import type { FrameDraw } from './world-view-overlays';
import {
  sawmillSupplies,
  sawmillLevels,
  sawmillStockParts,
} from './sawmill-stock';
import {
  goodsShedLevel,
  goodsShedStockParts,
  quarryLevel,
  quarryStockParts,
} from './industry-stock';

type Artwork = WorldContext['artwork'];
type Stock = {
  id: string;
  building: string;
  key: string;
  parts: () => PlacedPart[];
};

function createStock(id: string, parts: PlacedPart[], artwork: Artwork) {
  const object = new Container({ label: `scenery:${id}:stock` }),
    g = new ModelLayer();
  const materials = { ...artwork.coal, ...artwork.platform };
  paintAssemblyParts(g, parts, true, materials, true, false);
  object.addChild(g);
  return object;
}

function stocks(frame: FrameDraw): Stock[] {
  if (frame.s.network.edges.kwRamp) return [kleinwaldeStock(frame.s)];
  const { s } = frame,
    saw = sawmillLevels(s),
    supplies = storeLevel(s, 'saw', 'Stückgut'),
    quarry = quarryLevel(s),
    shed = goodsShedLevel(s);
  return [
    {
      id: 'sawmill',
      building: 'sawmillBuilding',
      key: `${saw.logs}/${saw.boards}`,
      parts: () => sawmillStockParts(s.network, saw),
    },
    supplyStock(supplies),
    {
      id: 'quarry',
      building: 'quarryBuilding',
      key: String(quarry),
      parts: () => quarryStockParts(s.network, quarry),
    },
    {
      id: 'goodsShed',
      building: 'goodsShedBuilding',
      key: String(shed),
      parts: () => goodsShedStockParts(shed),
    },
  ];
}

export function drawIndustryStock(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  artwork: Artwork,
) {
  for (const stock of stocks(frame)) {
    if (!frame.element.dataset[stock.building]) continue;
    pool.take(stock.id, stock.key, () =>
      createStock(stock.id, stock.parts(), artwork),
    );
    frame.element.dataset[`${stock.id}Stock`] = stock.key;
  }
  pool.sweep();
}

function supplyStock(level: number): Stock {
  return {
    id: 'sawmillSupplies',
    building: 'sawmillBuilding',
    key: String(level),
    parts: () => sawmillSupplies(level),
  };
}
