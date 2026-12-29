import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { endFittings } from './goods-wagon-frame';
import { COACH_CAB } from './compartment-coach-spec';
import { coachGasTanks } from './compartment-coach-gas-tanks';
import { saxTwoFrame } from './sax-two-axle';
import { saxTwo, ccPart, ccCells, ccDimensions } from './cc-spec';
import type { CcCell, CcVariant } from './cc-spec';

export function ccChassis(variant: CcVariant) {
  const spec = ccDimensions(variant),
    extra = spec.extension;
  return [
    saxTwo(variant) ? saxTwoFrame(spec.halfBody) : ccFrame(extra),
    ...coachGasTanks().map((p) => ({
      ...p,
      origin: saxTwo(variant) ? point(Math.sign(p.origin.x) * 1.25) : p.origin,
      parent: 'cc',
      id: p.id.replace('coach:', 'cc:'),
    })),
    ...[-1, 1].map((end) =>
      ccPart(
        'end:' + end,
        endFittings(end, saxTwo(variant), true, { x: -0.12, y: 1.1 }),
        point(end * (spec.length / 2 - 0.65)),
      ),
    ),
    ...[-1, 1].map((s) =>
      ccPart(
        'running-board:' + s,
        boards(s, ccCells(variant), extra, saxTwo(variant)),
      ),
    ),
  ];
}

function ccFrame(extra: number) {
  return ccPart('frame', [
    box(-8.55 - extra, -1.32, 1.2, 17.1 + extra * 2, 2.64, 0.1, 0x464e3f),
    ...[-1, 1].map((s) =>
      box(
        -8.65 - extra,
        s * 1.15 - 0.07,
        1.0,
        17.3 + extra * 2,
        0.14,
        0.24,
        0x30392f,
      ),
    ),
    ...[-8.5, -6.15, -3, 0, 3, 6.15, 8.5].map((x) =>
      box(
        x + Math.sign(x) * extra - 0.045,
        -1.3,
        1.02,
        0.09,
        2.6,
        0.18,
        0x454c3f,
      ),
    ),
    ...[-1, 1].flatMap((s) => truss(s, extra)),
  ]);
}

function truss(side: number, extra: number) {
  const p = [
    point(-6.15 - extra, side * 0.94, 1.05),
    point(-3.3, side * 0.94, 0.62),
    point(3.3, side * 0.94, 0.62),
    point(6.15 + extra, side * 0.94, 1.05),
  ];
  return [
    ...p.slice(1).map((b, i) => tube(p[i], b, 0.035, 0x343c32)),
    ...[-3.3, 3.3].map((x) =>
      tube(
        point(x, side * 0.94, 0.62),
        point(x, side * 0.94, 1.18),
        0.026,
        0x444c3f,
      ),
    ),
  ];
}
function boards(side: number, cells: CcCell[], extra: number, short: boolean) {
  const pitch = Math.min(8.4, 8.4 + extra) / 8;
  return [
    box(
      -8.82 - extra,
      side * 1.55 - 0.15,
      0.88,
      17.64 + extra * 2,
      0.3,
      0.065,
      0x252a27,
    ),
    ...upperSteps(side, cells, extra).slice(short ? 1 : 0),
    ...Array.from({ length: 17 }, (_, i) =>
      tube(
        point((i - 8) * pitch, side * 1.47, 1.2),
        point((i - 8) * pitch, side * 1.47, 0.87),
        0.022,
        0x252a27,
      ),
    ),
  ];
}

function upperSteps(side: number, cells: CcCell[], extra: number) {
  return [
    box(
      COACH_CAB.doorStart + 3.3 + extra - 0.1,
      side * 1.43 - 0.11,
      1.13,
      0.7,
      0.22,
      0.05,
      0x252a27,
    ),
    ...cells
      .filter((c) => !c.abort)
      .map((c) =>
        box(c.x - 0.34, side * 1.43 - 0.11, 1.13, 0.68, 0.22, 0.05, 0x252a27),
      ),
  ];
}
