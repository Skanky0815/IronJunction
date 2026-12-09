import { wagonTypeLevel } from '../kit-wagon-layout';
import { WAGON_TYPES } from '../kit-wagon-types';
import type { TestLevel } from '../kit';

export const levels = (): TestLevel[] => WAGON_TYPES.map(wagonTypeLevel);

export function wagonLevel(id: string): TestLevel {
  const level = levels().find((l) => l.id === id);
  if (!level) throw Error(`Unbekannte Wagenebene: ${id}`);
  return level;
}
