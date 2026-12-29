import { VIC } from '../shared/vic-geometry';
import { vicAnchors, vicLamp, doorOffset } from './vic-anchors';
import { closed, servicePose, type T18Service } from './t18-service';
import { point as p, placeAssembly } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { smokeboxDoor, steamDome } from './t161-boiler';
import { T161 } from '../shared/t161-geometry';
import { body } from './vic-body';
import { gear, part, sides, olive, black, boilerAxis as z } from './vic-gear';
import { line } from './coupled-motion';

export const vic = VIC;

function boiler() {
  return part('boiler', [
    tube(p(-2.27, 0, z), p(3.28, 0, z), 0.81, olive),
    box(-2.3, -0.74, 1.73, 1.68, 1.48, 1.12, black),
    ...[-0.67, 0.77, 1.91, 3.21].flatMap((x) => [
      tube(p(x, 0, z), p(x + 0.065, 0, z), 0.825, black),
      tube(p(x + 0.024, 0, z), p(x + 0.041, 0, z), 0.828, 0xb23420),
    ]),
    tube(p(-1.22, 0, 3.56), p(-1.22, 0, 3.92), 0.292, olive),
    tube(p(-1.22, 0, 3.92), p(-1.22, 0, 3.98), 0.31, black),
    ...[-1.33, -1.11].map((x) =>
      tube(p(x, 0, 3.97), p(x, 0, 4.12), 0.065, 0xb69256),
    ),
    ...sides.flatMap((s) => [
      tube(p(-2.19, s * 0.868, 3.14), p(4.35, s * 0.868, 3.14), 0.022, black),
      ...[-1.8, -0.25, 1.61, 3, 4.33].map((x) =>
        tube(p(x, s * 0.71, 3.14), p(x, s * 0.87, 3.14), 0.025, black),
      ),
      ...line(
        [
          p(0.12, s * 0.37, 3.89),
          p(0.12, s * 0.85, 3.19),
          p(0.12, s * 0.85, 2.7),
        ],
        black,
        0.032,
      ),
    ]),
  ]);
}
function smoke() {
  return part('smokebox', [
    tube(p(3.27, 0, z), p(4.71, 0, z), 0.823, black),
    tube(p(4.66, 0, z), p(4.73, 0, z), 0.846, black),
    box(3.24, -0.66, 1.54, 1.43, 1.32, 1, black),
    tube(p(4.18, 0, 3.57), p(4.18, 0, 3.71), 0.31, black),
    tube(p(4.18, 0, 3.7), p(4.18, 0, 4.6), 0.206, black),
    tube(p(4.18, 0, 4.59), vic.chimney, 0.244, black),
    tube(p(3.51, 0, 3.64), p(3.51, 0, 3.84), 0.067, black),
    tube(p(3.51, 0, 3.82), p(3.51, 0, 4.02), 0.137, 0x927549),
    tube(p(5.03, -0.74, 1.82), p(5.03, 0.74, 1.82), 0.25, black),
    ...sides.flatMap((s) => [
      box(4.81, s * 0.48 - 0.055, 1.545, 0.44, 0.11, 0.14, black),
      tube(
        p(5.03, s * 0.48 - 0.028, 1.82),
        p(5.03, s * 0.48 + 0.028, 1.82),
        0.263,
        0x363739,
      ),
    ]),
  ]);
}
const lowerLampZ = vicLamp(-1, 1).z;
function lamp(x: number, y: number, h: number, end: number) {
  return [
    box(x - 0.12, y - 0.09, h - 0.324, 0.24, 0.18, 0.27, black),
    tube(p(x - 0.12, y, h), p(x + 0.12, y, h), 0.147, black),
    tube(p(x + 0.12 * end, y, h), p(x + 0.134 * end, y, h), 0.119, 0xf5ebca),
    tube(p(x, y, h + 0.11), p(x, y, h + 0.215), 0.064, black),
  ];
}
export function lamps(end: number) {
  return part(
    'lamps:' + end,
    sides.flatMap((s) => {
      const a = vicLamp(end, s);
      return lamp(a.x, a.y, a.z, end);
    }),
  );
}
export function upperFrontLamp() {
  return part(
    'lamp:1:0',
    [
      box(-0.16, -0.11, -0.36, 0.29, 0.22, 0.04, black),
      tube(p(-0.16, 0, -0.5), p(0.07, 0, -0.35), 0.023, black),
      ...lamp(0, 0, 0, 1),
    ],
    vicLamp(1, 0),
  );
}
export function rearLampMounts() {
  const z = lowerLampZ - 0.36;
  return [
    part(
      'rear-lamp-shelf',
      sides.flatMap((s) => [
        box(-6.29, s * 1.05 - 0.14, z, 0.32, 0.28, 0.05, black),
        tube(
          p(-5.84, s * 1.05, z - 0.19),
          p(-6.22, s * 1.05, z + 0.01),
          0.024,
          black,
        ),
      ]),
    ),
    part('upper-rear-lamp', [
      box(-6.29, -0.14, 2.64, 0.32, 0.28, 0.05, black),
      tube(p(-5.97, 0, 2.45), p(-6.22, 0, 2.65), 0.024, black),
      ...lamp(-6.145, 0, 3, -1),
    ]),
  ];
}
function upper(m: T18Service) {
  const dz = z - T161.boilerZ;
  return [
    ...body(m),
    boiler(),
    smoke(),
    ...sides.map(lamps),
    upperFrontLamp(),
    ...rearLampMounts(),
    {
      ...part(
        'smokebox-door',
        smokeboxDoor().shapes.map((q) =>
          q.color === 0x0e0e10 ? { ...q, color: black } : q,
        ),
        p(doorOffset, 0, dz),
      ),
      anchors: { hinge: T161.doorHinge },
    },
    ...[0.14, 2.6].map((x) =>
      part(
        'dome:' + x,
        steamDome().shapes.map((q) => ({ ...q, color: olive })),
        p(x - 1.71, 0, dz),
      ),
    ),
  ];
}
export function placedVic(
  yaw = 0,
  chassis = false,
  phase = 0,
  m: T18Service = closed,
) {
  const anchors = vicAnchors(phase, chassis);
  const parts = [
    { id: 'vic', origin: p(), yaw, shapes: [], anchors },
    ...gear(phase),
    ...(chassis ? [] : upper(m)),
  ];
  return servicePose(placeAssembly({ id: 'vic', parts }, {}), m, 'vic', 0.134);
}
