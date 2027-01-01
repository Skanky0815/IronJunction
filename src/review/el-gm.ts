import { coveredWagon } from './sax447';

export function elGmWagon(cab: boolean, mode = 'empty') {
  return {
    ...coveredWagon('elgm', cab ? 33183 : 33106, cab, mode, 0),
    facing: 1 as const,
  };
}
