import { point } from './modular/assembly';
import { surface, tube } from './platform-primitives';
import { g10RoofZ } from './g10-roof';
import { iic13Adopt, iic13Part as part } from './iic13-spec';

const EAVE = 5.12;
const CAB_CUT = 4.56;
export function iic13Roof() {
  return iic13Adopt([
    part('roof', panels()),
    part('roof-joints', joints()),
    part(
      'gutters',
      [-1, 1].map((side) =>
        tube(
          point(-EAVE, side * 1.48, 3.34),
          point(EAVE, side * 1.48, 3.34),
          0.025,
          0x55584c,
        ),
      ),
    ),
  ]);
}
function panels() {
  return Array.from({ length: 20 }, (_, i) => {
    const y = -1.48 + i * 0.148,
      next = y + 0.148;
    const end = Math.abs(y + 0.074) < 0.74 ? CAB_CUT : EAVE;
    return surface(
      [
        point(-EAVE, y, g10RoofZ(y)),
        point(end, y, g10RoofZ(y)),
        point(end, next, g10RoofZ(next)),
        point(-EAVE, next, g10RoofZ(next)),
      ],
      0x68665c,
      'wagonRoof',
    );
  });
}
function joints() {
  return [-3.75, -2.25, -0.75, 0.75, 2.25, 3.75].flatMap((x) =>
    Array.from({ length: 8 }, (_, i) => {
      const y = -1.48 + i * 0.37,
        next = y + 0.37;
      return tube(
        point(x, y, g10RoofZ(y) + 0.008),
        point(x, next, g10RoofZ(next) + 0.008),
        0.008,
        0x72776f,
      );
    }),
  );
}
