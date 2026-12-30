import { type GoodsVariant } from '../shared/g9-geometry';
import { g81Ends } from './g81-vehicle';
import { Graphics } from './scene';
import { g81DisplayOffset } from './g81-model';
import { point, project, transform } from './modular/assembly';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
export function g81Selection(
  angle: number,
  part: 'engine' | 'tender',
  short: GoodsVariant = false,
) {
  const [a, b] = g81Ends(part, short);
  const ends = [a - 0.1, b + 0.1];
  const corners = [
    [ends[0], -1.65],
    [ends[1], -1.65],
    [ends[1], 1.65],
    [ends[0], 1.65],
  ];
  const points = corners.flatMap(([x, y]) => {
    const p = project(
      transform(point(x + g81DisplayOffset(part, short), y, 0), point(), angle),
    );
    return [p.x, p.y];
  });
  const marker = new Graphics()
    .poly(points, true)
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'g81-selection';
  return marker;
}
