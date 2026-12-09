import { Container, Graphics } from 'pixi.js';
import type { DisplayPool } from './display-pool';
import { paintAssemblyParts } from './modular/drawing';
import type { WorldContext } from './world-view-types';
import type { FrameDraw } from './world-view-overlays';
import { sawmillLevels, sawmillStockParts } from './sawmill-stock';
import type { SawmillLevels } from './sawmill-stock';

function createStock(
  frame: FrameDraw,
  levels: SawmillLevels,
  artwork: WorldContext['artwork'],
) {
  const object = new Container({ label: 'scenery:sawmill:stock' }),
    g = new Graphics();
  paintAssemblyParts(
    g,
    sawmillStockParts(frame.s.network, levels),
    true,
    { ...artwork.coal, ...artwork.platform },
    true,
    false,
  );
  object.addChild(g);
  return object;
}

export function drawSawmillStock(
  frame: FrameDraw,
  pool: DisplayPool<Container>,
  artwork: WorldContext['artwork'],
) {
  if (frame.element.dataset.sawmillBuilding !== 'complete') return pool.sweep();
  const levels = sawmillLevels(frame.s),
    key = `${levels.logs}/${levels.boards}`;
  pool.take('sawmill', key, () => createStock(frame, levels, artwork));
  pool.sweep();
  frame.element.dataset.sawmillStock = key;
}
