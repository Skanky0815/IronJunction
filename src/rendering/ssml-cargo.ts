import { flatWagonPart as part } from './flat-wagon-spec';
import { deckBoards, deckSupports } from './cargo-deck';
import { box, tube } from './platform-primitives';
import { point } from './modular/assembly';
import type { SsmlLoad } from './ssml-spec';
export function ssmlCargo(load: SsmlLoad) {
  if (load === 'empty') return [];
  const deck = {
    halfLength: 7.1,
    halfWidth: 1.1,
    floor: 1.43,
    supports: [-6.6, -2.7, 2.7, 6.6],
  };
  return [
    deckSupports(deck, part),
    load === 'rails'
      ? rails()
      : deckBoards(deck, part, load === 'boards-low' ? 2 : 5),
    ...(load === 'boards-low'
      ? []
      : [securing(load === 'rails' ? 1.62 : 2.12)]),
  ];
}
function rails() {
  return part(
    'cargo:rails',
    [-0.95, -0.57, -0.19, 0.19, 0.57, 0.95].flatMap((y) => [
      box(-7.1, y - 0.065, 1.43, 14.2, 0.13, 0.026, 0x5c6358),
      box(-7.1, y - 0.016, 1.456, 14.2, 0.032, 0.105, 0x454e43),
      box(-7.1, y - 0.036, 1.561, 14.2, 0.072, 0.04, 0x72786c),
    ]),
  );
}
function securing(top: number) {
  return part(
    'cargo:lashings',
    [-5.4, -1.8, 1.8, 5.4].flatMap((x) => [
      tube(point(x, -1.38, 1.12), point(x, -1.08, top), 0.014, 0x424a3c),
      tube(point(x, -1.08, top), point(x, 1.08, top), 0.014, 0x424a3c),
      tube(point(x, 1.08, top), point(x, 1.38, 1.12), 0.014, 0x424a3c),
    ]),
  );
}
