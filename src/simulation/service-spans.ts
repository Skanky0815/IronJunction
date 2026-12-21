import { facilities } from '../levels/catalog';
import { repairStands, shedTracks } from './level-depot';
import type { Network } from '../shared/types';
import type { PullOutSpan } from './pull-out-zones';

export { shedTracks };
export { SHED_STAND_TRACKS } from './level-depot';
export { SHED_STAND_LENGTH } from '../levels/depot';
export const SMOKEBOX_TRACK = 'smokebox';

export function smokeboxSpans(network: Network) {
  return (facilities(network)?.cleaning ?? []).flatMap((plan) => {
    if (plan.kind !== 'smokebox') return [];
    const edge = network.edges[plan.track];
    if (!edge || plan.offset < 0 || plan.length <= 0) return [];
    const high = edge.geometry.length - plan.offset,
      low = high - plan.length;
    const stop = network.stopMarkers?.find(
      (m) =>
        m.id === plan.stop &&
        m.kind === 'stop' &&
        m.position.edgeId === plan.track,
    )?.position;
    if (low < 0 || !stop || stop.distance < low || stop.distance > high)
      return [];
    return [
      {
        edgeId: plan.track,
        low,
        high,
        label: plan.label,
        distance: stop.distance,
      },
    ];
  });
}
export function smokeboxSpan(network: Network, edgeId?: string) {
  const spans = smokeboxSpans(network).filter(
    (p) => edgeId === undefined || p.edgeId === edgeId,
  );
  return spans.length === 1 ? spans[0] : null;
}

export function serviceSpans(network: Network): PullOutSpan[] {
  const spans = repairStands(network).map(({ edgeId, low, high }) => ({
    edgeId,
    low,
    high,
  }));
  spans.push(...smokeboxSpans(network));
  return spans;
}
