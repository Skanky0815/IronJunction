import type { Network, Point, Switch, TrackEdge } from '../../shared/types';
import { outward, TRACK_GAUGE } from '../../simulation/trackwork';

export function tongueModel(
  n: Network,
  sw: Switch,
  branch: number,
  travel = sw.active === sw.branches[1] ? 1 : 0,
) {
  const layout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const edge = n.edges[sw.branches[branch]];
  const inner = ((branch === 0 ? layout.side : -layout.side) * TRACK_GAUGE) / 2;
  const opening = branch === 0 ? travel : 1 - travel;
  const location = tongueLocation(
    edge,
    sw.nodeId,
    layout.tongueLength,
    inner,
    opening,
  );
  const stations = Array.from({ length: 42 }, (_, i) => {
    const d = 0.35 + ((layout.tongueLength + 0.3 - 0.35) * i) / 41;
    return { ...location(d), progress: i / 41 };
  });
  return {
    closed: sw.active === edge.id,
    tip: stations[0],
    heel: stations.at(-1)!,
    attachment: location(2),
    side: outline(stations, 0.24),
    head: outline(stations, 0.14),
  };
}

export function outline(
  stations: (Point & { angle: number; progress: number })[],
  width: number,
): Point[] {
  const edge = (side: number) =>
    stations.map((p) => {
      const half = (0.003 + (width - 0.003) * p.progress ** 1.65) / 2;
      return {
        x: p.x - Math.sin(p.angle) * half * side,
        y: p.y + Math.cos(p.angle) * half * side,
      };
    });
  return [...edge(-1), ...edge(1).reverse()];
}

function tongueLocation(
  edge: TrackEdge,
  nodeId: string,
  length: number,
  inner: number,
  opening: number,
) {
  return (d: number) =>
    outward(
      edge,
      nodeId,
      d,
      inner -
        Math.sign(inner) *
          (0.08 + 0.22 * opening) *
          Math.max(0, 1 - d / length),
    );
}

export function tongueAttachment(
  n: Network,
  sw: Switch,
  branch: number,
  travel: number,
) {
  const layout = n.turnouts.find((t) => t.switchId === sw.id)!;
  const edge = n.edges[sw.branches[branch]];
  const inner = ((branch === 0 ? layout.side : -layout.side) * TRACK_GAUGE) / 2;
  return tongueLocation(
    edge,
    sw.nodeId,
    layout.tongueLength,
    inner,
    branch === 0 ? travel : 1 - travel,
  )(2);
}
