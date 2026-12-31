import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { omkBrakePlatform, omkCabRoof } from './omk-brake-platform';
import { omkPart } from './omk-geometry';
export const OMK_CAB_DECK = 1.305;
export const OMK_CAB_STEP = 0.685;
export function omkGroundedCab(cab: boolean, roof = omkCabRoof) {
  return [
    omkPart('brake-platform', [
      box(3.3, -1.25, 1.225, 0.84, 2.5, 0.08, 0x252a26),
      ...[-1, 1].flatMap(steps),
    ]),
    omkPart(
      'brake-platform-railing',
      cab
        ? [-1, 1].flatMap((side) => rail(side * 0.35, side * 1.2))
        : rail(-1.2, 1.2),
    ),
    ...omkBrakePlatform(cab, roof)
      .filter((p) => !p.id.endsWith('brake-platform'))
      .map((p) => ({
        ...p,
        origin: point(p.origin.x, p.origin.y, p.origin.z - 0.45),
        shapes: lowerCab(p),
      })),
  ];
}
const END_WALL_OUTSIDE = 3.405;
function clearOfEndWall(s: Part['shapes'][number]): Part['shapes'][number] {
  if (s.kind !== 'box' || s.from.x >= END_WALL_OUTSIDE) return s;
  const far = s.from.x + s.size.x,
    end = far > END_WALL_OUTSIDE + 0.1 ? far : END_WALL_OUTSIDE + s.size.x;
  return {
    ...s,
    from: point(END_WALL_OUTSIDE, s.from.y, s.from.z),
    size: point(end - END_WALL_OUTSIDE, s.size.y, s.size.z),
  };
}
function lowerCab(part: Part): Part['shapes'] {
  if (!part.id.endsWith('brake-cab')) return part.shapes;
  return part.shapes.map((s) => {
    if (s.kind !== 'box' || s.from.z >= 1.8) return clearOfEndWall(s);
    const bottom = OMK_CAB_DECK + 0.45;
    return clearOfEndWall({
      ...s,
      from: point(s.from.x, s.from.y, bottom),
      size: point(s.size.x, s.size.y, s.size.z + s.from.z - bottom),
    });
  });
}
function steps(side: number) {
  return [
    ...[0, 1].map((i) =>
      box(
        3.56,
        side * (1.3 - i * 0.25) - 0.2,
        OMK_CAB_STEP - 0.045 + i * 0.3,
        0.48,
        0.4,
        0.045,
        0x252a26,
      ),
    ),
    ...[3.63, 3.97].map((x) =>
      box(x - 0.018, side * 1.2 - 0.018, 0.64, 0.036, 0.036, 0.585, 0x252a26),
    ),
  ];
}
function rail(a: number, b: number) {
  const x = 4.165;
  return [
    ...[a, b].map((y) =>
      tube(
        point(x, y, OMK_CAB_DECK),
        point(x, y, OMK_CAB_DECK + 0.98),
        0.022,
        0x252a26,
      ),
    ),
    ...[0.25, 0.98].map((z) =>
      tube(
        point(x, a, OMK_CAB_DECK + z),
        point(x, b, OMK_CAB_DECK + z),
        0.022,
        0x252a26,
      ),
    ),
  ];
}
