import { buildingFeltRoof as roofSheets } from './building-felt-roof';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { roofDrainage } from './building-tiled-roof';
import type { BuildingRoofProfile } from './building-roof-layout';

export function sawmillRoofs(kind: 'hall' | 'engine'): Part[] {
  const hall = kind === 'hall';
  const r = roofProfile(hall);
  return [
    {
      id: `sawmill:${kind}:roof`,
      parent: 'sawmill',
      origin: hall ? point(-6) : point(-14, -5),
      anchors: {
        ridge: point(0, 0, r.eave + r.rise),
        eave: point(0, r.halfDepth, r.eave),
      },
      shapes: [
        ...roofSheets(r),
        ...roofDrainage(r).map((shape) => ({
          ...shape,
          material: undefined,
          color: 0x383027,
        })),
        ...(hall ? roofVents() : []),
      ],
    },
  ];
}
function roofVents() {
  return [-7, 0, 7].flatMap((x) => [
    box(x - 0.4, -0.4, 5.55, 0.8, 0.8, 0.65, 0x625a47, 'hutTimber'),
    ...Array.from({ length: 4 }, (_, i) =>
      box(x - 0.36, 0.405, 5.66 + i * 0.11, 0.72, 0.04, 0.055, 0x89816d),
    ),
    surface(
      [
        point(x - 0.42, -0.42, 6.18),
        point(x + 0.42, -0.42, 6.18),
        point(x + 0.42, 0.42, 6.18),
        point(x - 0.42, 0.42, 6.18),
      ],
      0x55554a,
      'sawmillRoof',
    ),
  ]);
}

function roofProfile(hall: boolean): BuildingRoofProfile {
  return {
    halfLength: hall ? 12.4 : 3.3,
    halfDepth: hall ? 3.9 : 2.3,
    eave: hall ? 4.1 : 3.25,
    rise: hall ? 1.75 : 0.85,
    hip: false,
    yaw: 0,
  };
}
