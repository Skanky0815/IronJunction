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
    (s.variant === 'sax15' && load === 'steel')
  )
    return [];
  const deck = {
    halfLength: s.halfDeck - 0.4,
    halfWidth: 1.1,
    floor: 1.42,
    supports: [-3.6, 0, 3.6],
  };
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
  const top = load === 'boards' ? 2.1 : load === 'logs' ? 2.65 : 1.95;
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
