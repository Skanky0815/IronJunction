import type { Network, Switch } from '../shared/types';
import { outward } from '../simulation/trackwork';
import { project, point } from './modular/assembly';

export function switchLanternPlacement(n: Network, sw: Switch) {
  const tangent = outward(n.edges[sw.branches[0]], sw.nodeId, 0).angle;
  const p = outward(n.edges[sw.branches[0]], sw.nodeId, 1);
  const offset = Math.cos(tangent) >= 0 ? -1.6 : 1.6;
  return {
    ground: {
      x: p.x - Math.sin(tangent) * offset,
      y: p.y + Math.cos(tangent) * offset,
    },
    yaw: tangent + Math.PI / 2,
    side: n.turnouts.find((t) => t.switchId === sw.id)!.side,
    handSide: offset > 0 ? (1 as const) : (-1 as const),
    branch: sw.active === sw.branches[1],
  };
}
export function switchLanternHead(n: Network, sw: Switch) {
  const p = switchLanternPlacement(n, sw);
  const head = project(point(0, 0, 0.42));
  return { x: p.ground.x + head.x, y: p.ground.y + head.y };
}
