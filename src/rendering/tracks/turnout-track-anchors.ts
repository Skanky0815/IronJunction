import type { Network, Switch } from '../../shared/types';
import { outward } from '../../simulation/trackwork';
import { point } from '../modular/assembly';
import { TRACK_RAIL_HEIGHT } from '../track-style';

export function turnoutTrackAnchors(n: Network, sw: Switch) {
  const layout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const toe = n.nodes[sw.nodeId].point;
  const heels = sw.branches.map((id) =>
    outward(n.edges[id], sw.nodeId, layout.tongueLength),
  );
  return {
    toe: point(toe.x, toe.y, TRACK_RAIL_HEIGHT),
    frog: point(layout.frog.x, layout.frog.y, TRACK_RAIL_HEIGHT),
    heels: heels.map((p) => point(p.x, p.y, TRACK_RAIL_HEIGHT)),
  };
}
