import { point } from './modular/assembly';
import {
  ssmlCabWalls,
  ssmlCabAccess,
  ssmlBrakeCover,
} from './ssml-cab-details';
import { box, surface } from './platform-primitives';
import { flatWagonCab } from './flat-wagon-cab';
import { flatWagonPart as part, FLAT_RED } from './flat-wagon-spec';
import { SSML as S, ssmlFlatSpec } from './ssml-spec';
const roofHeight = (x: number) => 3.08 - x * 0.16;
export function ssmlCab(extra = 0) {
  const shapes = {
    'flat:cab-roof': roof(extra),
    'flat:cab-roof-infill': cap(extra),
    'flat:cab-walls': ssmlCabWalls(extra),
  };
  return [
    ...flatWagonCab(ssmlFlatSpec, extra).map((p) => ({
      ...p,
      ...(p.parent === 'flat'
        ? { origin: point(p.origin.x - 0.14, p.origin.y, p.origin.z) }
        : {}),
      shapes: p.id.startsWith('flat:cab-access:')
        ? ssmlCabAccess(p.shapes)
        : (shapes[p.id as keyof typeof shapes] ?? p.shapes),
    })),
    supports(),
    brakeCover(),
  ];
}
function brakeCover() {
  return part('cab-brake-cover', ssmlBrakeCover(), point(S.front));
}
function supports() {
  return part(
    'cab-deck-supports',
    [0.15, 0.7].map((x) =>
      box(
        S.front + x - 0.04,
        -S.halfWidth,
        1.16,
        0.08,
        S.halfWidth * 2,
        0.08,
        0x30362f,
      ),
    ),
  );
}
function roof(extra: number) {
  return prism(
    -0.04,
    0.75,
    0.68,
    (x) => roofHeight(x) + extra - 0.035,
    (x) => roofHeight(x) + extra,
    0x44483f,
    'wagonRoof',
  );
}
function cap(extra: number) {
  return prism(
    0.04,
    0.68,
    0.635,
    () => 2.925 + extra,
    (x) => roofHeight(x) + extra - 0.035,
    FLAT_RED,
    'coachPaint',
  );
}
function prism(
  a: number,
  b: number,
  width: number,
  lower: (x: number) => number,
  upper: (x: number) => number,
  color: number,
  material: 'wagonRoof' | 'coachPaint',
) {
  const ring = (x: number) => [
    point(x, -width, lower(x)),
    point(x, width, lower(x)),
    point(x, width, upper(x)),
    point(x, -width, upper(x)),
  ];
  const start = ring(a),
    end = ring(b);
  return [
    surface([...start].reverse(), color, material),
    surface(end, color, material),
    ...start.map((p, i) => {
      const next = (i + 1) % 4;
      return surface([p, start[next], end[next], end[i]], color, material);
    }),
  ];
}
