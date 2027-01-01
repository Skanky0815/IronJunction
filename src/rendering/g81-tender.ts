import { g81TenderDoors } from './g81-tender-door';
import { g81WaterHatch } from './g81-water-hatch';
import { g81TenderLining } from './g81-tender-lining';
import { g81TenderRear } from './g81-tender-rear';
import { g81CoalHeap } from './g81-tender-coal';
import { point } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G81, g81Part } from './g81-spec';
export function g81Tender(
  platform = 1.29,
  lining: 'single' | 'triple' = 'triple',
  slopeStart = -3.95,
) {
  return [
    g81Part('tender-tank', tank(), 'tender'),
    g81Part('coal-bunker', bunker(slopeStart), 'tender'),
    ...g81WaterHatch(),
    ...g81TenderDoors().map((door) => ({
      ...door,
      origin: point(0, 0, platform - 1.29),
    })),
    g81Part('tender-lining', g81TenderLining(lining), 'tender'),
    g81Part('tender-rear-equipment', g81TenderRear(), 'tender'),
    g81Part('tender-details', details(platform), 'tender'),
    g81Part('tender-seams', seams(), 'tender'),
  ];
}
function tank() {
  return [
    box(
      G81.tenderTankRear,
      -1.3,
      1.23,
      -3.16 - G81.tenderTankRear,
      2.6,
      G81.tenderDeckZ - 1.29,
      G81.green,
    ),
    box(
      G81.tenderTankRear - 0.02,
      -1.34,
      G81.tenderDeckZ - 0.06,
      -3.13 - G81.tenderTankRear,
      2.68,
      0.06,
      G81.green,
    ),
    ...tankSills(),
  ];
}
function bunker(slopeStart: number) {
  const profile = bunkerProfile(slopeStart);
  return [
    ...bunkerSides(profile),
    ...bunkerEnds(profile),
    ...g81CoalHeap(),
    ...bunkerFrontRim(slopeStart),
    box(-7.22, -1.15, 2.51, 4.02, 2.3, 0.23, 0x30352b, 'coal'),
    ...[-1, 1].map((side) =>
      tube(
        point(-7.3, side * 1.22, 3.15),
        point(slopeStart, side * 1.22, 3.15),
        0.025,
        G81.greenLight,
      ),
    ),
  ];
}
function details(platform: number) {
  return [
    ...[-1, 1].flatMap((s) => [
      tube(
        point(G81.tenderTankRear - 0.04, s * 1.12, 1.3),
        point(G81.tenderTankRear - 0.04, s * 1.12, 2.61),
        0.024,
        G81.green,
      ),
      ...rearSteps(s),
      ...entrySteps(s, platform),
      tube(
        point(-3.14, s * 1.28, 1.26),
        point(-3.14, s * 1.28, 2.85),
        0.024,
        G81.green,
      ),
    ]),
    ...(platform > 1.29
      ? [
          box(-3.15, -1.29, 1.23, 0.52, 2.58, platform - 1.27, G81.red),
          box(-3.15, -1.37, platform - 0.04, 0.52, 2.74, 0.04, G81.black),
        ]
      : [box(-3.17, -0.54, 1.23, 0.55, 1.08, 0.04, G81.black)]),
  ];
}

function seams() {
  return [-1, 1].flatMap(tenderRivets);
}

function bunkerProfile(slopeStart: number) {
  return [
    [-7.3, G81.tenderDeckZ],
    [-3.14, G81.tenderDeckZ],
    [-3.14, 2.82],
    [slopeStart, 3.15],
    [-7.3, 3.15],
  ];
}

function bunkerEnds(profile: number[][]) {
  return profile
    .map(([x, z], i) => {
      const [nx, nz] = profile[(i + 1) % profile.length];
      return surface(
        [
          point(x, -1.165, z),
          point(nx, -1.165, nz),
          point(nx, 1.165, nz),
          point(x, 1.165, z),
        ].reverse(),
        G81.green,
      );
    })
    .filter((_, i) => i !== 2 && i !== 3);
}

function tenderRivets(side: number) {
  return [G81.tenderTankRear + 0.13, -6.35, -4.83, -3.3].flatMap((x) =>
    Array.from({ length: 10 }, (_, i) =>
      tube(
        point(x, side * 1.309, 1.38 + i * 0.1),
        point(x, side * 1.327, 1.38 + i * 0.1),
        0.011,
        G81.greenLight,
      ),
    ),
  );
}

function bunkerSides(profile: number[][]) {
  return [-1, 1].flatMap((side) => {
    const outer = profile.map(([x, z]) => point(x, side * 1.22, z));
    const inner = profile.map(([x, z]) => point(x, side * 1.165, z));
    return [
      surface(side > 0 ? [...outer].reverse() : outer, G81.green),
      surface(side > 0 ? inner : [...inner].reverse(), G81.green),
      ...outer.map((p, i) => {
        const j = (i + 1) % outer.length;
        const edge = [p, outer[j], inner[j], inner[i]];
        return surface(side > 0 ? edge : edge.reverse(), G81.green);
      }),
    ];
  });
}

export function entrySteps(s: number, platform: number) {
  return [
    ...(platform > 1.29
      ? []
      : [box(-3.14, s * 1.18 - 0.12, 1.23, 0.51, 0.24, 0.06, G81.red)]),
    ...(platform > 1.29 ? [0.52, 0.86, 1.19] : [0.52, 0.86]).map((z) =>
      box(-3.14, s * 1.35 - 0.16, z, 0.48, 0.32, 0.045, G81.red),
    ),
    ...[-3.1, -2.72].map((x) =>
      tube(
        point(x, s * 1.35, 0.48),
        point(x, s * 1.35, platform - 0.03),
        0.022,
        G81.red,
      ),
    ),
  ];
}

function rearSteps(s: number) {
  return [
    ...[0.65, 1.0].map((z) =>
      box(-8.4, s * 1.32 - 0.17, z, 0.3, 0.34, 0.035, G81.red),
    ),
    tube(
      point(-8.25, s * 1.32, 0.62),
      point(-8.25, s * 1.32, 1.23),
      0.024,
      G81.red,
    ),
  ];
}

function bunkerFrontRim(slopeStart: number) {
  return [
    ...[-1, 1].map((s) =>
      tube(
        point(slopeStart, s * 1.22, 3.15),
        point(-3.14, s * 1.22, 2.82),
        0.025,
        G81.greenLight,
      ),
    ),
    tube(
      point(-3.14, -1.22, 2.82),
      point(-3.14, 1.22, 2.82),
      0.025,
      G81.greenLight,
    ),
  ];
}

function tankSills() {
  return [
    ...[-1, 1].map((s) =>
      box(
        G81.tenderTankRear + 0.04,
        s * 1.302 - 0.012,
        1.29,
        -3.22 - G81.tenderTankRear,
        0.024,
        0.045,
        G81.greenLight,
      ),
    ),
  ];
}
