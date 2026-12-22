import { logRadius, roundLog } from './round-log';
import { hrmzPart, HRMZ as H } from './hrmz-spec';
export function hrmzLongLogs(frontInset = 0, fraction = 1, bay = false) {
  return [
    hrmzPart(
      'cargo:logs',
      [0, 1, 2]
        .flatMap((layer) =>
          Array.from({ length: 5 - layer }, (_, i) => ({ i, layer })),
        )
        .slice(0, Math.ceil(Math.max(0, Math.min(1, fraction)) * 12))
        .flatMap(({ i, layer }) => log(i, layer, frontInset, bay)),
    ),
  ];
}
function log(i: number, layer: number, frontInset: number, bay: boolean) {
  const y = (i - (4 - layer) / 2) * 0.43,
    z = H.bearing + 0.22 + layer * 0.375,
    setback = bay ? layer * 0.265 : 0,
    a = -8.3 + setback + frontInset + ((i + layer) % 3) * 0.16,
    b = 8.3 - setback - ((i * 2 + layer) % 3) * 0.2;
  const shapes = roundLog(a, b, y, z, logRadius(0.21, i + layer));
  if (bay)
    shapes[0].color = [0x604932, 0x806649, 0x6a5237, 0x765d42, 0x58442e][
      (i + 2 * layer) % 5
    ];
  return shapes;
}

export function logInset(cab: boolean, bay: boolean) {
  return cab ? (bay ? 0.68 : 0.45) : 0;
}
