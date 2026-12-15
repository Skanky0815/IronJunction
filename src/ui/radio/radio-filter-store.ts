import type { RadioCategory } from './radio-view';
import type { GameState } from '../../shared/types';
import { categoryOf, loggedEvents, RADIO_CATEGORIES } from './radio-view';

const KEY = 'ironjunction.radioCategories';

export const DEFAULT_RADIO_CATEGORIES: RadioCategory[] = RADIO_CATEGORIES.map(
  ([id]) => id,
).filter((id) => id !== 'system');

const known = (id: unknown): id is RadioCategory =>
  RADIO_CATEGORIES.some(([category]) => category === id);

export function storedRadioCategories(): RadioCategory[] {
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed: unknown = raw === null ? null : JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter(known)
      : DEFAULT_RADIO_CATEGORIES;
  } catch {
    return DEFAULT_RADIO_CATEGORIES;
  }
}

export function storeRadioCategories(categories: RadioCategory[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(categories));
  } catch {
    return;
  }
}

export function visibleRadioEvents(
  state: GameState,
  categories = storedRadioCategories(),
) {
  return loggedEvents(state).filter((event) =>
    categories.includes(categoryOf(event)),
  );
}
