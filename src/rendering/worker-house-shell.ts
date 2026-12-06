import { workerWallTrim } from './worker-house-trim';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, surface } from './platform-primitives';
import {
  WORKER_HOUSE as H,
  houseWalls,
  houseWidth,
  houseWindow,
} from './worker-house-layout';
import type { HouseOpening } from './worker-house-layout';
import { workerOpening } from './worker-house-openings';

export function workerHouseShell(
  units: number,
  walls = houseWalls(units),
): Part[] {
  const w = houseWidth(units);
  return [
    {
      id: 'house:foundation',
      parent: 'house',
      origin: point(),
      shapes: [
        box(-w / 2, -H.depth / 2, 0, w, H.depth, H.base, 0x855840, 'hutBrick'),
      ],
    },
    ...walls.flatMap(wallParts),
    ...gableParts(units),
  ];
}
function wallParts(w: ReturnType<typeof houseWalls>[number]): Part[] {
  const parent = `house:${w.id}`;
  return [
    {
      id: parent,
      parent: 'house',
      origin: w.origin,
      yaw: w.yaw,
      shapes: [...wallPanels(w.width, w.openings), ...workerWallTrim(w.width)],
    },
    ...w.openings.map((o, i) => workerOpening(parent, String(i), o)),
  ];
}
function wallPanels(width: number, openings: HouseOpening[]) {
  let edge = -width / 2;
  const shapes: Part['shapes'] = [];
  for (const o of openings) {
    const left = o.x - o.width / 2,
      right = o.x + o.width / 2;
    if (left > edge)
      shapes.push(wallBox(edge, H.base, left - edge, H.eave - H.base));
    if (o.z > H.base) shapes.push(wallBox(left, H.base, o.width, o.z - H.base));
    shapes.push(
      wallBox(left, o.z + o.height, o.width, H.eave - o.z - o.height),
    );
    edge = right;
  }
  if (edge < width / 2)
    shapes.push(wallBox(edge, H.base, width / 2 - edge, H.eave - H.base));
  return shapes;
}
function wallBox(x: number, z: number, width: number, height: number) {
  return box(x, -0.24, z, width, 0.24, height, 0xa2654b, 'hutBrick');
}
function gableParts(units: number): Part[] {
  return [-1, 1].flatMap((s) => {
    const id = `house:gable:${s}`;
    return [
      {
        id,
        parent: 'house',
        origin: point((s * houseWidth(units)) / 2),
        yaw: s < 0 ? Math.PI / 2 : -Math.PI / 2,
        shapes: gablePanels(),
      },
      ...[-1.1, 1.1].map((x, i) =>
        workerOpening(id, String(i), houseWindow(x, 4.12, 0.7, 0.85)),
      ),
    ];
  });
}
function gablePanels() {
  const levels = [H.eave, 4.12, 4.97, H.eave + H.rise],
    shapes: Part['shapes'] = [];
  for (let i = 0; i < levels.length - 1; i++) {
    const a = levels[i],
      b = levels[i + 1],
      span =
        i === 1
          ? [
              [-10, -1.45],
              [-0.75, 0.75],
              [1.45, 10],
            ]
          : [[-10, 10]];
    for (const [left, right] of span)
      shapes.push(gableStrip(a, b, left, right));
  }
  return shapes;
}
function gableStrip(a: number, b: number, left: number, right: number) {
  const half = (z: number) => (H.depth / 2) * (1 - (z - H.eave) / H.rise);
  return surface(
    [
      point(Math.max(left, -half(a)), 0, a),
      point(Math.min(right, half(a)), 0, a),
      point(Math.min(right, half(b)), 0, b),
      point(Math.max(left, -half(b)), 0, b),
    ],
    0xa2654b,
    'hutBrick',
  );
}
