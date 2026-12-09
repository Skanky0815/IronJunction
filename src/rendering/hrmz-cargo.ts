import { logRadius, roundLog } from './round-log';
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
    b = 8.3 - ((i * 2 + layer) % 3) * 0.2;
  return roundLog(a, b, y, z, logRadius(0.21, i + layer));
}
