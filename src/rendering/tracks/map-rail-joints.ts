import type { Network, Point, TrackEdge } from '../../shared/types';
import { sample } from '../../simulation/geometry';
import { heightAt } from '../../simulation/track-height';
import { sleeperLayout } from './map-sleeper-parts';
import { along, diamonds, type Frame } from './slip/diamond-layout';
import { insideScissors, diamondStations } from './slip/scissors';
import { mapSlips, slipEdges, slipYaw } from './slip/slip-map-frame';
import { dwwGrid } from './slip/dww-sleepers';
import { slipJointGrid } from './slip/slip-sleepers';
import { networkMemo } from './track3d/track3d-network-memo';

type Stations = Record<string, number[]>;

function project(
  edge: TrackEdge,
  axis: Pick<Frame, 'origin' | 'yaw'>,
  centers: number[],
  output: number[],
) {
  const at = (d: number) => along(axis, sample(edge.geometry, d));
  const start = at(0),
    end = at(edge.geometry.length);
  for (const x of centers) {
    if (x < Math.min(start, end) || x > Math.max(start, end)) continue;
    let low = 0,
      high = edge.geometry.length;
    for (let i = 0; i < 32; i++) {
      const mid = (low + high) / 2;
      if (start < end ? at(mid) < x : at(mid) > x) low = mid;
      else high = mid;
    }
    output.push((low + high) / 2);
  }
}

function junctions(n: Network, stations: Stations) {
  for (const m of mapSlips(n)) {
    const { grid, pairs, yaw } =
      m.model.variant === 'dww'
        ? { ...dwwGrid(m.model), yaw: 0 }
        : slipJointGrid();
    const axis = { origin: { ...m.center, z: 0 }, yaw: slipYaw(m, yaw) };
    const centers = pairs.map((i) => grid.start + i * grid.spacing);
    for (const id of slipEdges(n, m))
      project(n.edges[id], axis, centers, stations[id]);
  }
  for (const { model, cuts, kind } of diamonds(n)) {
    const centers = diamondStations(model)
      .filter((s) => s.paired)
      .map((s) => s.x);
    for (const { edgeId } of cuts) {
      const edge = n.edges[edgeId];
      if (kind === 'scissors')
        stations[edgeId] = stations[edgeId].filter(
          (d) =>
            !insideScissors(model, {
              ...sample(edge.geometry, d),
              z: heightAt(edge.geometry, d),
            }),
        );
      project(edge, model, centers, stations[edgeId]);
    }
  }
}

export type RailJoint = { at: Point; distance: number; seed: number };

function positions(edge: TrackEdge, distances: number[]) {
  return distances
    .sort((a, b) => a - b)
    .filter((d, i, all) => !i || d - all[i - 1] > 0.001)
    .map((distance) => {
      const at = sample(edge.geometry, distance);
      return {
        at,
        distance,
        seed: Math.abs(Math.round(at.x * 37 + at.y * 17)),
      };
    });
}

export const railJoints = networkMemo(
  (n: Network): Record<string, RailJoint[]> => {
    const { plans, bands } = sleeperLayout(n);
    const stations: Stations = Object.fromEntries(
      bands.map(({ edge, joints }) => [edge.id, [...joints]]),
    );
    for (const plan of plans.values()) {
      const pairs = plan.filter((s) => s.paired);
      for (let i = 1; i < pairs.length; i += 2) {
        for (const [id, d] of Object.entries(pairs[i - 1].contacts)) {
          const other = pairs[i].contacts[id];
          if (other !== undefined) stations[id].push((d + other) / 2);
        }
      }
    }
    junctions(n, stations);
    return Object.fromEntries(
      bands.map(({ edge }) => [edge.id, positions(edge, stations[edge.id])]),
    );
  },
);
