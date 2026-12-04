import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { omkLengthLayout } from './omk-length-layout';
import { omkAttachmentAnchors } from './omk-attachment-anchors';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import {
  OMK,
  omkHasCab,
  omkIsFrame,
  omkDoorOpen,
  omkLoad,
  omkCouplingTriggers,
} from './omk-geometry';
import type { OmkVariant } from './omk-geometry';
import { omkFrame } from './omk-frame';
import { omkBody } from './omk-body';
import { omkDoors } from './omk-doors';
import { omkBrakePlatform } from './omk-brake-platform';
import { omkCargo } from './omk-loads';

export function omkParts(
  variant: OmkVariant,
  door = Number(omkDoorOpen(variant)),
  fill = 1,
  length = OMK.length,
): Part[] {
  return omkLengthLayout(
    [
      omkRoot(),
      ...omkFrame(),
      ...wagonRunningGear(OMK.axleBase).map((p) => ({
        ...p,
        id: p.id.replace('g10:', 'omk:'),
        parent: 'omk',
      })),
      ...(omkIsFrame(variant)
        ? []
        : [
            ...omkBody(),
            ...omkDoors(door),
            ...omkCargo(omkLoad(variant), fill),
          ]),
      ...omkBrakePlatform(omkHasCab(variant)),
    ],
    length,
  );
}
export function placedOmkParts(
  variant: OmkVariant,
  angle = 0,
  door = Number(omkDoorOpen(variant)),
  fill = 1,
  length = OMK.length,
  depth = WAGON_ART_DEPTH,
) {
  return placeAssembly(
    {
      id: 'omk',
      parts: wagonDepthLayout(omkParts(variant, door, fill, length), depth),
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
export function omkRoot(): Part {
  return {
    id: 'omk',
    origin: point(-OMK.center),
    shapes: [],
    anchors: {
      center: point(OMK.center),
      cargo: point(0, 0, 1.33),
      ...endAnchors(),
      ...omkAttachmentAnchors(),
      ...Object.fromEntries(
        omkCouplingTriggers().map((t) => [t.id, t.position]),
      ),
      ...Object.fromEntries(
        [-1, 1].flatMap((end) =>
          [-1, 1].map((side) => [
            `wheel:${end}:${side}`,
            point(end * 2, side * 0.7175, 0),
          ]),
        ),
      ),
    },
  };
}
function endAnchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => {
      const x = end < 0 ? OMK.frameStart : OMK.frameEnd,
        name = end < 0 ? 'Rear' : 'Front';
      return [
        [`coupling${name}`, point(x + end * 0.45, 0, 1.03)],
        ...[-1, 1].flatMap((side) => [
          [
            `buffer${name}${side < 0 ? 'Left' : 'Right'}`,
            point(x + end * 0.65, side * 0.875, 1.04),
          ],
        ]),
      ];
    }),
  );
}
