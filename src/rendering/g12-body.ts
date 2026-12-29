import { cassel } from '../shared/g12-geometry';
import { earlyDetails } from './g121-details';
import type { EarlyKey } from '../shared/g12-family';
import { G81 } from './g81-spec';
import { CAB_FLOOR } from './cab-interior';
import { boxFaces } from './p8-hatches';
import { tenderFallPlate } from './tender-fall-plate';
import {
  g12 as g,
  lowerBody,
  earlyDrop,
  cabFrameTop,
  ironBlack,
  part,
  sides,
} from './g12-spec';
import { LOCO_PAINT as c } from './loco-paint';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { g81Cab } from './g81-cab';
import { p8Component } from './p8-components';
import { turned } from './s9-hatches';

function cabFloor() {
  return part('cab-floor', [
    surface(
      [
        p(-2.44, -1.23, 1.68),
        p(-0.82, -1.23, 1.68),
        p(-0.82, 1.23, 1.68),
        p(-2.44, 1.23, 1.68),
      ],
      CAB_FLOOR,
      'platformWood',
    ),
  ]);
}
function cabShell(regional: boolean) {
  const shell = p8Component(
    g81Cab(-1.85, true, regional).filter(
      (w) => w.id !== 'g81:fall-plate' && w.id !== 'g81:cab-floor',
    ),
    ({ x, y, z }) =>
      p(
        x < -2.7 ? x - 0.3 : x - 0.6,
        y,
        z === G81.cabFloorZ ? cabFrameTop : z + 0.45,
      ),
  );
  return shell.map((w) => ({
    ...w,
    id: w.id.replace('p8:', 'g12:'),
    parent: 'g12:engine',
  }));
}
function cab(drop: number, regional: boolean) {
  return [
    ...cabShell(regional),
    part(
      'fall-plate',
      tenderFallPlate({
        hinge: -2.42,
        tip: -2.87,
        hingeZ: 1.68,
        tipZ: 1.715 + drop,
        half: 0.61,
      }),
    ),
    cabFloor(),
    vent(),
  ];
}
function vent() {
  return part('cab-vent', [
    box(-2.01, -0.59, 4.1, 1.15, 1.18, 0.15, c.black),
    box(-2.08, -0.63, 4.25, 1.29, 1.26, 0.04, c.roof),
    ...sides.map((s) =>
      tube(
        p(-2.04, s * 0.64, 4.21),
        p(-0.81, s * 0.64, 4.21),
        0.022,
        c.greenLight,
      ),
    ),
  ]);
}
function chimney() {
  const x = g.chimney;
  return part(
    'chimney',
    [
      tube(p(x, 0, 3.83), p(x, 0, 4.02), 0.39, c.black),
      tube(p(x, 0, 4), p(x, 0, 4.54), 0.31, c.black),
      ...[4.18, 4.5].map((z) =>
        tube(p(x, 0, z), p(x, 0, z + 0.05), 0.345, c.black),
      ),
      tube(p(x, 0, 4.55), p(x, 0, 4.555), 0.255, 0x030304),
    ],
    'engine',
    { smoke: p(x, 0, 4.55) },
  );
}
function door() {
  return part('smokebox-door', [
    tube(p(7.54, 0, 3), p(7.63, 0, 3), 0.87, c.black),
    tube(p(7.63, 0, 3), p(7.68, 0, 3), 0.75, c.black),
    tube(p(7.68, 0, 3), p(7.695, 0, 3), 0.703, c.black),
    tube(p(7.68, 0, 3), p(7.75, 0, 3), 0.075, ironBlack),
    tube(p(7.75, -0.19, 3), p(7.75, 0.19, 3), 0.025, ironBlack),
    tube(p(7.75, 0, 2.81), p(7.75, 0, 3.19), 0.025, ironBlack),
    ...[2.62, 3.38].map((z) =>
      box(7.68, -0.79, z, 0.04, 0.7, 0.061, ironBlack),
    ),
    tube(p(7.7, -0.76, 2.56), p(7.7, -0.76, 3.44), 0.04, ironBlack),
    tube(p(7.768, 0.04, 3), p(7.768, 0.728, 3), 0.02, ironBlack),
    tube(p(7.768, 0.728, 3), p(7.635, 0.728, 3), 0.025, ironBlack),
    tube(p(7.768, 0.04, 3), p(7.723, 0.04, 3), 0.025, ironBlack),
    ...Array.from({ length: 12 }, (_, i) => {
      const a = (i * Math.PI) / 6,
        y = Math.sin(a) * 0.805,
        z = 3 + Math.cos(a) * 0.805;
      return tube(p(7.63, y, z), p(7.69, y, z), 0.036, ironBlack);
    }),
  ]);
}
function barrel(early?: EarlyKey) {
  const long = !!early;
  const seam = long ? 7.04 : 5.76,
    end = long ? 7.55 + cassel.extension : 7.55;
  const bands = long ? [1.6, 2.38, 4.76, 6.99] : [1.04, 2.33, 3.57, 4.7, 5.7];
  return part('boiler', [
    tube(p(0.98, 0, 3), p(seam, 0, 3), 0.976, c.green),
    tube(p(seam, 0, 3), p(end, 0, 3), 0.99, c.black),
    ...bands.map((x) => tube(p(x, 0, 3), p(x + 0.051, 0, 3), 0.992, c.black)),
    ...(early
      ? earlyDome(early)
      : [
          tube(p(2.26, 0, 4.04), p(3.43, 0, 4.04), 0.238, c.green),
          ...[2.23, 3.4].map((x) =>
            tube(p(x, 0, 4.04), p(x + 0.057, 0, 4.04), 0.246, c.black),
          ),
        ]),
    ...(early
      ? []
      : [
          tube(p(5.95, 0, 3.95), p(5.95, 0, 4.2), 0.124, c.black),
          tube(p(5.95, 0, 4.2), p(5.95, 0, 4.27), 0.075, c.motion),
        ]),
  ]);
}
function belpaire() {
  return part('firebox', [
    box(-0.82, -0.94, 1.54, 1.87, 1.88, 2.13, c.green),
    box(-0.82, -0.7, 3.66, 1.87, 1.4, 0.32, c.green),
    ...sides.map((s) =>
      tube(p(-0.82, s * 0.68, 3.68), p(1.05, s * 0.68, 3.68), 0.3, c.green),
    ),
    box(-0.75, -0.63, 1.13, 1.89, 1.26, 0.42, c.black),
    ...[0.26, 0.42].map((x) =>
      tube(p(x, 0, 3.98), p(x, 0, 4.32), 0.072, c.motion),
    ),
    box(0.18, -0.12, 4.28, 0.34, 0.24, 0.055, c.green),
    tube(p(-0.4, 0.4, 3.95), p(-0.4, 0.4, 4.28), 0.042, 0xaf8749),
    ...sides.map((s) =>
      box(-0.78, s * 0.941 - 0.017, 3.46, 1.83, 0.034, 0.062, c.black),
    ),
  ]);
}
function sandPipe(x: number, s: number, d: number, early: boolean) {
  const layout = early ? cassel : g;
  const rear = x === layout.sand[0];
  const gap =
    layout.drive + (rear ? 0 : layout.axles[4]) + d * (early ? 0.79 : 0.75);
  const bend = p(gap, s * (s < 0 && rear ? 0.72 : 0.89), early ? 1.68 : 1.98);
  const shoulder = p(x + d * 0.18, s * 0.91, 3.54),
    waist = p(x + d * 0.32, s * 1.013, 3.04);
  const guide = p(gap + 0.07, s * 0.61, 1.51);
  const tip = p(gap + 0.07, s * 0.69, 0.28);
  return [
    tube(p(x, s * 0.722, 3.88), shoulder, 0.024, c.black),
    tube(shoulder, waist, 0.024, c.black),
    ...sandDrop(waist, bend, s, rear),
    tube(bend, guide, 0.022, c.darkRed),
    tube(guide, tip, 0.022, c.darkRed),
    tube(tip, p(gap + d * 0.2, s * 0.72, 0.085), 0.025, c.black),
  ];
}
function sandDrop(
  waist: ReturnType<typeof p>,
  bend: ReturnType<typeof p>,
  s: number,
  rear: boolean,
) {
  if (s > 0 || !rear) return [tube(waist, bend, 0.024, c.black)];
  const knee = p((waist.x + bend.x) / 2, -0.875, 2.48);
  return [tube(waist, knee, 0.024, c.black), tube(knee, bend, 0.024, c.black)];
}
function sandBox(x: number, early: boolean) {
  return part('sand:' + x, [
    box(x - 0.315, -0.44, 3.76, 0.63, 0.88, 0.46, c.green),
    box(x - 0.33, -0.452, 4.12, 0.66, 0.904, 0.046, c.black),
    ...sides.flatMap((s) => [
      tube(p(x, s * 0.42, 3.88), p(x, s * 0.745, 3.88), 0.075, c.black),
      ...sides.flatMap((d) => sandPipe(x, s, d, early)),
    ]),
  ]);
}
export function sandLids(open = 0, positions = g.sand) {
  return positions.map((x) => {
    const hinge = p(x, -0.35, 4.23);
    return turned(
      part(
        'sand-lid:' + x,
        [
          ...boxFaces(box(x - 0.29, -0.35, 4.22, 0.58, 0.7, 0.055, c.green)),
          tube(p(x - 0.1, 0, 4.29), p(x + 0.1, 0, 4.29), 0.025, c.black),
        ],
        'engine',
        { hinge, inlet: p(x, 0, 4.28) },
      ),
      hinge,
      open * 1.5,
      'x',
    );
  });
}
function pipes(s: number, long: boolean) {
  const end = long ? 9.19 : 7.41;
  const z = long ? 3.04 : 3.38;
  const y = s * 1.012;
  return part('pipes:' + s, [
    tube(p(-0.78, y, z), p(end, y, z), 0.025, c.black),
    tube(p(end, y, z), p(end, s * 0.89, z), 0.025, c.black),
    ...(long
      ? [0.16, 1.33, 2.85, 4.15, 5.56, 6.93, 8.52]
      : [0.16, 1.33, 2.85, 4.15, 5.56, 6.93]
    ).map((x) => tube(p(x, s * 0.88, z), p(x, y, z), 0.024, c.black)),
    tube(p(-0.78, s * 0.956, 2.53), p(3.68, s * 0.796, 2.28), 0.032, c.motion),
    tube(p(3.68, s * 0.796, 2.28), p(4.05, s * 0.76, 1.27), 0.032, c.motion),
  ]);
}
function pipeDetails(s: number) {
  const at = (x: number, y: number, z: number) => p(x, s * y, z);
  const run = (x: number) => at(x, 0.788, 3.682);
  const valve = at(4.31, 0.652, 3.855);
  return part('pipe-fittings:' + s, [
    tube(at(1.1, 0.29, 3.94), at(1.1, 0.552, 3.873), 0.046, c.greenLight),
    tube(at(1.1, 0.552, 3.873), run(1.1), 0.046, c.greenLight),
    tube(run(1.1), run(4.31), 0.046, c.greenLight),
    ...[1.23, 2.77, 4.14].flatMap((x) => [
      tube(run(x - 0.036), run(x + 0.036), 0.058, c.black),
      tube(at(x, 0.66, 3.59), run(x), 0.021, c.black),
    ]),
    tube(run(4.31), valve, 0.058, c.greenLight),
    tube(at(4.31, 0.445, 3.777), valve, 0.073, c.green),
    tube(valve, at(4.31, 0.652, 3.93), 0.071, c.black),
    tube(at(4.31, 0.652, 3.93), at(-0.8, 0.652, 3.93), 0.017, c.motion),
    ...[1.25, 3.54].map((x) =>
      tube(at(x, 0.58, 3.76), at(x, 0.652, 3.93), 0.018, c.black),
    ),
  ]);
}
function cylinderCover(s: number) {
  const corners = (z: number, outer: number, inner: number) => [
    p(6.32, s * inner, z),
    p(7.18, s * inner, z),
    p(7.18, s * outer, z),
    p(6.32, s * outer, z),
  ];
  const top = corners(2.84, 1.005, 0.83),
    base = corners(2.036, 1.335, 0.63);
  return part('steam-cover:' + s, [
    ...base.map((point, i) => {
      const j = (i + 1) % 4;
      return surface([point, base[j], top[j], top[i]], c.black);
    }),
    surface(top, c.black),
    box(6.3, s * 1.14 - 0.246, 2.035, 0.9, 0.492, 0.03, c.black),
    box(6.485, s * 1.022 - 0.045, 2.839, 0.53, 0.09, 0.282, c.black),
    ...[2.875, 3.094].map((z) =>
      tube(p(7.22, s * 0.972, z), p(7.22, s * 1.09, z), 0.018, c.black),
    ),
    tube(p(7.22, s * 1.09, 2.875), p(7.22, s * 1.09, 3.094), 0.018, c.black),
  ]);
}
function firemanTank() {
  const at = (x: number) => p(x, -1.133, 2.413);
  return part('fireman-tank', [
    tube(at(0.55), at(2.46), 0.226, c.greenLight),
    ...[0.55, 2.46].flatMap((x, i) => {
      const d = i ? 1 : -1;
      return [
        tube(at(x), at(x + d * 0.052), 0.236, c.black),
        tube(at(x + d * 0.052), at(x + d * 0.085), 0.194, c.greenLight),
        tube(at(x + d * 0.085), at(x + d * 0.148), 0.063, c.motion),
        tube(
          at(x + d * 0.148),
          p(x + d * 0.148, -1.133, 2.105),
          0.036,
          c.black,
        ),
        tube(
          p(x + d * 0.148, -1.133, 2.105),
          p(x + d * 0.148, -0.71, 2.015),
          0.036,
          c.black,
        ),
      ];
    }),
    ...[0.781, 2.225].flatMap((x) => [
      box(x - 0.057, -1.287, 2.034, 0.114, 0.31, 0.217, c.black),
      tube(at(x - 0.026), at(x + 0.026), 0.235, c.green),
    ]),
  ]);
}
function pump() {
  return part('feed-pump', [
    box(1.84, 0.85, 2.04, 0.66, 0.44, 0.28, c.black),
    ...[1.98, 2.42].flatMap((x) => [
      tube(p(x, 1.18, 2.24), p(x, 1.18, 2.76), 0.18, c.black),
      ...[2.29, 2.61, 2.74].map((z) =>
        tube(p(x, 1.18, z), p(x, 1.18, z + 0.045), 0.19, c.black),
      ),
    ]),
    tube(p(1.99, 1.18, 2.77), p(1.99, 1.18, 3.06), 0.04, c.black),
    tube(p(1.99, 1.18, 3.06), p(-0.79, 1.18, 3.06), 0.04, c.black),
    tube(p(2.42, 1.18, 2.76), p(2.56, 1.18, 2.89), 0.038, c.black),
    tube(p(2.56, 1.18, 2.89), p(2.56, 1.18, 3.21), 0.038, c.black),
    tube(p(2.56, 1.18, 3.21), p(2.56, 0.928, 3.21), 0.038, c.black),
  ]);
}
function earlyDome(key: EarlyKey) {
  if (key === 'g121') return [];
  const x = 4.34;
  return [
    tube(p(x, 0, 3.82), p(x, 0, 4.05), 0.49, c.green),
    tube(p(x, 0, 4.04), p(x, 0, 4.33), 0.426, c.green),
    tube(p(x, 0, 4.33), p(x, 0, 4.365), 0.438, c.black),
    tube(p(x, 0, 4.365), p(x, 0, 4.394), 0.365, c.green),
  ];
}
function roundFirebox() {
  return part('firebox', [
    tube(p(-0.82, 0, 3), p(0.98, 0, 3), 0.976, c.green),
    box(-0.82, -0.82, 1.54, 1.86, 1.64, 1.46, c.green),
    box(-0.75, -0.63, 1.13, 1.89, 1.26, 0.42, c.black),
    ...[0.26, 0.42].map((x) =>
      tube(p(x, 0, 3.95), p(x, 0, 4.32), 0.072, c.motion),
    ),
    box(0.18, -0.12, 4.28, 0.34, 0.24, 0.055, c.green),
    tube(p(-0.4, 0.4, 3.83), p(-0.4, 0.4, 4.28), 0.042, 0xaf8749),
  ]);
}
export function g12Body(early?: EarlyKey, regional = false) {
  const body = [
    ...cab(early ? earlyDrop : 0, regional),
    early ? roundFirebox() : belpaire(),
    barrel(early),
    door(),
    ...(early
      ? earlyDetails(early)
      : [chimney(), firemanTank(), ...sides.map(cylinderCover)]),
    ...(early === 'g121'
      ? []
      : (early ? cassel.sand : g.sand).map((x) => sandBox(x, !!early))),
    ...sides.map((s) => pipes(s, !!early)),
    ...(early ? [] : sides.map(pipeDetails)),
    early ? { ...pump(), origin: p(0, 0, -0.36) } : pump(),
  ];
  return early ? body.map(lowerBody) : body;
}
