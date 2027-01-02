import {
  placedP31MParts,
  placedP2MParts,
} from '../../rendering/p2-mecklenburg';
import * as single from '../../rendering/s1-model';
import type { PlacedPart } from '../../rendering/modular/assembly';

export const singleAssets: [string, string, () => PlacedPart[]][] = [
  ['p31', 'P 3.1', () => single.placedP31Parts()],
  ['p31m', 'M.F.F.E. · P 3.1', () => placedP31MParts()],
  ['p2m', 'M.F.F.E. · P 2', () => placedP2MParts()],
  ['g1', 'G 1', () => single.placedG1Parts()],
  ['g2', 'G 2', () => single.placedG2Parts()],
  ['g41', 'G 4.1', () => single.placedG41Parts()],
  ['g42', 'G 4.2', () => single.placedG42Parts()],
  ['g43', 'G 4.3', () => single.placedG43Parts()],
  ['g51', 'G 5.1', () => single.placedG51Parts()],
  ['g54', 'G 5.4', () => single.placedG54Parts()],
  ['p1', 'P 1', () => single.placedP1Parts()],
  ['p2', 'P 2', () => single.placedP2Parts()],
  ['p32', 'P 3.2', () => single.placedP32Parts()],
  ['s1', 'S 1', () => single.placedS1Parts()],
];
