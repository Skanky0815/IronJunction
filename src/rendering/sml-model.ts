import { smlAnchors, smlTailSockets } from './sml-anchors';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { smlFrame } from './sml-frame';
import { smlBody } from './sml-body';
import { smlCab } from './sml-cab';
import { smlCargo } from './sml-cargo';

import type { SmlLoad } from './sml-spec';
export { smlPart, smlLength } from './sml-spec';
export type { SmlLoad } from './sml-spec';

export function smlParts(cab: boolean, load: SmlLoad = 'empty'): Part[] {
  return [
    smlRoot(cab),
    ...smlFrame(cab),
    ...wagonRunningGear(6.5, cab).map((p) => ({
      ...p,
      id: p.id.replace('g10:', 'sml:'),
      parent: 'sml',
    })),
    ...smlBody(cab),
    ...(cab ? smlCab() : []),
    ...smlCargo(load),
    ...smlTailSockets(cab),
  ];
}

export function placedSmlParts(cab: boolean, load: SmlLoad, angle = 0) {
  return placeAssembly(
    {
      id: 'sml',
      parts: smlParts(cab, load),
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function smlRoot(cab: boolean): Part {
  return { id: 'sml', origin: point(), shapes: [], anchors: smlAnchors(cab) };
}
