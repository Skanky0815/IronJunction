import { handSwitchParts } from './hand-switch-model';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import {
  lanternSymbolParts,
  slipLanternSymbolParts,
} from './switch-lantern-symbols';
import type { LanternSide } from './switch-lantern-symbols';
import {
  groundSignalAngle,
  GROUND_SIGNAL_DURATION,
} from './ground-signal-motion';

export const LANTERN_DURATION = GROUND_SIGNAL_DURATION;
export function lanternAngle(
  side: LanternSide,
  branch: boolean,
  elapsed: number | null,
) {
  const target = branch ? (side * Math.PI) / 2 : 0;
  return elapsed === null
    ? target
    : groundSignalAngle(branch ? 0 : (side * Math.PI) / 2, target, elapsed);
}
export function switchLanternParts(
  side: LanternSide,
  angle: number,
  yaw = 0,
  hand: false | LanternSide = false,
  slip = false,
) {
  const parts: Part[] = [
    lanternRoot(),
    lanternSupport(),
    lanternHead(angle),
    ...(slip ? slipLanternSymbolParts() : lanternSymbolParts(side)),
    ...(hand ? handSwitchParts(angle / ((side * Math.PI) / 2), hand) : []),
  ];
  return placeAssembly({ id: 'switch-lantern', parts }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), yaw),
    angle: p.angle + yaw,
  }));
}
function lanternSupport(): Part {
  return {
    id: 'lantern-support',
    parent: 'switch-lantern',
    origin: point(),
    shapes: supportShapes(),
  };
}
function lanternHead(angle: number): Part {
  return {
    id: 'lantern-head',
    parent: 'switch-lantern',
    origin: point(0, 0, 0.25),
    yaw: angle,
    shapes: headShapes(),
  };
}
function lanternRoot(): Part {
  return {
    id: 'switch-lantern',
    origin: point(),
    shapes: [],
    anchors: {
      ground: point(),
      pivot: point(0, 0, 0.25),
      mechanical: point(0, -0.18, 0.1),
    },
  };
}

function supportShapes(): Part['shapes'] {
  return [
    box(-0.21, -0.18, 0, 0.42, 0.36, 0.06, 0x8e8d7b, 'stone'),
    box(-0.15, -0.14, 0.06, 0.3, 0.28, 0.04, 0x444b3e),
    tube(point(0, 0, 0.1), point(0, 0, 0.28), 0.024, 0x636b58),
    box(-0.08, -0.08, 0.22, 0.16, 0.16, 0.035, 0x4c5546),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((y) =>
        box(
          x * 0.12 - 0.013,
          y * 0.11 - 0.013,
          0.1,
          0.026,
          0.026,
          0.012,
          0x9a967e,
        ),
      ),
    ),
  ];
}
function headShapes(): Part['shapes'] {
  return [
    box(-0.14, -0.14, 0, 0.28, 0.28, 0.34, 0x343e31),
    ...[-1, 1].flatMap((x) =>
      [-1, 1].map((y) =>
        box(
          x * 0.14 - 0.012,
          y * 0.14 - 0.012,
          0,
          0.024,
          0.024,
          0.34,
          0x59644e,
        ),
      ),
    ),
    ...roofShapes(),
    tube(point(-0.055, 0, 0.4), point(-0.055, 0, 0.49), 0.009, 0x69735d),
    tube(point(-0.055, 0, 0.49), point(0.055, 0, 0.49), 0.009, 0x69735d),
    tube(point(0.055, 0, 0.49), point(0.055, 0, 0.4), 0.009, 0x69735d),
  ];
}
function roofShapes() {
  const corners = [
    point(-0.165, -0.165, 0.34),
    point(0.165, -0.165, 0.34),
    point(0.165, 0.165, 0.34),
    point(-0.165, 0.165, 0.34),
  ];
  return corners.map((p, i) =>
    surface([p, corners[(i + 1) % 4], point(0, 0, 0.405)], 0x46523e),
  );
}
