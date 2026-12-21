import { rampStockParts } from './loading-ramp';
import { stateLevel } from '../levels/catalog';
import type { StockDisplay } from '../levels/stock-displays';
import { displayLevels } from './stock-levels';
import { pileParts } from './stock-piles';
import { Container } from './scene';
import { ModelLayer } from './model-layer';
import type { DisplayPool } from './display-pool';
import type { PlacedPart } from './modular/assembly';
import { paintAssemblyParts } from './modular/drawing';
import type { WorldContext } from './world-view-types';
import type { FrameDraw } from './world-view-overlays';
import { sawmillSupplies, sawmillStockParts } from './sawmill-stock';
import { goodsShedStockParts, quarryStockParts } from './industry-stock';

type Artwork = WorldContext['artwork'];
type Stock = {
  id: string;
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

function stockParts(
  s: FrameDraw['s'],
  display: StockDisplay,
  steps: number[],
): PlacedPart[] {
  const [first, second] = steps;
  switch (display.model) {
    case 'ramp':
      return rampStockParts(s, display, steps);
    case 'mill':
      return sawmillStockParts(
        s.network,
        { logs: first, boards: second },
        display.logTrack,
        display.building,
      );
    case 'supplies':
      return sawmillSupplies(first, s.network, display.building);
    case 'gravel':
      return quarryStockParts(s.network, first, display.building);
    case 'shed':
      return goodsShedStockParts(first, s.network, display.building);
    case 'piles':
      return pileParts(s.network, display, first);
  }
}

export function visibleStocks(
  s: FrameDraw['s'],
  visible: DOMStringMap,
): Stock[] {
  const displays = stateLevel(s)?.stockDisplays ?? [];
  return displays
    .filter((d) => !d.building || visible[d.building])
    .map((d) => {
      const steps = displayLevels(s, d);
      return {
        id: d.id,
        key: steps.join('/'),
        parts: () => stockParts(s, d, steps),
      };
    });
}

export function drawIndustryStock(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  artwork: Artwork,
) {
  for (const stock of visibleStocks(frame.s, frame.element.dataset)) {
    pool.take(stock.id, stock.key, () =>
      createStock(stock.id, stock.parts(), artwork),
    );
    frame.element.dataset[`${stock.id}Stock`] = stock.key;
  }
  pool.sweep();
}
