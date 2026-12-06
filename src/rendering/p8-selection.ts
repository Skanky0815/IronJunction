import { P8_TENDER_GAP } from '../shared/p8-geometry';
import { Graphics } from 'pixi.js';
import { p8DisplayOffset } from './p8-model';
import { point, project, transform } from './modular/assembly';
import { VEHICLE_SELECTION_COLOR } from './vehicle-selection';
export function p8Selection(angle: number, part: 'engine' | 'tender') {
  const ends =
    part === 'engine'
      ? [-2.45 - P8_TENDER_GAP, 9.6425]
      : [-9.3925 - P8_TENDER_GAP, -2.25 - P8_TENDER_GAP];
  const corners = [
    [ends[0], -1.65],
    [ends[1], -1.65],
    [ends[1], 1.65],
    [ends[0], 1.65],
  ];
  const points = corners.flatMap(([x, y]) => {
    const p = project(
      transform(point(x + p8DisplayOffset(part), y, 0), point(), angle),
    );
    return [p.x, p.y];
  });
  const marker = new Graphics()
    .poly(points, true)
    .stroke({ color: VEHICLE_SELECTION_COLOR, width: 0.3 });
  marker.label = 'p8-selection';
  return marker;
}
