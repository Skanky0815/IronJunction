import { bayPost as spec } from '../shared/bay-local-spec';
import { postStand } from '../shared/shunter-platforms';
import { point as p, type Vec3 } from './modular/assembly';
import { COUPLING_PIN_Z, COUPLING_PIVOT_INSET } from './screw-coupling-model';
import { parcel } from './cargo-parcel';
import { luggageCrate, CRATE_SIZES } from './luggage-crate';
import { localParts } from './bay-local';
const { floor, beam, deck, length, door } = spec;
export function postAnchors() {
  const points: Record<string, Vec3> = {
    'cargo:post': p(2.14, 0, floor),
    'cargo:luggage': p(-1.5, 0, floor),
    'lamp:0': p(door, 0, 3.39),
    serviceDoor: p(0.97, 0, floor),
    'step:-1': postStand(-1),
  };
  for (const e of [-1, 1]) addEnd(points, e);
  return points;
}
function addEnd(points: Record<string, Vec3>, e: number) {
  points['shunter:' + e] = postStand(e);
  points['door:' + e] = p(e > 0 ? deck : -beam, 0, floor);
  points['coupling:' + e] = p(
    e * (length / 2 - COUPLING_PIVOT_INSET),
    0,
    COUPLING_PIN_Z,
  );
  points['couplingTrigger:' + e] = p((e * length) / 2, 0, COUPLING_PIN_Z);
  points['axle:' + e] = p(e * 2.5, 0, 0.5);
  points['tailDisc:' + e] = p((e * length) / 2, -e * 0.875, 1.04);
  points['loading:0:' + e] = p(door, e * 1.45, floor);
  points['boarding:1:' + e] = p(deck + 0.4, e * 1.295, 1.205);
  points['step:1:' + e] = p(deck + 0.4, e * 1.57, 0.564);
  points['gate:1:' + e] = p(beam - 0.035, e * 1.295, 2.13);
  for (const s of [-1, 1]) {
    points['buffer:' + e + ':' + s] = p((e * length) / 2, s * 0.875, 1.04);
    points['wheel:' + e + ':' + s] = p(e * 2.5, s * 0.7175, 0);
    points['tail:' + e + ':' + s] = p(e * beam, s * 1.29, 2.1);
  }
}
export function localParcels() {
  return [
    [-0.28, -0.96],
    [-0.28, 0.34],
    [-1.31, -0.7],
    [-2.25, 0.04],
  ].map(([x, y], i) =>
    localParts.part(
      'parcels:' + i,
      [
        ...luggageCrate('medium'),
        ...parcel(0.08, 0.04, CRATE_SIZES.medium.height),
      ],
      p(x, y, floor),
    ),
  );
}
