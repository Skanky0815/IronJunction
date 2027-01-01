import {
  circularArc,
  composite,
  line,
  sample,
} from '../../simulation/geometry';
import { symmetricTurnout } from '../../levels/track-curves';
import { buildTurnouts } from '../../simulation/trackwork';
import { emptyNetwork } from '../../simulation/network-kit';
import type { TrackGeometry, Network } from '../../shared/types';

export function turnoutStudyNetwork(side: 1 | -1, branch = false) {
  const n = emptyNetwork();
  const arc = circularArc(
    { x: 0, y: side * 145 },
    145,
    (-side * Math.PI) / 2,
    side * 0.15,
  );
  const start = arc[arc.length - 1][3];
  const end = {
    x: start.x + 17 * Math.cos(0.15),
    y: start.y + side * 17 * Math.sin(0.15),
  };
  const geometries: Record<string, TrackGeometry> = {
    stem: composite([line({ x: -5, y: 0 }, { x: 0, y: 0 })]),
    straight: composite([line({ x: 0, y: 0 }, { x: end.x, y: 0 })]),
    branch: composite([...arc, line(start, end)]),
  };
  addEdges(n, geometries);
  n.switches = [
    {
      id: 'study',
      nodeId: 'toe',
      stem: 'stem',
      branches: ['straight', 'branch'],
      active: branch ? 'branch' : 'straight',
    },
  ];
  return { ...n, turnouts: buildTurnouts(n) };
}

export function wyeStudyNetwork(right = false) {
  const n = emptyNetwork();
  const toe = { x: 0, y: 0 };
  const arms = symmetricTurnout({ point: toe, heading: 0 });
  addEdges(n, {
    stem: composite([line({ x: -5, y: 0 }, toe)]),
    left: composite(arms.left.segments),
    right: composite(arms.right.segments),
  });
  n.switches = [
    {
      id: 'wye',
      nodeId: 'toe',
      stem: 'stem',
      branches: ['left', 'right'],
      active: right ? 'right' : 'left',
      hand: true,
    },
  ];
  return { ...n, turnouts: buildTurnouts(n) };
}

function addEdges(n: Network, geometries: Record<string, TrackGeometry>) {
  for (const [id, geometry] of Object.entries(geometries)) {
    const from = id === 'stem' ? 'entry' : 'toe';
    const to = id === 'stem' ? 'toe' : id;
    n.edges[id] = { id, name: id, from, to, geometry, speedLimit: 8 };
    n.nodes[from] = { id: from, point: sample(geometry, 0) };
    n.nodes[to] = { id: to, point: sample(geometry, geometry.length) };
  }
}
