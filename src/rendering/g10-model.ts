import { coveredCargo, g10Crates, type CoveredLoad } from './covered-cargo';
import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { g10CouplingTriggers } from './g10-coupling-triggers';
import { g10AttachmentAnchors, g10LampSockets } from './g10-attachment-anchors';
import { g10BodyLayout } from './g10-body-layout';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import {
  wagonFrame,
  wagonFrameEnd,
  wagonFrameCenter,
} from './goods-wagon-frame';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { g10Walls } from './g10-walls';
import { g10Doors } from './g10-doors';
import { g10Roof } from './g10-roof';
import { g10BrakeCab } from './g10-brake-cab';

export type G10Load = CoveredLoad | 'partialCrates';

export const G10_VARIANTS = {
  closed: 'Bremserhaus · geschlossen',
  open: 'Bremserhaus · offene Tür / Kisten',
  boards: 'Bremserhaus · offene Tür / Schnittholz',
  potatoes: 'Bremserhaus · offene Tür / Kartoffeln',
  grain: 'Bremserhaus · offene Tür / Getreidesäcke',
  chassis: 'Langer Rahmen / Puffer / Kupplungen',
  plain: 'Ohne Bremserhaus · kurzer Rahmen',
  plainOpen: 'Ohne Bremserhaus · offene Tür / kurzer Rahmen',
  plainPotatoes: 'Ohne Bremserhaus · offene Tür / Kartoffeln',
  plainGrain: 'Ohne Bremserhaus · offene Tür / Getreidesäcke',
  plainChassis: 'Kurzer Rahmen / Puffer / Kupplungen',
};
export type G10Variant = keyof typeof G10_VARIANTS;
export const g10HasCab = (variant: G10Variant) => !variant.startsWith('plain');
function displayedLoad(variant: G10Variant): CoveredLoad {
  if (variant === 'potatoes' || variant === 'plainPotatoes') return 'potatoes';
  if (variant === 'grain' || variant === 'plainGrain') return 'grain';
  if (variant === 'boards') return 'boards';
  return variant === 'open' || variant === 'plainOpen' ? 'crates' : 'empty';
}
export const g10IsOpen = (variant: G10Variant) =>
  displayedLoad(variant) !== 'empty';
export const g10IsChassis = (variant: G10Variant) =>
  variant === 'chassis' || variant === 'plainChassis';
export function g10Parts(
  variant: G10Variant,
  load: G10Load = displayedLoad(variant),
): Part[] {
  const cab = g10HasCab(variant),
    open = g10IsOpen(variant);
  return [
    g10Root(cab),
    ...wagonFrame(cab, g10IsChassis(variant) ? 'none' : undefined),
    ...wagonRunningGear(4.5, cab),
    ...(g10IsChassis(variant)
      ? []
      : [
          ...g10BodyLayout(g10Walls(cab), cab),
          ...g10Doors(open),
          ...g10LampSockets(cab),
          ...g10BodyLayout(g10Roof(cab), cab),
          ...(cab ? g10BrakeCab() : []),
          ...(load === 'partialCrates'
            ? g10Crates(true)
            : coveredCargo(load, cab ? 7 : 7.6)),
        ]),
  ];
}
export function placedG10Parts(
  variant: G10Variant,
  angle = 0,
  depth = WAGON_ART_DEPTH,
  load?: G10Load,
) {
  return placeAssembly(
    { id: 'g10', parts: wagonDepthLayout(g10Parts(variant, load), depth) },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function g10Root(cab: boolean): Part {
  const front = wagonFrameEnd(1, cab),
    rear = wagonFrameEnd(-1, cab);
  return {
    id: 'g10',
    origin: point(-wagonFrameCenter(cab)),
    shapes: [],
    anchors: {
      center: point(wagonFrameCenter(cab)),
      bufferFrontLeft: point(front + 0.65, -0.875, 1.04),
      bufferFrontRight: point(front + 0.65, 0.875, 1.04),
      bufferRearLeft: point(rear - 0.65, -0.875, 1.04),
      bufferRearRight: point(rear - 0.65, 0.875, 1.04),
      couplingFront: point(front + 0.45, 0, 1.03),
      couplingRear: point(rear - 0.45, 0, 1.03),
      ...g10AttachmentAnchors(cab),
      ...Object.fromEntries(
        g10CouplingTriggers(cab).map((t) => [t.id, t.position]),
      ),
      cargo: point(0, 0, 1.32),
      doorLeft: point(0, -1.48, 1.32),
      doorRight: point(0, 1.48, 1.32),
      ...wheelContactAnchors(),
    },
  };
}

function wheelContactAnchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) =>
      [-1, 1].map((side) => [
        `wheel:${end}:${side}`,
        point(end * 2.25, side * 0.7175, 0),
      ]),
    ),
  );
}
