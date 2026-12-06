import { p8Bogie, p8Wheels } from './p8-chassis-components';
import { point } from './modular/assembly';
import { tube } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
export function p8LeadingBogie() {
  const axles = P8.leading.map((x) => x - P8.leadingCenter);
  return [
    leadingRoot(axles),
    p8Part('leading-frame', p8Bogie(0, 2.2), 'leading'),
    ...p8Wheels(axles, 0.5, false).map((p) => ({
      ...p,
      id: p.id.replace('p8:wheel:', 'p8:leading:wheel:'),
      parent: 'p8:leading',
    })),
    p8Part(
      'leading-axles',
      axles.map((x) =>
        tube(point(x, -0.85, 0.5), point(x, 0.85, 0.5), 0.085, P8.darkRed),
      ),
      'leading',
    ),
    p8Part(
      'leading-pivot',
      [tube(point(0, 0, 0.76), point(0, 0, 1.44), 0.13, P8.red)],
      'leading',
    ),
  ];
}

function leadingRoot(axles: number[]) {
  return {
    id: 'p8:leading',
    parent: 'p8:engine',
    origin: point(P8.leadingCenter),
    drive: 'leadingYaw',
    shapes: [],
    anchors: {
      pivot: point(0, 0, 1.16),
      rearAxle: point(axles[0], 0, 0.5),
      frontAxle: point(axles[1], 0, 0.5),
    },
  };
}
