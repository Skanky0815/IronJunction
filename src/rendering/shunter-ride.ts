import { prDoorX } from '../shared/pr-local';
import { isPtl } from '../shared/ptl-geometry';
import { isT18 } from '../shared/t18-geometry';
import { BAY243 } from '../shared/bay243';
import { FLAT_WAGON_VARIANTS } from '../shared/flat-wagon-variants';
import { bayBaggage } from '../shared/bay-baggage';
import { baggageStep, type BaggageRide } from '../shared/baggage-steps';
import type { Vehicle } from '../shared/types';
import { vehicleKind } from './vehicle-kinds';
import { FRONT_STEP, locoSlot } from '../shared/shunter-platforms';
import { shunterAnchor } from './shunter-anchors';

export type Ride =
  | BaggageRide
  | 'coach-ladder'
  | 'door-ladder'
  | 'ladder'
  | 't18-ladder'
  | 'ladder-wide'
  | 'tender'
  | 'free'
  | 'front'
  | 'stair'
  | 'deck'
  | 'side'
  | 'access';

export function rideStyle(v: Vehicle, end: 1 | -1): Ride {
  if (v.kind === 'locomotive') return locoRide(v.model, end);
  if (v.model === BAY243.model) return 'side';
  if (v.model === bayBaggage.model) return 'door-ladder';
  const kind = vehicleKind(v);
  const entry = baggageStep(kind ?? undefined, end);
  if (entry) return entry.style;
  if (kind === 'fischwagen' && end < 0) return 'access';
  if (end < 0 && prDoorX(v.model) !== undefined) return 'front';
  if (kind === 'gwl' || kind === 'local' || (kind === 'pwpostl' && end > 0))
    return 'deck';
  if (kind === 'express') return 'door-ladder';
  if (
    end > 0 &&
    ((kind === 'cc' && v.brakeCab) || kind === 'compartment-coach')
  )
    return 'coach-ladder';
  return freightRide(v, end, kind);
}
function freightRide(
  v: Vehicle,
  end: 1 | -1,
  kind: ReturnType<typeof vehicleKind>,
): Ride {
  const stand = shunterAnchor(v, end);
  if (stand?.z === FRONT_STEP.top && Math.abs(stand.y) === FRONT_STEP.y)
    return kind &&
      ['sml', 'flat-wagon', 'ssml', 'hrmz', 'kessel'].includes(kind)
      ? 'free'
      : 'front';
  if (
    end > 0 &&
    (kind === 'g10' || kind === 'nm' || kind === 'bierwagen') &&
    v.brakeCab
  )
    return 'stair';
  if (
    end > 0 &&
    (v.model === FLAT_WAGON_VARIANTS['bay313-cab'].model ||
      v.model === FLAT_WAGON_VARIANTS['bay309-cab'].model)
  )
    return 'deck';
  if (end > 0 && kind === 'omk') return 'deck';
  if (end > 0 && (v.brakeCab || kind === 'ssml' || kind === 'ommk'))
    return 'access';
  return 'side';
}

export function locoRide(model: string, end: 1 | -1): Ride {
  const slot = locoSlot(model, end);
  if (isPtl(model)) return 'free';
  if (!slot) return 'free';
  if (slot.beam !== null) return 'tender';
  if (isT18(model)) return 't18-ladder';
  return model === 'Preußische T 16.1' ? 'ladder-wide' : 'ladder';
}
