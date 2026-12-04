import type { Network, Point, Switch } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { turnoutVisualExtent } from './map-track-ranges';

const absolute = (n: Network, sw: Switch, id: string, d: number) =>
  n.edges[id].from === sw.nodeId ? d : n.edges[id].geometry.length - d;

export function sleeperTrackContacts(
  n: Network,
  sw: Switch,
  d: number,
  p: Point,
  angle: number,
) {
  if (d < 0) return { [sw.stem]: absolute(n, sw, sw.stem, -d) };
  const result = { [sw.branches[0]]: absolute(n, sw, sw.branches[0], d) };
  const id = sw.branches[1],
    edge = n.edges[id];
  const along = (at: number) => {
    const q = outward(edge, sw.nodeId, at);
    return (q.x - p.x) * Math.cos(angle) + (q.y - p.y) * Math.sin(angle);
  };
  let low = 0,
    high = turnoutVisualExtent(n, sw, id);
  if (along(low) > 0.001 || along(high) < -0.001) return result;
  for (let i = 0; i < 24; i++) {
    const mid = (low + high) / 2;
    if (along(mid) > 0) high = mid;
    else low = mid;
  }
  result[id] = absolute(n, sw, id, (low + high) / 2);
  return result;
}
