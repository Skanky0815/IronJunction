import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { deckBoards, deckSupports, deckLogs } from './cargo-deck';
import {
  flatWagonPart as part,
  type FlatWagonSpec,
  type FlatWagonLoad,
} from './flat-wagon-spec';
export function flatWagonCargo(s: FlatWagonSpec, load: FlatWagonLoad) {
  if (load === 'empty') return [];
  const deck = {
    halfLength: s.halfDeck - 0.4,
    halfWidth: 1.1,
    floor: 1.42,
    supports: [-3.6, 0, 3.6],
  };
  const parts = [
    deckSupports(deck, part),
    load === 'boards'
      ? deckBoards(deck, part)
      : load === 'logs'
        ? deckLogs(deck, part)
        : steel(s),
  ];
  return parts
    .map((p) => ({ ...p, origin: point(-s.shift) }))
    .concat([
      part(
        'cargo-securing',
        [-3.6, 3.6].flatMap((x) =>
          straps(
            x - s.shift,
            load === 'boards' ? 2.1 : load === 'logs' ? 2.65 : 1.95,
          ),
        ),
      ),
    ]);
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
