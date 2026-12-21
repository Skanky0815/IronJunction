import { memoByNetwork } from './tracks/track3d/track3d-network-memo';
import type { Network, Point } from '../shared/types';
import type { Road, CrossingPlan } from '../levels/roads';
import { roadPlan } from './road-plan';
import { trackHits } from './terrain/track-index';

export type RoadCrossingSite = Point & {
  edgeId: string;
  distance: number;
  angle: number;
  width: number;
};
export type CrossingGroup = {
  site: RoadCrossingSite;
  second?: RoadCrossingSite;
  spacing: number;
  paving?: CrossingPlan['paving'];
};

function resolve(n: Network, road: Road, plan: CrossingPlan): CrossingGroup {
  const { points, width } = road;
  const a = points[plan.segment],
    b = points[plan.segment + 1];
  if (!a || !b || width <= 0)
    throw Error('Ungültiger Straßenabschnitt am Bahnübergang.');
  const hits = trackHits(n, a, b, true);
  const tracks = plan.tracks.map((edgeId) => {
    const hit = hits.find((h) => h.edge.id === edgeId);
    if (!hit)
      throw Error('Straße kreuzt das angegebene Gleis nicht: ' + edgeId);
    const { x, y, distance, angle } = hit;
    return { edgeId, x, y, distance, angle, width };
  });
  const [site, second] = tracks;
  const spacing = second ? Math.hypot(site.x - second.x, site.y - second.y) : 0;
  if (second && (!plan.paving || !spacing))
    throw Error(
      'Zweigleisiger Übergang braucht zwei getrennte Gleise und Rampen.',
    );
  if (second) site.angle = Math.atan2(second.x - site.x, site.y - second.y);
  return { site, second, spacing, paving: plan.paving };
}
export const roadCrossings = memoByNetwork((n: Network): CrossingGroup[] => {
  return roadPlan(n).routes.flatMap(
    (road) => road.crossings?.map((c) => resolve(n, road, c)) ?? [],
  );
});
export function roadCrossingSite(n: Network) {
  return roadCrossings(n)[0]?.site ?? null;
}
