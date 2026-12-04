import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { stationWindow, stationOculus } from './station-windows';
import { STATION_MODULES } from './station-model';
import type { StationModule } from './station-model';

export function stationOpenings(m: StationModule): Part[] {
  const d = STATION_MODULES[m.kind];
  return [
    ...facadeBandParts(m),
    ...[0, Math.PI].flatMap((yaw, side) => facade(m, yaw, side)),
    ...(m.left ? sideWindows(m, Math.PI / 2, -d.width / 2) : []),
    ...(m.right ? sideWindows(m, -Math.PI / 2, d.width / 2) : []),
  ];
}
function facade(m: StationModule, yaw: number, side: number): Part[] {
  const d = STATION_MODULES[m.kind],
    main = m.kind === 'hall' || m.kind === 'tower';
  const bays =
    m.kind === 'annex' ? [-0.95, 0.95] : [-d.width / 3.2, 0, d.width / 3.2];
  const rows: Part[] = Array.from(
    { length: d.floors - Number(m.kind === 'tower') },
    (_, floor) =>
      bays.map((x, i) => ({
        id: `${m.id}:opening:${side}-${floor}-${i}`,
        parent: m.id,
        origin: point(x, (side ? -1 : 1) * (d.depth / 2 + 0.01)),
        yaw,
        shapes: stationWindow(
          main && floor === 0 && i === 1 ? 1.4 : 1.0,
          (main && floor === 0 && i === 1 ? 0.38 : 0.65) + floor * 3,
          main && floor === 0 && i === 1,
        ),
      })),
  ).flat();
  if (m.kind === 'tower') rows.push(...upperWindows(m, yaw, side));
  if (main) rows.push(detailsPart(m, yaw, side));
  return rows;
}
function sideWindows(m: StationModule, yaw: number, x: number): Part[] {
  const d = STATION_MODULES[m.kind];
  return Array.from({ length: d.floors }, (_, floor) =>
    [-1.6, 1.6].map((y, i) => ({
      id: `${m.id}:opening:end-${x}-${floor}-${i}`,
      parent: m.id,
      origin: point(x, y),
      yaw,
      shapes: stationWindow(0.9, 0.65 + floor * 3),
    })),
  ).flat();
}
function facadeDetails() {
  return [
    box(-1.5, 0.08, 3.14, 3.0, 0.07, 0.34, 0xeee9d9),
    tube(point(-1.2, 0.09, 2.65), point(-1.2, 0.16, 2.65), 0.32, 0x34483e),
    tube(point(-1.2, 0.165, 2.65), point(-1.2, 0.18, 2.65), 0.275, 0xeee9d9),
    tube(point(-1.2, 0.19, 2.65), point(-1.2, 0.19, 2.83), 0.015, 0x303a33),
    tube(point(-1.2, 0.19, 2.65), point(-1.07, 0.19, 2.6), 0.019, 0x303a33),
  ];
}

function detailsPart(m: StationModule, yaw: number, side: number): Part {
  const d = STATION_MODULES[m.kind];
  return {
    id: `${m.id}:opening:details-${side}`,
    parent: m.id,
    origin: point(0, (side ? -1 : 1) * (d.depth / 2 + 0.02)),
    yaw,
    shapes: facadeDetails(),
  };
}

function facadeBandParts(m: StationModule): Part[] {
  const d = STATION_MODULES[m.kind];
  const faces = [
    { x: 0, y: d.depth / 2 + 0.02, yaw: 0, width: d.width },
    { x: 0, y: -d.depth / 2 - 0.02, yaw: Math.PI, width: d.width },
    ...(m.left
      ? [{ x: -d.width / 2 - 0.02, y: 0, yaw: Math.PI / 2, width: d.depth }]
      : []),
    ...(m.right
      ? [{ x: d.width / 2 + 0.02, y: 0, yaw: -Math.PI / 2, width: d.depth }]
      : []),
  ];
  return faces.map((face, i) => ({
    id: `${m.id}:opening:bands-${i}`,
    parent: m.id,
    origin: point(face.x, face.y),
    yaw: face.yaw,
    shapes: Array.from({ length: d.floors + 1 }, (_, floor) =>
      facadeBand(face.width, Math.min(floor * 3, d.floors * 3 - 0.36) + 0.38),
    ).flat(),
  }));
}
function facadeBand(width: number, z: number) {
  const strip = (from: number, to: number, y: number, color: number) =>
    surface(
      [
        point(-width / 2, y, z + from),
        point(width / 2, y, z + from),
        point(width / 2, y, z + to),
        point(-width / 2, y, z + to),
      ],
      color,
      color === 0xbba06e ? 'stationOchreBrick' : 'stationPaint',
    );
  return [strip(0, 0.08, 0.025, 0x856f49), strip(0.08, 0.22, 0.065, 0xbba06e)];
}

function upperWindows(m: StationModule, yaw: number, side: number): Part[] {
  const y = (side ? -1 : 1) * (STATION_MODULES[m.kind].depth / 2 + 0.01);
  return [
    ...[-0.55, 0.55].map((x, i) => ({
      id: `${m.id}:opening:attic-${side}-${i}`,
      parent: m.id,
      origin: point(x, y),
      yaw,
      shapes: stationWindow(0.65, 7.1, false, 1.3),
    })),
    ...[-2.2, 2.2].map((x, i) => ({
      id: `${m.id}:opening:oculus-${side}-${i}`,
      parent: m.id,
      origin: point(x, y),
      yaw,
      shapes: stationOculus(7.7),
    })),
  ];
}
