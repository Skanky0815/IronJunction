import { stateLevel } from '../levels/catalog';
import type { StockDisplay } from '../levels/stock-displays';
import type { GameState } from '../shared/types';
import type { WorldContext } from './world-view-types';
import { displayLevels } from './stock-levels';
import { drawRamp, rampStockParts } from './loading-ramp';
import { drawLevelScenery as drawVillageScenery } from './world-view-scenery';
export { drawRamp, rampStockParts, drawVillageScenery };
type RampDisplay = Extract<StockDisplay, { model: 'ramp' }>;

export function drawKleinwalde(ctx: WorldContext) {
  drawRamp(ctx);
  drawVillageScenery(ctx);
}
export function kleinwaldeStock(s: GameState) {
  const display = stateLevel(s)?.stockDisplays.find(
    (d): d is RampDisplay => d.model === 'ramp',
  );
  const steps = display ? displayLevels(s, display) : [];
  return {
    id: display?.id ?? '',
    building: display?.building,
    key: steps.join('/'),
    parts: () => (display ? rampStockParts(s, display, steps) : []),
  };
}
