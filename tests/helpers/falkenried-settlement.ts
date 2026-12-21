import { scenery } from '../../src/levels/falkenried/scenery';
import {
  settlementFurniture,
  settlementHouses,
} from '../../src/rendering/settlement-layout';
export {
  SETTLEMENT_PLAZAS,
  SETTLEMENT_TREES,
} from '../../src/levels/falkenried/scenery';
export const settlement = scenery.settlement!;
export const SETTLEMENT_HOUSES = settlementHouses(settlement);
export const SETTLEMENT_FURNITURE = settlementFurniture(settlement);
