import type { Interlocking, Network } from '../shared/types';
import {
  interlockingBuildingPlacement,
  interlockingBuildingBounds,
  interlockingWirePoint,
} from './interlocking-building-placement';
export function blockPostPlacement(n: Network, box: Interlocking) {
  const p = interlockingBuildingPlacement(n, box);
  return p.kind === 'block-post' ? p : null;
}
export const blockPostBounds = (n: Network, box: Interlocking) =>
  blockPostPlacement(n, box) ? interlockingBuildingBounds(n, box) : null;
export const blockPostWirePoint = (n: Network, box: Interlocking) =>
  blockPostPlacement(n, box) ? interlockingWirePoint(n, box) : null;
export {
  interlockingNameplatePoint,
  interlockingFocusPoint,
  containsInterlockingBuilding as containsBlockPost,
} from './interlocking-building-placement';
