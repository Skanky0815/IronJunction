import { wagonTypeLevel } from '../kit-wagon-levels';
import { WAGON_TYPES } from '../kit-wagon-types';
import type { TestLevel } from '../kit';

export const levels = (): TestLevel[] => WAGON_TYPES.map(wagonTypeLevel);
