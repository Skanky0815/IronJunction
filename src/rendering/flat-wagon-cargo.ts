import { industrial, industrialParts } from './industrial-load';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { deckBoards, deckSupports, deckLogs } from './cargo-deck';
import {
  flatWagonPart as part,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
export function flatWagonCargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (
    typeof load !== 'string' ||
    load === 'empty' ||
    ((s.bayPlatform || s.variant === 'sax15') && load === 'steel')
  )
    return [];
  const deck = {
    halfLength: s.halfDeck - 0.4,
    halfWidth: 1.1,
    floor: s.bayPlatform ? s.floor + 0.1 : 1.42,
    supports: [-3.6, 0, 3.6],
  };
  if (industrial(load))
    return industrialParts({ ...deck, floor: s.floor + 0.1 }, load, part).map(
      (p) => ({ ...p, origin: point(-s.bodyShift) }),
    );
  const low = load.endsWith('-low');
  const parts = [
    deckSupports(deck, part),
    load.startsWith('boards')
      ? deckBoards(deck, part, low ? 2 : 5)
      : load.startsWith('logs')
        ? deckLogs(deck, part, low ? 1 : 3)
        : steel(s),
  ];
  const shifted = parts.map((p) => ({ ...p, origin: point(-s.bodyShift) }));
  return low ? shifted : [...shifted, securing(s, load)];
}
function securing(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (s.bayPlatform && load === 'logs')
    return part(
      'cargo-securing',
      [-3.6, 3.6].flatMap((x) => logStraps(x - s.bodyShift, s.floor)),
    );
  const top = s.bayPlatform
    ? s.floor + 0.755
    : load === 'boards'
      ? 2.1
      : load === 'logs'
        ? 2.65
        : 1.95;
  return part(
    'cargo-securing',
    [-3.6, 3.6].flatMap((x) => straps(x - s.bodyShift, top)),
  );
}
function steel(s: FlatWagonSpec) {
  const l = 2 * (s.halfDeck - 0.4);
  return part(
    'cargo:steel',
    [0, 1].flatMap((z) =>
      [-0.84, -0.42, 0, 0.42, 0.84].flatMap((y) => [
        box(-l / 2, y - 0.13, 1.43 + z * 0.24, l, 0.26, 0.04, 0x4e5652),
        box(-l / 2, y - 0.025, 1.47 + z * 0.24, l, 0.05, 0.16, 0x434d48),
        box(-l / 2, y - 0.13, 1.63 + z * 0.24, l, 0.26, 0.04, 0x5c635c),
      ]),
    ),
  );
}
function straps(x: number, top: number) {
  return [
    tube(point(x, -1.25, 1.1), point(x, -1.14, top), 0.016, 0x42483d),
    tube(point(x, -1.14, top), point(x, 1.14, top), 0.016, 0x42483d),
    tube(point(x, 1.14, top), point(x, 1.25, 1.1), 0.016, 0x42483d),
  ];
}

function logStraps(x: number, z: number) {
  const at = (y: number, h: number) => point(x, y, z + h);
  return [
    tube(at(-0.43, 1.315), at(0.43, 1.315), 0.016, 0x42483d),
    ...[-1, 1].flatMap((d) => {
      const points = [
        at(1.23 * d, -0.09),
        at(1.092 * d, 0.36),
        at(0.63 * d, 1.2),
        at(0.548 * d, 1.283),
        at(0.43 * d, 1.315),
      ];
      return points.slice(1).map((p, i) => tube(points[i], p, 0.016, 0x42483d));
    }),
  ];
}
