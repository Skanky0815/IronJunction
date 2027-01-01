import type { ExpressGangways } from './express-coach-gangway';
import type { renderPartPoses } from './vehicle-grade';
import type { GameState, Vehicle } from '../shared/types';
import type { bogieTrackPose } from './cc-track-pose';
import type { renderVehiclePoses } from './render-vehicle-poses';

type BogieEntry = {
  pivot: number;
  centerOffset: number;
  pose: ReturnType<typeof bogieTrackPose>;
};

type PoseCache = {
  parts: Map<string, ReturnType<typeof renderPartPoses>>;
  vehicles?: ReturnType<typeof renderVehiclePoses>;
  bridges?: Map<string, ExpressGangways>;
  bogies: Map<Vehicle, BogieEntry>;
};

const snapshots = new WeakMap<GameState, PoseCache>();

export function cacheSnapshotPoses(s: GameState) {
  if (!snapshots.has(s))
    snapshots.set(s, { bogies: new Map(), parts: new Map() });
}

export function poseCache(s: GameState): PoseCache | undefined {
  return snapshots.get(s);
}
