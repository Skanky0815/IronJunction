import { omkDoorPanel, omkInnerMetal } from './omk-interior';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { omkPart } from './omk-geometry';

export function omkDoors(open = 0, doorSide = 0) {
  return [-1, 1].flatMap((side) =>
    [-1, 1].map((leaf) => ({
      ...omkPart(
        `door:${side}:${leaf}`,
        leafShapes(leaf, side),
        point(leaf * 0.75, side * 1.3, 1.32),
      ),
      yaw:
        !doorSide || doorSide === side
          ? -leaf * side * open * Math.PI * 0.48
          : 0,
      anchors: {
        hinge: point(),
        handle: point(-leaf * 0.66, side * 0.04, 0.48),
      },
    })),
  );
}
function leafShapes(leaf: number, side: number) {
  const x = leaf < 0 ? 0.015 : -0.735;
  return [
    omkDoorPanel(x, side),
    ...doorFrame(x, side),
    ...[0.17, 0.72].map((z) =>
      tube(point(0, -0.06, z), point(0, 0.06, z), 0.035, 0x5b4b39),
    ),
    tube(
      point(-leaf * 0.64, side * 0.1, 0.39),
      point(-leaf * 0.64, side * 0.1, 0.6),
      0.016,
      0x4e4938,
    ),
    box(
      -leaf * 0.64 - 0.05,
      side * 0.065 - 0.02,
      0.47,
      0.1,
      0.04,
      0.07,
      0x4e4938,
    ),
  ];
}

function doorFrame(x: number, side: number) {
  return [
    ...[0, 0.86].map((z) =>
      omkInnerMetal(
        box(x - 0.01, side * 0.04 - 0.02, z, 0.74, 0.04, 0.045, 0x734937),
        side > 0 ? 'yMin' : 'yMax',
      ),
    ),
    ...[x, x + 0.68].map((px) =>
      omkInnerMetal(
        box(px, side * 0.04 - 0.02, 0, 0.04, 0.04, 0.91, 0x734937),
        side > 0 ? 'yMin' : 'yMax',
      ),
    ),
  ];
}
