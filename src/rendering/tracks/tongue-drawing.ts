import type { Point } from '../../shared/types';
import type { Graphics } from '../scene';
import type { Network } from '../../shared/types';
import { stretcherModel } from './stretcher-model';
import type { StretcherSide } from './stretcher-model';
import { tongueBranchTravel } from './tongue-motion';
import { tongueModel } from './tongue-model';
import { turnoutJunction } from './turnout-junction';
import { drawJunctionTongues } from './turnout-junction-parts';
import type { RunningRailColors } from './trackwork';

export function drawStudyTongues(
  n: Network,
  g: Graphics,
  colors: RunningRailColors,
  elapsed: number | null = null,
) {
  drawJunctionTongues(n, g, colors, elapsed);
  for (const sw of n.switches.filter((x) => !turnoutJunction(n, x))) {
    const models = [0, 1].map((branch) =>
      tongueModel(n, sw, branch, tongueBranchTravel(sw, elapsed, branch)),
    );
    for (const model of models) {
      g.poly(model.side).fill(colors.side);
      g.poly(model.head).fill(colors.head);
    }
  }
}

export function drawStudyStretcher(
  n: Network,
  g: Graphics,
  elapsed: number | null,
  side: StretcherSide = 'left',
) {
  for (const sw of n.switches) {
    const travel = [
      tongueBranchTravel(sw, elapsed, 0),
      tongueBranchTravel(sw, elapsed, 1),
    ] as const;
    drawStretcher(g, stretcherModel(n, sw, travel, side));
  }
}

export function drawStretcher(
  g: Graphics,
  model: { a: Point; b: Point; end: Point; driveAnchor: Point },
) {
  const { a, b, end: connection, driveAnchor: end } = model;
  const other = connection === a ? b : a;
  g.moveTo(end.x, end.y)
    .lineTo(other.x, other.y)
    .stroke({ color: 0x48433c, width: 0.09 });
  g.moveTo(end.x, end.y - 0.018)
    .lineTo(other.x, other.y - 0.018)
    .stroke({ color: 0x99978c, width: 0.025 });
  for (const p of [a, b]) {
    g.circle(p.x, p.y, 0.065).fill(0x48433c);
    g.circle(p.x, p.y, 0.025).fill(0xb9b5a7);
  }
}
