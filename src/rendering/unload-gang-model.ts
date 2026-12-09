import { placeAssembly, point } from './modular/assembly';
import type { PlacedPart, Vec3 } from './modular/assembly';
import { placedPersonnel } from './personnel-model';
import { box, tube } from './platform-primitives';
import type { PersonnelRole } from './personnel-poses';

export type GangGoods = 'crates' | 'logs' | 'coal';
export type GangMember = { at: Vec3; angle: number; role: PersonnelRole };

const FACE_WAGON = -Math.PI / 2;
const PAPER = 0xf1ead2;

export function gangMembers(worker: PersonnelRole, ramp: boolean) {
  const row = ramp ? 2.2 : 2.5,
    aside = ramp ? 3.0 : 3.6;
  const members: GangMember[] = [
    { at: point(-2.2, row), angle: FACE_WAGON, role: worker },
    { at: point(2.2, row), angle: FACE_WAGON, role: worker },
    { at: point(-3.6, row + 0.3), angle: FACE_WAGON + 0.4, role: worker },
    { at: point(4.0, aside), angle: FACE_WAGON - 0.7, role: 'brakeman' },
  ];
  return members;
}

function clipboard(m: GangMember) {
  return placeAssembly(
    {
      id: 'gang:clipboard',
      parts: [
        {
          id: 'clipboard',
          origin: m.at,
          yaw: m.angle,
          shapes: [
            box(0.28, -0.12, 1.02, 0.04, 0.24, 0.32, 0x6b4a2f, 'timber'),
            box(0.27, -0.1, 1.05, 0.012, 0.2, 0.26, PAPER),
          ],
        },
      ],
    },
    {},
  );
}

function goodsShapes(goods: GangGoods, ramp: boolean) {
  const y = ramp ? 2.9 : 3.4;
  if (goods === 'logs')
    return [0, 1, 2].map((i) =>
      tube(
        point(-6.6, y + i * 0.42 - (i === 2 ? 0.63 : 0), i === 2 ? 0.55 : 0.2),
        point(-3.9, y + i * 0.42 - (i === 2 ? 0.63 : 0), i === 2 ? 0.55 : 0.2),
        0.2,
        0x7a5a3a,
        'timber',
      ),
    );
  if (goods === 'coal')
    return [
      box(-6.2, y - 0.5, 0, 1.4, 1.1, 0.22, 0x1d1d1f, 'coal'),
      box(-5.9, y - 0.3, 0.22, 0.8, 0.7, 0.2, 0x1d1d1f, 'coal'),
    ];
  return [
    box(-5.9, y - 0.3, 0, 0.6, 0.6, 0.5, 0x8a6a45, 'sawmillBoard'),
    box(-5.2, y - 0.25, 0, 0.55, 0.5, 0.45, 0x8a6a45, 'sawmillBoard'),
    box(-5.8, y - 0.25, 0.5, 0.5, 0.5, 0.42, 0x8a6a45, 'sawmillBoard'),
  ];
}

export function gangParts(
  worker: PersonnelRole,
  goods: GangGoods,
  ramp: boolean,
): PlacedPart[] {
  const members = gangMembers(worker, ramp);
  return [
    ...members.flatMap((m) => placedPersonnel(m.role, m.at, m.angle)),
    ...clipboard(members[3]),
    ...placeAssembly(
      {
        id: 'gang:goods',
        parts: [
          { id: 'goods', origin: point(), shapes: goodsShapes(goods, ramp) },
        ],
      },
      {},
    ),
  ];
}
