import type { GameState, Vehicle } from '../shared/types';
import type { bogieTrackPose } from './cc-track-pose';
import type { renderVehiclePoses } from './render-vehicle-poses';

type BogieEntry = {
  pivot: number;
  centerOffset: number;
  pose: ReturnType<typeof bogieTrackPose>;
};

type PoseCache = {
  vehicles?: ReturnType<typeof renderVehiclePoses>;
  bogies: Map<Vehicle, BogieEntry>;
};

const snapshots = new WeakMap<GameState, PoseCache>();

export function cacheSnapshotPoses(s: GameState) {
  if (!snapshots.has(s)) snapshots.set(s, { bogies: new Map() });
}

export function poseCache(s: GameState): PoseCache | undefined {
  return snapshots.get(s);
}
