import { point } from './modular/assembly';
import { branchCurve } from './tree-study-branches';
import type { Crown } from './tree-study-model';

export function spruceNeedleCards(crowns: Crown[]) {
  return crowns.flatMap((c) => {
    const tip = point(c.center.x * 1.65, c.center.y * 1.65, c.center.z - 0.15);
    const path = branchCurve(
      point(0, 0, c.center.z + 0.25),
      point(c.center.x * 0.7, c.center.y * 0.7, c.center.z - 0.4),
      tip,
    );
    return [2, 3, 4].map((step, i) => ({
      center: path[step],
      angle: c.seed + i,
      direction: point(tip.x, tip.y, -0.3),
      size: Math.max(0.6, Math.max(c.radius.x, c.radius.y) * (1.2 - i * 0.09)),
      aspect: 0.75,
      light: 0.88 + i * 0.045,
    }));
  });
}
