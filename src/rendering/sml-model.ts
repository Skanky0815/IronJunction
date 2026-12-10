import { smlAnchors, smlTailSockets } from './sml-anchors';
import { point, placeAssembly, transform } from './modular/assembly';
import type { Part } from './modular/assembly';
import { wagonRunningGear } from './goods-wagon-running-gear';
import { smlFrame } from './sml-frame';
import { smlBody } from './sml-body';
import { smlCab, smlCabPlatform } from './sml-cab';
import { brakeShelter } from './brake-shelter';
import type { BrakeCabStyle } from './brake-shelter';
import { SML_CAB_START } from './sml-spec';
import { smlCargo } from './sml-cargo';
import { smlGunLoad } from './sml-military';

import type { SmlLoad } from './sml-spec';
export { smlPart, smlLength } from './sml-spec';
export type { SmlLoad } from './sml-spec';

export function smlParts(
  cab: boolean,
  load: SmlLoad = 'empty',
  style: BrakeCabStyle = 'closed',
): Part[] {
  return [
    smlRoot(cab),
    ...smlFrame(cab),
    ...wagonRunningGear(6.5, cab).map((p) => ({
      ...p,
      id: p.id.replace('g10:', 'sml:'),
      parent: 'sml',
    })),
    ...smlBody(cab),
    ...(cab ? (style === 'shelter' ? smlShelterParts() : smlCab()) : []),
    ...(load === 'gun' || load === 'gun-covered'
      ? smlGunLoad(cab, load === 'gun-covered')
      : smlCargo(load)),
    ...smlTailSockets(cab),
  ];
}

export function placedSmlParts(
  cab: boolean,
  load: SmlLoad,
  angle = 0,
  style: BrakeCabStyle = 'closed',
) {
  return placeAssembly(
    {
      id: 'sml',
      parts: smlParts(cab, load, style),
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}

function smlShelterParts() {
  return [
    ...smlCabPlatform(true),
    ...brakeShelter({
      wagon: 'sml',
      origin: point(SML_CAB_START, 0, 1.3),
      length: 1.1,
    }),
  ];
}

function smlRoot(cab: boolean): Part {
  return { id: 'sml', origin: point(), shapes: [], anchors: smlAnchors(cab) };
}
