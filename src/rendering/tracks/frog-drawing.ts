import type { Graphics } from '../scene';
import type { Network, Point, Switch } from '../../shared/types';
import { frogContactBand, frogModel, FROG_PROFILE } from './frog-model';
import type { FrogRail } from './frog-model';
import type { RunningRailColors } from './trackwork';

function stroke(g: Graphics, points: Point[], width: number, color: number) {
  g.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) g.lineTo(p.x, p.y);
  g.stroke({ width, color, cap: 'butt', join: 'round' });
}

export function drawDetailedFrog(
  n: Network,
  g: Graphics,
  sw: Switch,
  colors: RunningRailColors,
) {
  const model = frogModel(n, sw);
  for (const rail of model.rails)
    stroke(g, rail.points, FROG_PROFILE[rail.kind].width, colors.side);
  g.poly(model.nose).fill(colors.side);
  const side = n.turnouts.find((t) => t.switchId === sw.id)!.side;
  for (const rail of model.rails) paintHead(g, rail, side, colors);
  g.poly(model.head).fill(colors.head);
}

function paintHead(
  g: Graphics,
  rail: FrogRail,
  side: number,
  colors: RunningRailColors,
) {
  const width = FROG_PROFILE[rail.kind].width;
  const head = FROG_PROFILE[rail.kind].head;
  const contact = rail.branch === 0 ? -side : side;
  g.poly(
    frogContactBand(rail.points, (contact * head) / 2, (contact * width) / 2),
  ).fill(0x4d4944);
  stroke(g, rail.points, head, colors.head);
}
