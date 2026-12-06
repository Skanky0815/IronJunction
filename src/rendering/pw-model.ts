import { brakeCabInterior } from './brake-cab-interior';
import { box } from './platform-primitives';
import { pwPart } from './pw-spec';
import type { Part } from './modular/assembly';
import { pwShunterAnchor } from './pw-end-access';
import { pwTaperBody, pwBodyPoint } from './pw-body-taper';
import { pwLuggage } from './pw-luggage';
import { pwFittings } from './pw-fittings';
import { placeAssembly, point, transform } from './modular/assembly';
import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';
import { pwChassis } from './pw-chassis';
import { pwBody } from './pw-body';
import { pwDoors } from './pw-doors';
import { pwRoofs } from './pw-roof';
import { PW, pwTailMount } from './pw-spec';

export function pwParts(door = 0) {
  return [
    { id: 'pw', origin: point(), shapes: [], anchors: pwAnchors() },
    ...pwChassis(),
    ...pwTaperBody([
      ...pwBody(),
      ...pwDoors(door),
      ...pwRoofs(),
      ...pwFittings(),
      ...pwLuggage(),
      ...pwCabInterior(),
    ]),
  ];
}
let closedParts: Part[] | undefined;
function modelParts(door: number) {
  if (door !== 0) return wagonDepthLayout(pwParts(door), WAGON_ART_DEPTH);
  return (closedParts ??= wagonDepthLayout(pwParts(), WAGON_ART_DEPTH));
}
export function placedPwParts(angle = 0, door = 0) {
  return placeAssembly({ id: 'pw', parts: modelParts(door) }, {}).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
export function pwAnchors() {
  return Object.fromEntries(
    [-1, 1]
      .flatMap((end) => [
        ['coupling:' + end, point((end * PW.length) / 2, 0, 1.04)],
        ['couplingTrigger:' + end, point((end * PW.length) / 2, 0, 1.04)],
        ['door:' + end, point(0.1, end * 1.4, 1.3)],
        ['shunter:' + end, pwShunterAnchor(end)],
        ...[-1, 1].flatMap((side) => [
          ['shunter:' + end + ':' + side, pwShunterAnchor(end, side)],
          [
            'buffer:' + end + ':' + side,
            point((end * PW.length) / 2, side * 0.875, 1.04),
          ],
          [
            'wheel:' + end + ':' + side,
            point((end * PW.axleBase) / 2, side * 0.7175, 0),
          ],
          ['tail:' + end + ':' + side, pwBodyPoint(pwTailMount(end, side))],
        ]),
      ])
      .concat([['cargo', point(0.1, 0, 1.3)]]),
  );
}

function pwCabInterior(): Part[] {
  return [
    brakeCabInterior(
      'pw:brake-cab-interior',
      'pw',
      point(-2, 0, 1.45),
      Math.PI,
    ),
    pwPart('service-partition', [
      box(
        PW.cabEnd - 0.1,
        -1.25,
        PW.floor,
        0.04,
        2.5,
        1.95,
        0x776b53,
        'wagonInteriorWood',
      ),
    ]),
  ];
}
