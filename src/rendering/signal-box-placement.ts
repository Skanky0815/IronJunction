import type { Interlocking, Network } from '../shared/types';
import {
  interlockingBuildingPlacement,
  interlockingBuildingBounds,
  interlockingWirePoint,
} from './interlocking-building-placement';
export function signalBoxPlacement(n: Network, box: Interlocking) {
  const p = interlockingBuildingPlacement(n, box);
  return p.kind === 'signal-box' ? p : null;
}
export const signalBoxBounds = (n: Network, box: Interlocking) =>
  signalBoxPlacement(n, box) ? interlockingBuildingBounds(n, box) : null;
export const signalBoxWirePoint = (n: Network, box: Interlocking) =>
  signalBoxPlacement(n, box) ? interlockingWirePoint(n, box) : null;
