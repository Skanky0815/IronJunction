import { oldPost } from '../shared/bay-local-spec';
import { isT161 } from '../shared/t161-geometry';
import { prDoorX } from '../shared/pr-local';
import { isPtl } from '../shared/ptl-geometry';
import { isT18 } from '../shared/t18-geometry';
import { BAY243 } from '../shared/bay243';
import { flatWagonVariant } from './flat-wagon-vehicle';
import { flatWagonSpec } from './flat-wagon-spec';
import { BRAKE_DECK_HEIGHT } from '../shared/open-wagon-stands';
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
  if (v.model === oldPost.name) return 'front';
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
      ['sml', 'flat-wagon', 'ssml', 'hrmz', 'kessel', 'topf'].includes(kind)
      ? 'free'
      : 'front';
  if (
    end > 0 &&
    (kind === 'v' || kind === 'g10' || kind === 'nm' || kind === 'bierwagen') &&
    v.brakeCab
  )
    return 'stair';
  if (
    end > 0 &&
    kind === 'flat-wagon' &&
    /^(mffeg|mffen|bay258|bay301|elgm|sax(316(?:gm)?|322))-cab$/.test(
      flatWagonVariant(v) ?? '',
    )
  )
    return 'ladder-wide';
  if (end > 0 && onBrakeDeck(v, kind, stand?.z)) return 'deck';
  if (end > 0 && (v.brakeCab || kind === 'ssml' || kind === 'ommk'))
    return 'access';
  return 'side';
}

function onBrakeDeck(
  v: Vehicle,
  kind: ReturnType<typeof vehicleKind>,
  height?: number,
) {
  if (kind === 'flat-wagon') {
    const variant = flatWagonVariant(v);
    if (!variant) return false;
    const spec = flatWagonSpec(variant);
    return spec.cab && spec.ostbahn;
  }
  if (kind === 'shortWagon' || kind === 'kessel' || kind === 'topf')
    return height === BRAKE_DECK_HEIGHT;
  return kind === 'omk';
}

export function locoRide(model: string, end: 1 | -1): Ride {
  const slot = locoSlot(model, end);
  if (isPtl(model)) return 'free';
  if (!slot) return 'free';
  if (slot.beam !== null) return 'tender';
  if (isT18(model)) return 't18-ladder';
  return isT161(model) ? 'ladder-wide' : 'ladder';
}
