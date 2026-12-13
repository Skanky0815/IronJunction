import { OMK_INNER_GRAY } from './omk-interior';
import { point } from './modular/assembly';
import { steelDoorLeaf, steelDoorHandle } from './steel-door-leaf';
import { omkPart } from './omk-geometry';

export function omkDoors(open = 0, doorSide = 0) {
  return [-1, 1].flatMap((side) =>
    [-1, 1].map((leaf) => ({
      ...omkPart(
        `door:${side}:${leaf}`,
        steelDoorLeaf(side, leaf, 0.75, 0.91, OMK_INNER_GRAY),
        point(leaf * 0.75, side * 1.3, 1.32),
      ),
      yaw:
        !doorSide || doorSide === side
          ? -leaf * side * open * Math.PI * 0.48
          : 0,
      anchors: {
        hinge: point(),
        handle: steelDoorHandle(side, leaf, 0.75),
      },
    })),
  );
}
