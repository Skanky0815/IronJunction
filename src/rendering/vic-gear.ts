import { flatRod } from './flat-rod';
import { sideBoards } from './loco-running-boards';
import { VIC } from '../shared/vic-geometry';
import { T11_CROSSHEAD, t11CrossheadGuide } from './t11-crosshead';
import { point as p, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { t11Wheel } from './t11-wheel';
import { T11 as c, t11Part } from './t11-spec';
import { t11ValveLink } from './t11-kinematics';
import { coupledMotion } from './coupled-motion';
import {
  COUPLING_PIVOT_INSET,
  screwCouplingPart,
} from './screw-coupling-model';

export const boilerAxis = VIC.boilerZ;
export const frameRed = 0x762e24;
export const olive = 0x485039,
  black = 0x232528,
  sides = [-1, 1];
export const drive = {
  axles: [-1.75, 0.1, 2.25],
  radius: VIC.radius,
  pivotX: 1.55,
  pivotZ: 1.24,
  connectingLength: 2.54,
  pistonZ: 0.88,
  eccentricLength: 1.44,
  returnCrankAdvance: Math.PI / 3,
  combinationLength: 1.15,
  slideZ: 1.36,
  unionZ: 0.76,
};
export function part(id: string, shapes: Part['shapes'], origin = p()): Part {
  return {
    ...t11Part(
      id,
      shapes
        .map(finish)
        .map((q) =>
          q.color === olive ? { ...q, material: 'locomotivePaint' } : q,
        ),
      origin,
    ),
    id: 'vic:' + id,
    parent: 'vic',
  };
}
function wheels(x: number, phase: number, drive: Drive, runner: number) {
  const driven = drive.axles.includes(x),
    r = driven ? drive.radius : runner;
  return sides.flatMap((s) =>
    t11Wheel(
      x,
      r,
      s,
      driven,
      (phase * drive.radius) / r,
      true,
      x === drive.axles[1],
    ).map((w) => ({
      ...w,
      shapes: w.shapes.map(finish),
      id: w.id.replace('t11:', 'vic:'),
      parent: 'vic',
    })),
  );
}
const guide = {
  ...T11_CROSSHEAD,
  rear: 2.07,
  front: 3.24,
  bottom: 1.02,
  top: 1.14,
  deck: 1.64,
  piston: drive.pistonZ - 0.12,
  green: black,
};
function cylinder(s: number) {
  const y = 1.14 * s;
  return part('cylinder:' + s, [
    tube(p(3.24, y, 0.88), p(4.12, y, 0.88), 0.39, black),
    box(3.24, y - 0.36, 0.88, 0.88, 0.72, 0.59, black),
    ...[3.19, 4.08].map((x) =>
      tube(p(x, y, 0.88), p(x + 0.08, y, 0.88), 0.408, black),
    ),
    tube(p(4.16, y, 0.88), p(4.28, y, 0.88), 0.111, black),
    ...t11CrossheadGuide(s, guide),
    tube(p(1.55, s * 0.61, 1.24), p(1.55, s * 1.24, 1.24), 0.064, c.darkRed),
    tube(p(3.69, y, 1.46), p(3.69, y, 2.57), 0.168, black),
    tube(p(3.69, y, 2.46), p(3.69, 0, 2.46), 0.168, black),
  ]);
}
function steps(s: number, offset: number) {
  const y = s * 1.41;
  return part('steps:' + s, [
    ...[-4.07, -3.53].map((x) =>
      tube(p(x, y, 0.37), p(x, y, 1.48), 0.032, c.darkRed),
    ),
    ...[0.36, 0.74, 1.12].map((z) =>
      box(-4.11, y - 0.116, z, 0.62, 0.232, 0.054, c.darkRed),
    ),
    ...railGuards(s, -4.86, 5.27 - 2 * offset),
  ]);
}
export function railGuards(s: number, rear: number, front: number) {
  return [rear, front].flatMap((x) => [
    box(x, s * 0.7175 - 0.055, 0.09, 0.09, 0.11, 1, c.darkRed),
    box(x, s * 0.65 - 0.06, 0.94, 0.09, 0.12, 0.13, c.darkRed),
  ]);
}
function rearParts(s: number, offset: number) {
  return [rearBox(s), steps(s, offset)].map((a) => ({
    ...a,
    origin: p(offset),
  }));
}
const frameWidth = 1.24;
function lowerFrame(s: number) {
  const y = s * (frameWidth / 2 - 0.04) - 0.04;
  return [
    box(-2.54, y, 0.54, 6.7, 0.08, 0.35, c.darkRed),
    box(-4.74, y, 0.48, 1.08, 0.08, 0.41, c.darkRed),
    box(4.16, y, 0.48, 1.08, 0.08, 0.41, c.darkRed),
    box(-4.91, y, 0.75, 0.17, 0.08, 0.14, c.darkRed),
  ];
}
function rearBox(s: number) {
  const y = s * 1.35;
  return part('rear-box:' + s, [
    box(-5.65, s * 0.975 - 0.365, 0.84, 0.885, 0.73, 0.54, c.darkRed),
    box(-4.765, s * 0.975 - 0.365, 1.065, 0.61, 0.73, 0.315, c.darkRed),
    box(-5.65, y - 0.022, 0.88, 0.85, 0.044, 0.405, c.red),
    box(-5.65, y - 0.035, 1.285, 0.875, 0.07, 0.044, c.darkRed),
    box(-5.48, y - 0.029, 1.125, 0.19, 0.058, 0.032, black),
    ...[-5.58, -4.96].map((x) =>
      box(x, y - 0.032, 0.87, 0.094, 0.064, 0.057, c.darkRed),
    ),
  ]);
}
function frame(
  half: number,
  profile: Drive,
  deck: (beam: number) => Part['shapes'],
) {
  const beam = half - 0.65;
  return part('frame', [
    box(
      0.05 - beam,
      -frameWidth / 2,
      0.89,
      2 * beam - 0.1,
      frameWidth,
      0.57,
      c.darkRed,
    ),
    box(-3.66, -frameWidth / 2, 0.43, 1.12, frameWidth, 0.46, c.darkRed),
    ...deck(beam),
    ...beamEnds(beam),
    ...profile.axles.map((x) =>
      tube(p(x, -0.8, profile.radius), p(x, 0.8, profile.radius), 0.1, c.red),
    ),
  ]);
}
function buffers(end: number, half: number) {
  return part(
    'buffers:' + end,
    [
      ...sides.flatMap((s) => {
        const at = (d: number) => p(end * d, s * 0.875, 1.04);
        return [
          tube(at(0), at(0.29), 0.105, black),
          tube(at(0.29), at(0.6), 0.065, 0x6b7060),
          tube(at(0.6), at(0.65), 0.19, black),
        ];
      }),
      box(-0.04, -0.11, 0.94, 0.08, 0.22, 0.2, black),
    ],
    p(end * (half - 0.65), 0, 0.01),
  );
}
type Drive = typeof drive;
export function gear(
  phase: number,
  g = { length: VIC.length, runner: 0.495, axles: [-4.2, ...drive.axles, 4.7] },
  profile: Drive = drive,
  offset = 0,
  deck: (beam: number) => Part['shapes'] = steppedDeck,
  rear: (s: number, offset: number) => Part[] = rearParts,
) {
  return [
    frame(g.length / 2, profile, deck),
    ...g.axles.flatMap((x) => wheels(x, phase, profile, g.runner)),
    ...sides.flatMap((s) => [
      buffers(s, g.length / 2),
      {
        ...part(
          'hook:' + s,
          screwCouplingPart('hang').shapes,
          p(s * (g.length / 2 - COUPLING_PIVOT_INSET)),
        ),
        yaw: s < 0 ? Math.PI : 0,
      },
      ...rear(s, offset),
      cylinder(s),
      ...coupledMotion(s, phase, profile, part, 3.3, guide),
      rocker(s, phase, profile),
    ]),
  ];
}

function finish(q: Part['shapes'][number]) {
  if (q.color === c.darkRed || q.color === c.red)
    return { ...q, color: frameRed, material: 'locomotivePaint' as const };
  if (q.color === c.greenLight) return { ...q, color: 0xd9d3c3 };
  if (q.color === c.gearSteel) return { ...q, color: 0xc0bbae };
  return q;
}

function runningBoard() {
  return [
    ...sideBoards(box(-2.84, -1.48, 1.64, 3.66, 2.96, 0.09, black), 0.59),
    ...sideBoards(box(0.82, -0.94, 1.64, 1.14, 1.88, 0.09, black), 0.59),
    ...sideBoards(box(1.96, -1.48, 1.64, 1.26, 2.96, 0.09, black), 0.59),
    ...sides.flatMap((s) => [
      box(0.82, s * 1.46 - 0.02, 1.68, 1.14, 0.04, 0.05, black),
      tube(p(1.23, s * 0.94, 1.85), p(1.23, s * 1.37, 1.85), 0.033, black),
      tube(p(1.23, s * 1.37, 1.85), p(1.23, s * 1.37, 0.57), 0.014, black),
      tube(p(1.23, s * 1.37, 0.57), p(1.23, s * 1.24, 0.5), 0.014, black),
    ]),
  ];
}
function rocker(s: number, phase: number, drive: Drive) {
  const { joint, pivot } = t11ValveLink(s, phase, drive);
  const x = pivot.x + (joint.x - pivot.x) * 2.65;
  const z = pivot.z + (joint.z - pivot.z) * 2.65;
  const y = s * 1.2;
  return part('valve:rocker:' + s, [
    flatRod(joint, p(x, y, z), 0.034, c.gearSteel),
    tube(p(x, y - 0.05, z), p(x, y + 0.05, z), 0.047, c.gearSteel),
    flatRod(
      p(pivot.x, s * 1.24, pivot.z),
      p(1.12, s * 1.24, 1.45),
      0.035,
      c.gearSteel,
    ),
    flatRod(
      p(1.12, s * 1.24, 1.45),
      p(0.91, s * 1.24, 1.69),
      0.035,
      c.gearSteel,
    ),
    tube(p(0.91, s * 0.94, 1.69), p(0.91, s * 1.28, 1.69), 0.046, c.gearSteel),
  ]);
}

function beamEnds(beam: number) {
  return sides.flatMap((s) => [
    box(
      s > 0 ? beam - 0.05 : -beam,
      -1.39,
      0.84,
      0.05,
      2.78,
      s > 0 ? 0.62 : 0.54,
      c.red,
    ),
    box((beam - 0.35) * s - 0.24, -0.58, 1.32, 0.48, 1.16, 0.19, black),
    ...lowerFrame(s),
  ]);
}

function steppedDeck(beam: number) {
  return [
    box(-beam - 0.075, -1.47, 1.38, beam - 2.755, 2.94, 0.09, black),
    ...runningBoard(),
    box(-2.88, -1.47, 1.44, 0.15, 2.94, 0.28, black),
    box(3.18, -1.44, 1.46, beam - 3.14, 2.88, 0.09, black),
    box(-2.84, -0.61, 1.45, 6.06, 1.22, 0.21, c.darkRed),
  ];
}
