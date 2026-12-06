import { point, type Part } from './modular/assembly';
import { tube } from './platform-primitives';
import { p8Bogie, p8Wheels } from './p8-chassis-components';
import { P8, p8Part } from './p8-spec';

export function p8TenderBogies(rotation = 0): Part[] {
  return P8.tenderBogieCenters.flatMap((center, i) =>
    tenderBogie(center, i, rotation),
  );
}

function tenderBogie(center: number, index: number, rotation: number): Part[] {
  const name = index === 0 ? 'rear' : 'front',
    id = `tender-bogie:${name}`;
  const axles = P8.tenderAxles
    .slice(index * 2, index * 2 + 2)
    .map((x) => x - center);
  return [
    {
      id: `p8:${id}`,
      parent: 'p8:tender',
      origin: point(center),
      drive: index === 0 ? 'tenderRearYaw' : 'tenderFrontYaw',
      shapes: [],
      anchors: { pivot: point(0, 0, 0.72) },
    },
    p8Part(`${id}:frame`, p8Bogie(0, 1.8), id),
    p8Part(
      `${id}:axles`,
      axles.map((x) =>
        tube(point(x, -0.85, 0.5), point(x, 0.85, 0.5), 0.085, P8.darkRed),
      ),
      id,
    ),
    ...p8Wheels(axles, 0.5, false, true, rotation).map((p) => ({
      ...p,
      id: p.id.replace('p8:wheel:', `p8:${id}:wheel:`),
      parent: `p8:${id}`,
    })),
  ];
}
