import { point, type Box } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { pressed } from './pressed-steel';

const edge = 0x773b30,
  iron = 0x393d38;

function strap(s: number, d: number, z: number, offset: number) {
  return [
    tube(point(0, 0, z - 0.075), point(0, 0, z + 0.075), 0.038, iron),
    box(
      d > 0 ? -0.32 : 0,
      s * (offset + 0.01) - 0.02,
      z - 0.034,
      0.32,
      0.04,
      0.068,
      edge,
    ),
  ];
}

export function steelDoorHandle(
  s: number,
  d: number,
  width: number,
  offset = 0.035,
) {
  return point(-d * (width - 0.066), s * (offset + 0.034), 0.55);
}

export function steelDoorLeaf(
  s: number,
  d: number,
  width: number,
  h: number,
  inside?: number,
) {
  const x = d > 0 ? -width : 0,
    offset = inside === undefined ? 0 : 0.035;
  const handle = steelDoorHandle(s, d, width, offset);
  return [
    doorPanel(x, s, offset, width, h, inside),
    box(x, s * (offset - 0.017) - 0.026, 0, 0.035, 0.052, h, edge),
    ...pressed(x + 0.045, s, offset - 0.043, 0.064, width - 0.095, h - 0.128),
    ...[0.04, h - 0.11].map((z) =>
      box(x, s * (offset - 0.015) - 0.025, z, width, 0.05, 0.07, edge),
    ),
    ...[0.22, h - 0.22].flatMap((z) => strap(s, d, z, offset)),
    tube(
      point(handle.x, handle.y, 0.18),
      point(handle.x, handle.y, h - 0.14),
      0.025,
      iron,
    ),
    tube(handle, point(-d * 0.48, s * (offset + 0.065), 0.45), 0.026, iron),
  ];
}

function doorPanel(
  x: number,
  s: number,
  offset: number,
  width: number,
  h: number,
  inside?: number,
) {
  const panel: Box = box(
    x,
    s * (offset - 0.07) - 0.027,
    0,
    width,
    0.054,
    h,
    0x823c30,
    'coachPaint',
  );
  if (inside !== undefined)
    panel.faceStyles = { [s > 0 ? 'yMin' : 'yMax']: { color: inside } };
  return panel;
}
