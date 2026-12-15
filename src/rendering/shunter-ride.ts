import { locoGrip } from './loco-shunting-steps';
import type { Vehicle } from '../shared/types';
import { vehicleKind } from './vehicle-kinds';
import { FRONT_STEP } from '../shared/shunter-platforms';
import { shunterAnchor } from './shunter-anchors';

export type Ride = 'free' | 'front' | 'stair' | 'deck' | 'side' | 'access';

export function rideStyle(v: Vehicle, end: 1 | -1): Ride {
  if (v.kind === 'locomotive')
    return locoGrip(v.model, end) === 'none' ? 'free' : 'front';
  const kind = vehicleKind(v);
  const stand = shunterAnchor(v, end);
  if (stand?.z === FRONT_STEP.top && Math.abs(stand.y) === FRONT_STEP.y)
    return kind &&
      ['sml', 'flat-wagon', 'ssml', 'hrmz', 'kessel'].includes(kind)
      ? 'free'
      : 'front';
  if (end > 0 && kind === 'g10' && v.brakeCab) return 'stair';
  if (end > 0 && kind === 'omk') return 'deck';
  if (end > 0 && (v.brakeCab || kind === 'ssml' || kind === 'ommk'))
    return 'access';
  return 'side';
}
