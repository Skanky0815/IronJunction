import type { TablePlan } from '../levels/depot';
import type { Point } from '../shared/types';
import type { EdgePlan } from './level-kit';
import { line } from './geometry';
import { bayAt, radial } from './table-geometry';

type Yard = { nodes: Record<string, Point>; edges: EdgePlan[] };
export function addRoundhouse({ nodes, edges }: Yard, plan: TablePlan) {
  const entry = nodes[plan.entryNode];
  const center = radial(entry, 0, plan.radius);
  const add = (
    id: string,
    name: string,
    from: string,
    to: string,
    speed: number,
  ) => {
    edges.push({
      id,
      name: 'Bw · ' + name,
      from,
      to,
      segments: [line(nodes[from], nodes[to])],
      speed,
      shuntOnly: true,
    });
  };
  nodes[plan.rotorA] = { ...entry };
  nodes[plan.rotorB] = radial(center, 0, plan.radius);
  for (const { stall, track, node, angle, name, length } of plan.bays) {
    nodes[node] = radial(center, angle, plan.radius);
    const distance = plan.radius + (length ?? plan.standLength);
    nodes['end' + stall] = radial(center, angle, distance);
    add(track, name ?? 'Lokschuppen Stand ' + stall, node, 'end' + stall, 15);
  }
  add(plan.edge, 'Drehscheibe', plan.entryNode, bayAt(plan, 0).node, 5);
}
