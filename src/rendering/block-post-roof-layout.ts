import type { BuildingRoofProfile as BlockRoof } from './building-roof-layout';
export type { BuildingRoofProfile as BlockRoof } from './building-roof-layout';
export {
  buildingRoofHeight as blockRoofHeight,
  buildingRoofPoint as blockRoofPoint,
} from './building-roof-layout';

export const blockRoofProfile = (steep: boolean): BlockRoof =>
  steep
    ? {
        halfLength: 2.22,
        halfDepth: 2.05,
        eave: 6,
        rise: 2.5,
        hip: true,
        yaw: 0,
        drainX: 1.65,
      }
    : {
        halfLength: 2.05,
        halfDepth: 2.22,
        eave: 6,
        rise: 0.75,
        hip: false,
        yaw: Math.PI / 2,
        drainX: 1.65,
      };
