import { roundLog } from './round-log';
import { boardCraneMast as mast } from './board-crane-placement';
import { point, type PlacedPart, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { boardRow } from './cargo-boards';
import { placedPersonnel } from './personnel-model';

const iron = 0x383a35;
const steel = 0x67665b;
const wood = 0x97683c;
const rope = 0x362d23;

const radius = Math.hypot(mast.x, mast.y);
const swing = Math.atan2(mast.y, -mast.x);
const top = 6.05;
const sides = [-1, 1];
const part = (
  id: string,
  position: Vec3,
  shapes: PlacedPart['shapes'],
  angle = 0,
): PlacedPart => ({
  id: 'board-crane:' + id,
  origin: point(),
  position,
  shapes,
  angle,
});

function pedestal() {
  const shaft = (a: number, b: number, r: number, c: number) =>
    tube(point(0, 0, a), point(0, 0, b), r, c);
  return part('base', mast, [
    box(-0.68, -0.68, -0.1, 1.36, 1.36, 0.34, 0x948978),
    shaft(0.24, 0.35, 0.55, iron),
    shaft(0.35, 0.68, 0.38, steel),
    shaft(0.68, 4.81, 0.205, iron),
    ...[0.68, 1.4, 4.56, 4.8].map((z) => shaft(z, z + 0.09, 0.26, steel)),
    ...sides.flatMap((x) =>
      sides.map((y) =>
        tube(
          point(x * 0.32, y * 0.32, 0.33),
          point(x * 0.32, y * 0.32, 0.4),
          0.045,
          steel,
        ),
      ),
    ),
  ]);
}

function winch() {
  return [
    ...sides.map((y) => box(-0.91, y * 0.25 - 0.04, 0.82, 1, 0.08, 0.54, iron)),
    tube(point(-0.64, -0.39, 1.1), point(-0.64, 0.39, 1.1), 0.21, steel),
    tube(point(-0.64, -0.26, 1.1), point(-0.64, 0.26, 1.1), 0.215, rope),
    tube(point(-0.64, -0.41, 1.1), point(-0.39, -0.41, 1.2), 0.04, iron),
    tube(point(-0.39, -0.41, 1.2), point(-0.39, -0.69, 1.2), 0.04, wood),
    tube(point(-0.85, 0, 1.1), point(-0.22, 0, 4.93), 0.026, rope),
    tube(point(-0.22, 0, 4.93), point(radius, 0, top + 0.16), 0.026, rope),
  ];
}

function derrick(angle: number) {
  return part(
    'jib',
    mast,
    [
      ...winch(),
      ...boom(),
      tube(point(radius, -0.1, top), point(radius, 0.1, top), 0.16, steel),
      tube(point(-0.12, -0.11, 4.79), point(-0.12, 0.11, 4.79), 0.14, iron),
    ],
    angle,
  );
}

function hoist(at: Vec3) {
  return part('hoist', at, [
    tube(point(), point(0, 0, top - at.z), 0.027, rope),
    tube(point(0, -0.08, 0), point(0, 0.08, 0), 0.12, iron),
    tube(point(), point(0, 0, -0.19), 0.04, steel),
    tube(point(0, 0, -0.19), point(0.09, 0, -0.13), 0.036, steel),
  ]);
}

function timberLayer(logs: boolean, z: number) {
  if (logs)
    return [-0.225, 0.225].flatMap((y) =>
      roundLog(-2.2, 2.2, y, z + 0.22, 0.22),
    );
  return [
    ...boardRow(3.7, 0.93, 3, z, 0.13),
    ...boardRow(3.7, 0.93, 3, z + 0.13, 0.13),
  ];
}
function bundle(at: Vec3, logs: boolean) {
  const sling = (x: number, y: number) => point(x, y, 0);
  return part('bundle', at, [
    ...timberLayer(logs, 0),
    ...sides.flatMap((s) => [
      tube(sling(s * 1.25, -0.48), sling(s * 1.25, 0.48), 0.032, rope),
      ...sides.flatMap((y) => {
        const corner = point(s * 1.25, y * 0.48, logs ? 0.46 : 0.29);
        return [
          tube(sling(s * 1.25, y * 0.48), corner, 0.032, rope),
          tube(corner, point(0, 0, 1.29), 0.032, rope),
        ];
      }),
    ]),
  ]);
}

function ease(t: number, a: number, b: number) {
  const f = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return f * f * (3 - 2 * f);
}

export function craneMotion(
  time: number,
  pickup: number,
  deck: number,
  z = 0,
  logs = false,
) {
  const t = (time % 18) / 18;
  const angle = swing * (1 - 2 * (ease(t, 0.22, 0.46) - ease(t, 0.74, 0.98)));
  const x = mast.x + radius * Math.cos(angle),
    y = mast.y + radius * Math.sin(angle);
  const height =
    3.92 -
    (3.92 - pickup) * (ease(t, 0, 0.09) - ease(t, 0.11, 0.22)) -
    (3.92 - deck) * (ease(t, 0.46, 0.58) - ease(t, 0.62, 0.74));
  const parts = [derrick(angle), hoist(point(x, y, height + 1.46))];
  if (t >= 0.1 && t < 0.6) parts.push(bundle(point(x, y, height), logs));
  return z
    ? parts.map((p) => ({
        ...p,
        position: { ...p.position, z: p.position.z + z },
      }))
    : parts;
}

export function boardCraneBase(layers: number, staffed: boolean, logs = false) {
  const parts = [pedestal()];
  if (!staffed) return parts;
  return [
    ...parts,
    part('stock', point(0, 2 * mast.y), [
      ...sides.map((s) =>
        box(1.3 * s - 0.1, -0.55, 0, 0.2, 1.1, 0.15, wood, 'timber'),
      ),
      ...Array.from({ length: layers }, (_, i) =>
        timberLayer(logs, 0.15 + i * (logs ? 0.44 : 0.26)),
      ).flat(),
    ]),
    ...placedPersonnel('brakeman', point(-4.2, 2.4), 0.5),
    ...placedPersonnel('brakeman', point(2.45, 5.25), Math.PI),
  ];
}

function boom() {
  return [
    ...sides.flatMap((s) => [
      tube(
        point(0, s * 0.22, 1.48),
        point(radius, s * 0.115, top),
        0.105,
        wood,
        'timber',
      ),
      tube(point(0, s * 0.2, 4.57), point(radius, s * 0.115, top), 0.04, iron),
      tube(
        point(0, s * 0.2, 4.57),
        point(radius * 0.54, s * 0.16, 3.94),
        0.065,
        iron,
      ),
    ]),
  ];
}
