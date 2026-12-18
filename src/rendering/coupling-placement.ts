import type { Consist, GameState } from '../shared/types';
import { heightAt } from '../simulation/track-height';
import { locate } from '../simulation/track';
import { sample } from '../simulation/geometry';
import { COUPLING_PIVOT_INSET } from './screw-coupling-model';
import type { CouplingPose } from './screw-coupling-model';

export type CouplingPlacement = {
  id: string;
  x: number;
  y: number;
  yaw: number;
  height?: number;
  pose: CouplingPose;
};

export function couplingPlacements(s: GameState): CouplingPlacement[] {
  return s.consists.flatMap((c) => (c.offstage ? [] : consistCouplings(s, c)));
}

function consistCouplings(s: GameState, c: Consist) {
  const ids = c.vehicleIds;
  let face = c.head;
  return ids.flatMap((id, i) => {
    const front = face,
      facing = s.vehicles[id].facing;
    face -= s.vehicles[id].length;
    return [
      place(
        s,
        c,
        `${id}:${facing}`,
        front - COUPLING_PIVOT_INSET,
        0,
        raised(id, ids[i - 1]),
      ),
      place(
        s,
        c,
        `${id}:${-facing}`,
        face + COUPLING_PIVOT_INSET,
        Math.PI,
        raised(id, ids[i + 1]),
      ),
    ];
  });
}

function raised(id: string, neighbour: string | undefined) {
  return neighbour !== undefined && id < neighbour;
}

function place(
  s: GameState,
  c: Consist,
  id: string,
  distance: number,
  turn: number,
  up: boolean,
): CouplingPlacement {
  const p = locate(s.network, c.path, distance);
  const q = sample(s.network.edges[p.edgeId].geometry, p.distance);
  return {
    id,
    height: heightAt(s.network.edges[p.edgeId].geometry, p.distance),
    x: q.x,
    y: q.y,
    yaw: q.angle + (p.direction === -1 ? Math.PI : 0) + turn,
    pose: up ? 'raised' : 'hang',
  };
}
