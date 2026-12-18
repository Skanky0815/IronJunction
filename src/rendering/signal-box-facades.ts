import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import {
  buildingWindow,
  buildingDoor,
  buildingNameBoard,
} from './building-openings';
import { buildingStoneSteps } from './building-masonry';
import type { SignalBoxLayout } from './signal-box-layout';

export function signalBoxFacades(d: SignalBoxLayout): Part[] {
  return [
    ...[0, Math.PI].flatMap((yaw, side) => longFacade(d, yaw, side)),
    ...[-1, 1].flatMap((side) => endFacade(d, side)),
  ];
}

function longFacade(d: SignalBoxLayout, yaw: number, side: number): Part[] {
  const y = (side ? -1 : 1) * (d.upperDepth / 2 + 0.01);
  return [
    ...upperWindows(d, yaw, side),
    opening(
      `frame-${side}`,
      point(0, y),
      yaw,
      timberFrame(d.upperWidth, d.bays, false),
    ),
    ...(d.bridge ? [] : lowerFacade(d, yaw, side)),
    nameBoard(d, yaw, side),
  ];
}

function upperWindows(d: SignalBoxLayout, yaw: number, side: number): Part[] {
  const y = (side ? -1 : 1) * (d.upperDepth / 2 + 0.01);
  const step = d.width / d.bays;
  const bays = Array.from(
    { length: d.bays },
    (_, i) => -d.width / 2 + step * (i + 0.5),
  );
  return bays.map((x, i) =>
    opening(
      `glass-${side}-${i}`,
      point(x, y),
      yaw,
      buildingWindow(step - 0.36, 1.32, 3.65, 'litGlass'),
    ),
  );
}

function nameBoard(d: SignalBoxLayout, yaw: number, side: number) {
  return opening(
    `name-${side}`,
    point(0, (side ? -1 : 1) * (d.depth / 2 + 0.03)),
    yaw,
    buildingNameBoard(1.3, 2.45, 0.38),
  );
}

function lowerFacade(d: SignalBoxLayout, yaw: number, side: number): Part[] {
  const y = (side ? -1 : 1) * (d.depth / 2 + 0.01);
  return [-d.width / 3, 0, d.width / 3].map((x, i) =>
    opening(
      `lower-${side}-${i}`,
      point(x, y),
      yaw,
      !side && i === 2
        ? buildingDoor()
        : buildingWindow(0.88, 1.12, 0.72, 'litGlass'),
    ),
  );
}

function endFacade(d: SignalBoxLayout, side: number): Part[] {
  const x = side * (d.upperWidth / 2 + 0.01),
    yaw = (-side * Math.PI) / 2;
  return [
    opening(
      `end-glass-${side}`,
      point(x, side > 0 && !d.bridge ? 1.1 : 0),
      yaw,
      buildingWindow(1.1, 1.32, 3.65, 'litGlass'),
    ),
    ...(side > 0 && !d.bridge ? [upperDoor(x, yaw)] : []),
    opening(
      `end-frame-${side}`,
      point(x, 0),
      yaw,
      timberFrame(d.upperDepth, side > 0 && !d.bridge ? 2 : 3),
    ),
    ...(d.bridge
      ? []
      : [
          opening(
            `end-lower-${side}`,
            point(side * (d.width / 2 + 0.01), 0),
            yaw,
            buildingWindow(0.88, 1.12, 0.72, 'litGlass'),
          ),
          ...(side > 0 ? [lowerSteps(d)] : []),
        ]),
  ];
}

function upperDoor(x: number, yaw: number) {
  return opening(
    'upper-door',
    point(x, -0.7),
    yaw,
    buildingDoor().map((s) => ({
      ...s,
      from: point(s.from.x, s.from.y, s.from.z + 2.6),
    })),
  );
}

function lowerSteps(d: SignalBoxLayout): Part {
  return {
    id: 'signal-box:steps',
    parent: 'signal-box',
    origin: point(d.width / 3, d.depth / 2 + 0.01),
    shapes: buildingStoneSteps(1.2, 0.4, 0.72),
    anchors: { threshold: point(0, 0.2, 0.4) },
  };
}

function timberFrame(width: number, bays: number, braced = true) {
  const posts = Array.from(
    { length: bays + 1 },
    (_, i) => -width / 2 + (width * i) / bays,
  );
  return [
    ...[3.02, 3.5, 5.35, 5.7].map((z) =>
      box(-width / 2, 0.08, z, width, 0.13, 0.1, 0x65533b, 'hutTimber'),
    ),
    ...posts.map((x) =>
      box(x - 0.055, 0.08, 3.05, 0.11, 0.13, 2.65, 0x65533b, 'hutTimber'),
    ),
    ...(braced ? diagonalBraces(posts) : []),
  ];
}

function diagonalBraces(posts: number[]) {
  return posts
    .slice(0, -1)
    .map((x, i) =>
      tube(
        point(x + 0.07, 0.12, i % 2 ? 3.52 : 3.12),
        point(posts[i + 1] - 0.07, 0.12, i % 2 ? 3.12 : 3.52),
        0.045,
        0x65533b,
        'hutTimber',
      ),
    );
}

function opening(
  id: string,
  origin: Vec3,
  yaw: number,
  shapes: Part['shapes'],
): Part {
  return {
    id: `signal-box:opening:${id}`,
    parent: 'signal-box',
    origin,
    yaw,
    shapes,
  };
}
