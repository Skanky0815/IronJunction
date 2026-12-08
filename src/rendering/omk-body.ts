import { omkLampSockets } from './omk-attachment-anchors';
import {
  omkSidePlanks,
  omkEndPlanks,
  omkInnerMetal,
  OMK_INNER_GRAY,
} from './omk-interior';
import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { OMK, omkPart } from './omk-geometry';

const IRON = 0x784c3c;
export function omkBody() {
  return [
    omkPart('floor', floor()),
    ...[-1, 1].map((side) => omkPart(`side:${side}`, sideWall(side))),
    ...[-1, 1].map((end) => omkPart(`end-wall:${end}`, endWall(end))),
    omkPart('lamp-sockets', omkLampSockets()),
  ];
}
function floorBoard() {
  return {
    ...box(-3.35, -1.26, 1.19, 6.7, 2.52, 0.09, 0x737b75, 'wagonInteriorWood'),
    faceStyles: Object.fromEntries(
      ['xMin', 'xMax', 'yMin', 'yMax'].map((face) => [face, { color: IRON }]),
    ),
  };
}
function floor() {
  return [
    floorBoard(),
    ...Array.from({ length: 34 }, (_, i) =>
      box(
        -3.35 + (i * 6.7) / 34,
        -1.225,
        OMK.floor,
        6.7 / 34 - 0.008,
        2.45,
        0.045,
        i % 3 === 0 ? OMK_INNER_GRAY : 0x858d87,
        'wagonInteriorWood',
      ),
    ),
  ];
}
function sideWall(side: number) {
  const y = side * 1.265 - 0.035;
  return [
    ...[-1, 1].flatMap((end) =>
      omkSidePlanks(end < 0 ? -3.35 : 0.75, side, 2.6),
    ),
    ...[-3.35, -1.95, -0.77, 0.77, 1.95, 3.29].flatMap((x) => post(x, side)),
    omkInnerMetal(
      box(-3.4, y - 0.025, 1.27, 6.8, 0.12, 0.09, IRON),
      side > 0 ? 'yMin' : 'yMax',
    ),
    omkInnerMetal(
      box(-3.4, y - 0.025, 2.25, 6.8, 0.12, 0.065, IRON),
      side > 0 ? 'yMin' : 'yMax',
    ),
    ...[-1, 1].flatMap((end) => brace(end, side)),
    ...[-1, 1].map((end) =>
      tube(
        point(end * 3.3, side * 1.35, 2.15),
        point(end * 3.3, side * 1.35, 2.42),
        0.018,
        0x6a4838,
      ),
    ),
  ];
}
function post(x: number, side: number) {
  const y = side * 1.315 - 0.025;
  return [
    omkInnerMetal(
      box(x, y, 1.21, 0.07, 0.055, 1.08, IRON),
      side > 0 ? 'yMin' : 'yMax',
    ),
    ...[1.38, 1.7, 2.08, 2.23].map((z) =>
      tube(
        point(x + 0.035, side * 1.34, z),
        point(x + 0.035, side * 1.355, z),
        0.012,
        0x9a6b53,
      ),
    ),
  ];
}
function brace(end: number, side: number) {
  const a = end * 3.27,
    b = end * 0.82,
    y = side * 1.35;
  const corners = [
    point(a, y, 2.2),
    point(a, y, 2.26),
    point(b, y, 1.42),
    point(b, y, 1.36),
  ];
  return [surface(corners, IRON), surface([...corners].reverse(), IRON)];
}
function endWall(end: number) {
  const x = end * 3.35 - 0.035;
  return [
    ...omkEndPlanks(end),
    ...[-1.2, 0, 1.14].map((y) =>
      omkInnerMetal(
        box(x - 0.015, y, 1.27, 0.1, 0.06, 1.03, IRON),
        end > 0 ? 'xMin' : 'xMax',
      ),
    ),
    omkInnerMetal(
      box(x - 0.015, -1.3, 2.25, 0.1, 2.6, 0.065, IRON),
      end > 0 ? 'xMin' : 'xMax',
    ),
    ...[-0.9, 0.9].map((y) =>
      tube(point(x, y, 1.31), point(x + end * 0.1, y, 1.31), 0.065, 0x6d4c3a),
    ),
  ];
}
