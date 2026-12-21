import { bedHeight } from './tracks/track3d/track3d-bed-height';
import { liftPoint } from './track-projection';
import { stageHit } from './workshop-site';
import { pitHit } from './slag-pit-site';
import { sandHit } from './world-view-sand';
import type { GameState, Point } from '../shared/types';
import type { MapPick } from './world-view-types';
import { craneHit } from './world-view-crane-pointer';
import { coalingHit } from './world-view-coal-pointer';
import { hasCoaling, hasWaterCrane } from './world-view-facilities';
import { pickVehicle, trackHit } from './world-view-pick';
import { stopMarkerPlacement } from './stop-markers';

export const TRACK_PICK_PIXELS = 18;

export function trackPickAt(state: GameState, p: Point, scale: number) {
  const hit = trackHit(state, p);
  return hit && hit.separation < TRACK_PICK_PIXELS / scale ? hit : null;
}

function platformBoardAt(state: GameState, p: Point, scale: number) {
  const radius = Math.min(4, Math.max(0.6, 10 / scale));
  return state.network.stopMarkers.find((marker) => {
    if (!marker.board || !marker.platform) return false;
    const { ground } = stopMarkerPlacement(state.network, marker);
    const q = liftPoint(ground, bedHeight(state.network, ground));
    return Math.hypot(p.x - q.x, p.y - q.y) <= radius;
  })?.position;
}

export function mapPickAt(
  state: GameState,
  p: Point,
  scale: number,
): MapPick | null {
  const { network } = state;
  const sand = sandHit(network, p, scale);
  if (sand) return { kind: 'sand', craneId: sand.id };
  const crane = hasWaterCrane(network) && craneHit(state, p, scale);
  if (crane) return { kind: 'waterCrane', craneId: crane.id };
  const coaling = hasCoaling(network) && coalingHit(network, p);
  if (coaling) return { kind: 'coaling', craneId: coaling.id };
  const vehicle = pickVehicle(state, p, scale, 9);
  if (vehicle?.kind === 'vehicle') return { kind: 'vehicle', id: vehicle.id };
  const pit = pitHit(network, p);
  if (pit) return { kind: 'slagPit', edgeId: pit.edgeId };
  const stage = stageHit(state, p, scale);
  if (stage) return { kind: 'track', ...stage };
  const platform = platformBoardAt(state, p, scale);
  if (platform) return { kind: 'track', ...platform };
  const track = trackPickAt(state, p, scale);
  return track
    ? { kind: 'track', edgeId: track.edge.id, distance: track.distance }
    : null;
}
