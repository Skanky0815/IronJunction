import type { LevelData } from './catalog';

export function menuAvailable(menu: LevelData['menu'], preview = false) {
  return preview || !menu.unfinished;
}
