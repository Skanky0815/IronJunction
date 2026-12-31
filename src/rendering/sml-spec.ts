import type { IndustrialLoad } from './industrial-load';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';

export const SML_CAB_START = 4.7;
export type SmlLoad =
  | Exclude<IndustrialLoad, 'rails'>
  | 'empty'
  | 'logs'
  | 'logs-low'
  | 'boards'
  | 'boards-low'
  | 'gun'
  | 'gun-covered';
export const smlLength = (cab: boolean) => (cab ? 12.9 : 12.2);
export const smlPart = (
  id: string,
  shapes: Part['shapes'],
  origin = point(),
): Part => ({ id: 'sml:' + id, parent: 'sml', origin, shapes });

export function smlDeck(cab: boolean) {
  const end = smlLength(cab) / 2 - 0.65;
  return { rear: -end, front: cab ? SML_CAB_START - 0.03 : end };
}
