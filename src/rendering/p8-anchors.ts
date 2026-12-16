import { P8_TENDER_GAP } from '../shared/p8-geometry';
import { p8BogieDrives } from './p8-bogie-drives';
import { P8_REST, type P8Motion } from './p8-motion';
import {
  P8_WATER_HATCH,
  raiseTenderPoint,
  p8TenderDoorPoint,
} from './p8-tender';
import {
  P8_SAND_INLET,
  P8_SAND_HINGE,
  P8_WATER_HINGE,
} from './p8-hatch-points';
import { point, transform, type Vec3 } from './modular/assembly';
import type { P8Variant } from './p8-model';
import { G81 } from './g81-spec';
import { P8 } from './p8-spec';
export function p8Anchors(
  variant: P8Variant = 'model',
  motion: P8Motion = P8_REST,
): Record<string, Vec3> {
  const drives = p8BogieDrives(motion, variant);
  const anchors = shiftAnchors(
    {
      ...(variant !== 'tender' ? engineAnchors(drives.leadingYaw) : {}),
      ...(variant !== 'engine' ? shiftedTenderAnchors(drives) : {}),
    },
    motion,
  );
  return variant === 'chassis'
    ? Object.fromEntries(
        Object.entries(anchors).filter(([id]) =>
          /^(coupling|buffer|wheel|axle|motion|bogie|drawbar|tender:drawbar)/.test(
            id,
          ),
        ),
      )
    : anchors;
}
function engineAnchors(leadingYaw: number) {
  return {
    ...endAnchors(1),
    ...wheelAnchors('engine', P8.axles, P8.radius),
    ...wheelAnchors('leading', P8.leading, 0.5, P8.leadingCenter, leadingYaw),
    ...cabAnchors(),
    'smoke:chimney': point(7.43, 0, 4.16),
    'sand:front': { ...P8_SAND_INLET },
    'hatch:sand:front': { ...P8_SAND_HINGE },
    'bogie:leading:pivot': point(P8.leadingCenter, 0, 1.16),
    'motion:drive-axle': point(P8.axles[1], 0, P8.radius),
    'drawbar:engine': point(-1.95, 0, 1.04),
    'fitting:whistle': point(-0.04, 0.14, 4),
    'fitting:second': point(0.14, 0.14, 4),
  };
}
export function cabAnchors() {
  return {
    'crew:left': point(-1.7, -0.93, P8.cabFloorZ - 0.12),
    'crew:right': point(-1.7, 0.93, P8.cabFloorZ - 0.12),
    'crew:driver': point(-1.7, 0.95, P8.cabFloorZ - 0.12),
    'crew:fireman': point(-1.7, -0.8, P8.cabFloorZ - 0.12),
    'crew:driver-rest': point(-1.6, 1.31, 2.7),
  };
}
function shiftedTenderAnchors(drives: ReturnType<typeof p8BogieDrives>) {
  return Object.fromEntries(
    Object.entries(tenderAnchors(drives)).map(([id, p]) => [
      id,
      { ...p, x: p.x - P8_TENDER_GAP },
    ]),
  );
}
function tenderAnchors(drives: ReturnType<typeof p8BogieDrives>) {
  return {
    ...endAnchors(-1),
    ...tenderWheelAnchors(drives),
    ...tenderPersonnel(),
    'water:center': { ...P8_WATER_HATCH },
    'hatch:water': { ...P8_WATER_HINGE },
    'coal:fill': point(
      (P8.coalRear + P8.coalFront) / 2,
      0,
      3.08 + P8.tenderRise,
    ),
    'tail:tender:left': point(-8.29, -1.15, 2.72 + P8.tenderRise),
    'tail:tender:right': point(-8.29, 1.15, 2.72 + P8.tenderRise),
    'drawbar:tender': point(-2.78, 0, 1.04),
    'tender:drawbar': point(-2.78, 0, 1.04),
    'bogie:tender:rear:pivot': point(P8.tenderBogieCenters[0], 0, 0.72),
    'bogie:tender:front:pivot': point(P8.tenderBogieCenters[1], 0, 0.72),
  };
}
function tenderWheelAnchors(drives: ReturnType<typeof p8BogieDrives>) {
  return {
    ...wheelAnchors(
      'tender',
      P8.tenderAxles.slice(0, 2),
      0.5,
      P8.tenderBogieCenters[0],
      drives.tenderRearYaw,
    ),
    ...wheelAnchors(
      'tender',
      P8.tenderAxles.slice(2),
      0.5,
      P8.tenderBogieCenters[1],
      drives.tenderFrontYaw,
      2,
    ),
  };
}
function tenderPersonnel() {
  const x = p8TenderDoorPoint(point(G81.tenderDoorEdge + 0.24)).x;
  return {
    'crew:tender:left': raiseTenderPoint(point(x, -1.3, 1.35)),
    'crew:tender:right': raiseTenderPoint(point(x, 1.3, 1.35)),
    'crew:tender:rear-right': point(-8.38, 1.29, 1),
    'door:tender:hinge:left': raiseTenderPoint(
      p8TenderDoorPoint(point(-3.15, -1.245, 1.49)),
    ),
    'door:tender:hinge:right': raiseTenderPoint(
      p8TenderDoorPoint(point(-3.15, 1.245, 1.49)),
    ),
  };
}
export function p8LampPosition(end: number, side: number) {
  return point(
    end > 0 ? 8.44 + P8.frontExtension : P8.rear - 0.02,
    side * 0.99,
    1.55,
  );
}
function endAnchors(end: number) {
  const name = end > 0 ? 'front' : 'rear',
    x = end > 0 ? P8.front : P8.rear;
  return {
    [`coupling:${name}`]: point(x + end * 0.46, 0, 1.04),
    [`couplingTrigger:${name}`]: point(x + end * 0.65, 0, 1.04),
    [`tail:round:${name}`]: point(x + end * 0.67, end * 0.875, 1.04),
    ...Object.fromEntries(
      [-1, 1].flatMap((s) => {
        const side = s < 0 ? 'left' : 'right',
          p = p8LampPosition(end, s);
        return [
          [`buffer:${name}:${side}`, point(x + end * 0.65, s * 0.875, 1.04)],
          [`lamp:${name}:${side}`, p],
          [`light:${name}:${side}`, point(p.x + end * 0.105, p.y, p.z)],
          [`tail:${name}:${side}`, point(p.x, p.y, p.z + 0.16)],
        ];
      }),
    ),
  };
}
function wheelAnchors(
  part: string,
  axles: number[],
  radius: number,
  pivot = 0,
  yaw = 0,
  offset = 0,
): Record<string, Vec3> {
  const anchors: Record<string, Vec3> = {};
  const at = (x: number, y: number, z: number) =>
    transform(point(x - pivot, y, z), point(pivot), yaw);
  axles.forEach((x, i) => {
    anchors[`axle:${part}:${i + offset}`] = at(x, 0, radius);
    for (const side of [-1, 1])
      anchors[`wheel:${part}:${i + offset}:${side}`] = at(x, side * 0.7175, 0);
  });
  return anchors;
}

function shiftAnchors(anchors: Record<string, Vec3>, motion: P8Motion) {
  return Object.fromEntries(
    Object.entries(anchors).map(([id, p]) => {
      const index = Number(id.split(':')[2]);
      const shift = /^(wheel|axle|bogie):leading:/.test(id)
        ? motion.leadingShift
        : /^(wheel|axle):tender:/.test(id)
          ? index < 2
            ? motion.tenderRearShift
            : motion.tenderFrontShift
          : id === 'bogie:tender:rear:pivot'
            ? motion.tenderRearShift
            : id === 'bogie:tender:front:pivot'
              ? motion.tenderFrontShift
              : undefined;
      return [id, shift ? { ...p, x: p.x + shift.x, y: p.y + shift.y } : p];
    }),
  );
}
