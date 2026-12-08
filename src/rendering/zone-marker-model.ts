import { placeAssembly, point } from './modular/assembly';
import type { Assembly } from './modular/assembly';
import { box } from './platform-primitives';
import { SHED_STONE } from './engine-shed-layout';

export const ZONE_STONE = {
  length: 0.44,
  width: 0.34,
  height: 0.22,
  sunk: 0.05,
  paint: 0.035,
  white: 0xe9e5d7,
} as const;

function stoneShapes() {
  const s = ZONE_STONE,
    top = s.height - s.sunk;
  return [
    box(
      -s.length / 2,
      -s.width / 2,
      -s.sunk,
      s.length,
      s.width,
      s.height,
      SHED_STONE,
      'platformStone',
    ),
    box(
      -s.length / 2 + 0.03,
      -s.width / 2 + 0.03,
      top,
      s.length - 0.06,
      s.width - 0.06,
      s.paint,
      s.white,
    ),
  ];
}

export function zoneMarkerAssembly(yaw = 0): Assembly {
  return {
    id: 'zone-marker',
    parts: [
      {
        id: 'stone',
        origin: point(),
        yaw,
        shapes: stoneShapes(),
        anchors: {
          ground: point(),
          top: point(0, 0, ZONE_STONE.height - ZONE_STONE.sunk),
        },
      },
    ],
  };
}

export function zoneMarkerParts(yaw = 0) {
  return placeAssembly(zoneMarkerAssembly(yaw), {});
}

export const ZONE_EDGE_MARK = { along: 0.16, across: 0.6, paint: 0.012 };

export function zoneEdgeMarkParts(yaw: number, height: number) {
  const m = ZONE_EDGE_MARK,
    x = -m.along / 2;
  return placeAssembly(
    {
      id: 'zone-edge-mark',
      parts: [
        {
          id: 'paint',
          origin: point(),
          yaw,
          shapes: [
            box(x, 0, height, m.along, m.across, m.paint, ZONE_STONE.white),
            box(x, -m.paint, 0, m.along, m.paint, height, ZONE_STONE.white),
          ],
          anchors: { ground: point(), top: point(0, 0, height) },
        },
      ],
    },
    {},
  );
}
