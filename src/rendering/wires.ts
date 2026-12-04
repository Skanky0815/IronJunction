import { wireStrands } from './wire-route-strands';
import { project } from './modular/assembly';
import { Graphics } from 'pixi.js';
import type { WireRun } from './wire-route-model';
export { wireRuns } from './wire-route-model';

export function drawWireRuns(
  g: Graphics,
  runs: WireRun[],
  highlighted = false,
  scale = 1,
) {
  for (const run of runs) {
    for (const strand of wireStrands(run)) {
      strand.map(project).forEach((p, i) => {
        if (i === 0) g.moveTo(p.x, p.y);
        else g.lineTo(p.x, p.y);
      });
      g.stroke({
        color: highlighted ? 0xffd675 : 0x586153,
        width: highlighted ? 0.45 / scale : 0.055,
        alpha: highlighted ? 0.9 : 0.7,
      });
    }
  }
}
