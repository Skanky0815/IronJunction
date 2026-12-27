import { facilities } from '../../../levels/catalog';
import type { DiamondPlan } from '../../../levels/objects';
import type { Network, Point, TrackCrossing } from '../../../shared/types';
import { nearest } from '../../../simulation/geometry';
import { heightAt } from '../../../simulation/track-height';
import { point, type Vec3 } from '../../modular/assembly';
import { memoByNetwork } from '../track3d/track3d-network-memo';

export type Frame = {
  id: string;
  origin: Vec3;
  yaw: number;
  half: number;
  reach: number;
  offset: number;
};

function frame(n: Network, c: TrackCrossing, reach: number): Frame {
  const [a, b] = c.members;
  const delta = b.angle - a.angle;
  const turn = Math.atan2(Math.sin(2 * delta), Math.cos(2 * delta)) / 2;
  const z = heightAt(n.edges[a.edgeId].geometry, a.distance);
  return {
    id: c.id,
    origin: point(c.point.x, c.point.y, z),
    yaw: a.angle + turn / 2,
    half: Math.abs(turn) / 2,
    reach,
    offset: 0,
  };
}

function resolve(n: Network, c: TrackCrossing, plan: DiamondPlan) {
  const model = frame(n, c, plan.reach);
  const cuts = c.members.map(({ edgeId, distance }) => ({ edgeId, distance }));
  if (plan.kind === 'scissors') {
    for (const edgeId of plan.outer) {
      const { distance, separation } = nearest(
        n.edges[edgeId].geometry,
        c.point,
      );
      cuts.push({ edgeId, distance });
      model.offset += separation / 2;
    }
  }
  return { crossing: c, kind: plan.kind, model, cuts };
}

export const diamonds = memoByNetwork((n: Network) => {
  const plans = facilities(n)?.diamonds;
  if (!plans?.length) return [];
  return n.crossings.flatMap((c) => {
    if (c.slip) return [];
    const plan = plans.find((p) =>
      c.members.every((m) => p.tracks.includes(m.edgeId)),
    );
    return plan ? [resolve(n, c, plan)] : [];
  });
});

export function along(
  { origin, yaw }: Pick<Frame, 'origin' | 'yaw'>,
  p: Point,
) {
  return (p.x - origin.x) * Math.cos(yaw) + (p.y - origin.y) * Math.sin(yaw);
}

export function onAxis({ origin, yaw }: Frame, x: number) {
  return point(
    origin.x + x * Math.cos(yaw),
    origin.y + x * Math.sin(yaw),
    origin.z,
  );
}
