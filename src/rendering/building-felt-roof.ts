import { point } from './modular/assembly';
import { surface } from './platform-primitives';
import type { BuildingRoofProfile } from './building-roof-layout';
export function buildingFeltRoof(r: BuildingRoofProfile) {
  return [-1, 1].map((side) =>
    surface(
      [
        point(-r.halfLength, side * r.halfDepth, r.eave),
        point(r.halfLength, side * r.halfDepth, r.eave),
        point(r.halfLength, 0, r.eave + r.rise),
        point(-r.halfLength, 0, r.eave + r.rise),
      ],
      0x55554a,
      'sawmillRoof',
    ),
  );
}
