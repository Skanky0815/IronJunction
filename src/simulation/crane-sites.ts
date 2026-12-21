import { facilities } from '../levels/catalog';
import type { Network } from '../shared/types';
import { sample } from './geometry';
import { heightAt } from './track-height';

export function craneLocations(n: Network) {
  return (facilities(n)?.cranes ?? []).flatMap((plan) => {
    const g = n.edges[plan.track]?.geometry;
    if (!g || plan.offset < 0 || plan.offset > g.length) return [];
    const distance = plan.fromEnd ? g.length - plan.offset : plan.offset;
    const { x, y, angle } = sample(g, distance);
    return [
      {
        plan,
        id: plan.id,
        edgeId: plan.track,
        label: plan.label,
        apron: plan.apron,
        distance,
        track: { x, y },
        restAngle: angle,
        z: heightAt(g, distance),
      },
    ];
  });
}
export function craneBase(
  {
    track,
    restAngle,
  }: Pick<ReturnType<typeof craneLocations>[number], 'track' | 'restAngle'>,
  offset: number,
) {
  return {
    x: track.x + Math.sin(restAngle) * offset,
    y: track.y - Math.cos(restAngle) * offset,
  };
}
