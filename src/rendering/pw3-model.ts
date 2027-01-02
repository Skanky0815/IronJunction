import { schwerinFinish } from './schwerin-model';
import { baggageStep } from '../shared/baggage-steps';
import { pw3TaperBody, pw3BodyPoint } from './pw3-body-taper';
import { pw3Parcels } from './pw3-parcels';
import { pw3Body } from './pw3-body';
import { pw3Chassis } from './pw3-chassis';
import { pw3Ends } from './pw3-ends';
import { pw3Roofs } from './pw3-roof';
import { PW3 } from './pw3-spec';
import { point, placeAssembly, transform } from './modular/assembly';
import { wagonDepthLayout, WAGON_ART_DEPTH } from './wagon-depth-layout';

export function pw3Parts() {
  return [
    { id: 'pw3', origin: point(), shapes: [], anchors: anchors() },
    ...pw3Chassis(),
    ...pw3TaperBody([...pw3Body(), ...pw3Parcels(), ...pw3Ends()]),
    ...pw3Roofs(),
  ];
}
export function placedPw3Parts(angle = 0, schwerin = false) {
  const raw = pw3Parts();
  return placeAssembly(
    {
      id: 'pw3',
      parts: wagonDepthLayout(
        schwerin ? schwerinFinish(raw) : raw,
        WAGON_ART_DEPTH,
      ),
    },
    {},
  ).map((p) => ({
    ...p,
    position: transform(p.position, point(), angle),
    angle: p.angle + angle,
  }));
}
function anchors() {
  return Object.fromEntries(
    [-1, 1].flatMap((end) => [
      [`loading:0:${end}`, point(0.75, end * 1.45, PW3.floor)],
      [`coupling:${end}`, point(end * (PW3.length / 2 - 0.2), 0, 1.04)],
      [`couplingTrigger:${end}`, point((end * PW3.length) / 2, 0, 1.04)],
      [`shunter:${end}`, baggageStep('pw3', end)!],
      ...[-1, 1].flatMap((side) => [
        [
          `buffer:${end}:${side}`,
          point((end * PW3.length) / 2, side * 0.875, 1.04),
        ],
        [
          `tail:${end}:${side}`,
          pw3BodyPoint(
            point(
              end * (PW3.end + (end < 0 ? 0.25 : 0.1)),
              side * (end < 0 ? 1.37 : 1.22),
              end < 0 ? 4.02 : 3.18,
            ),
          ),
        ],
      ]),
    ]),
  );
}
