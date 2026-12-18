import {
  CROSSING_BARRIER_DISTANCE,
  crossingTrackDuctEnd,
  crossingWinchOutlet,
} from './crossing-layout';
import { point } from './modular/assembly';
import type { Part, Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { wireChannelModel } from './tracks/wire-channel-model';

const TRACK_HALF = 4.3;
const STREET_Y = 5;
const TRACK_DEPTH = 0;
const STREET_DEPTH = -0.045;
const END_LENGTH = 0.9;

export function crossingWireRoute(width: number, spacing = 0): Part[] {
  const track = -crossingTrackDuctEnd(width).x,
    road = width / 2 + 1.3;
  return [
    ...coveredRoute(
      'track',
      point(-track, -TRACK_HALF - spacing),
      point(-track, TRACK_HALF),
      TRACK_DEPTH,
    ),
    ...coveredRoute(
      'road',
      point(-road, STREET_Y),
      point(road, STREET_Y),
      STREET_DEPTH,
    ),
    {
      id: 'crossing:wires',
      origin: point(),
      shapes: exposedWires(width, track, road, spacing),
    },
  ];
}

function coveredRoute(id: string, from: Vec3, to: Vec3, depth: number): Part[] {
  const length = Math.hypot(to.x - from.x, to.y - from.y);
  const model = wireChannelModel('duct', length);
  const parent = `underpass:${id}`;
  return [
    {
      id: parent,
      origin: point((from.x + to.x) / 2, (from.y + to.y) / 2, depth),
      yaw: Math.atan2(to.y - from.y, to.x - from.x),
      shapes: [],
      anchors: model.anchors,
    },
    ...(id === 'track'
      ? model.parts.map((part) => ({
          ...part,
          id: `${parent}:${part.id}`,
          parent,
        }))
      : [-1, 1].flatMap((side) => visibleEnd(parent, length, side))),
  ];
}

function visibleEnd(parent: string, length: number, side: number): Part[] {
  const offset = (side * (length - END_LENGTH)) / 2;
  const model = wireChannelModel('duct', END_LENGTH, [side < 0, side > 0]);
  return model.parts.map((p) => ({
    ...p,
    id: `${parent}:end:${side}:${p.id}`,
    parent,
    origin: point(p.origin.x + offset, p.origin.y, p.origin.z),
  }));
}

function exposedWires(
  width: number,
  track: number,
  road: number,
  spacing: number,
): Part['shapes'] {
  const pivot = width / 2 + 0.4;
  const barrier = CROSSING_BARRIER_DISTANCE;
  const outlet = crossingWinchOutlet(width);
  const segments = [
    [outlet.x, outlet.y - spacing, outlet.x, -barrier - spacing],
    [-track, TRACK_HALF, -track, STREET_Y],
    [-track, STREET_Y, -road, STREET_Y],
    [road, STREET_Y, road, barrier],
    [road, barrier, pivot, barrier],
    [outlet.x, -barrier - spacing, -pivot, -barrier - spacing],
  ];
  return [-0.035, 0.035].flatMap((d) => [
    ...segments.map(([x, y, endX, endY]) => wireSegment(x, y, endX, endY, d)),
    ...wireDrops(track, road, d, spacing),
  ]);
}

function wireSegment(
  x: number,
  y: number,
  endX: number,
  endY: number,
  offset: number,
) {
  const dx = x === endX ? offset : 0,
    dy = y === endY ? offset : 0;
  return tube(
    point(x + dx, y + dy, 0.13),
    point(endX + dx, endY + dy, 0.13),
    0.009,
    0x534e43,
  );
}

function wireDrops(
  track: number,
  road: number,
  offset: number,
  spacing: number,
) {
  const inlet = wireChannelModel('duct', 1).anchors.inlet.z;
  return [
    ...[-TRACK_HALF - spacing, TRACK_HALF].map((y) =>
      tube(
        point(-track + offset, y, 0.13),
        point(-track + offset, y, inlet),
        0.009,
        0x534e43,
      ),
    ),
    ...[-road, road].map((x) =>
      tube(
        point(x, STREET_Y + offset, 0.13),
        point(x, STREET_Y + offset, STREET_DEPTH + inlet),
        0.009,
        0x534e43,
      ),
    ),
  ];
}
