import { industrial, industrialParts } from './industrial-load';
import { flatWagonPart as part } from './flat-wagon-spec';
import { deckBoards, deckSupports } from './cargo-deck';
import { tube } from './platform-primitives';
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
  if (industrial(load))
    return industrialParts({ ...deck, floor: 1.4 }, load, part);
  return [
    deckSupports(deck, part),
    deckBoards(deck, part, load === 'boards-low' ? 2 : 5),
    ...(load === 'boards-low' ? [] : [securing(2.12)]),
  ];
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
