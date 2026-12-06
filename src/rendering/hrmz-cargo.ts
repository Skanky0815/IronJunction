import { point } from './modular/assembly';
import { tube, surface } from './platform-primitives';
import { hrmzPart, HRMZ as H } from './hrmz-spec';
export function hrmzLongLogs(frontInset = 0, fraction = 1) {
  return [
    hrmzPart(
      'cargo:logs',
      [0, 1, 2]
        .flatMap((layer) =>
          Array.from({ length: 5 - layer }, (_, i) => ({ i, layer })),
        )
        .slice(0, Math.ceil(Math.max(0, Math.min(1, fraction)) * 12))
        .flatMap(({ i, layer }) => log(i, layer, frontInset)),
    ),
  ];
}
function log(i: number, layer: number, frontInset: number) {
  const y = (i - (4 - layer) / 2) * 0.43,
    z = H.bearing + 0.22 + layer * 0.375,
    a = -8.3 + frontInset + ((i + layer) % 3) * 0.16,
    b = 8.3 - ((i * 2 + layer) % 3) * 0.2,
    radius = 0.205 + ((i + layer) % 3) * 0.004;
  return [
    tube(point(a, y, z), point(b, y, z), radius, 0x70604a, 'timber'),
    ...[-1, 1].map((e) => cut(e < 0 ? a - 0.003 : b + 0.003, y, z, radius, e)),
  ];
}
function cut(x: number, y: number, z: number, r: number, end: number) {
  const points = Array.from({ length: 12 }, (_, i) =>
    point(
      x,
      y + Math.cos((i * Math.PI) / 6) * r,
      z + Math.sin((i * Math.PI) / 6) * r,
    ),
  );
  return surface(
    end > 0 ? points : points.toReversed(),
    0xab946b,
    'sawmillBeam',
  );
}
