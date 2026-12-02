import { locomotiveEntries, type CatalogEntry } from './catalog-entries';
import { wagonEntries } from './wagon-entries';

export function catalogEntries(): CatalogEntry[] {
  return [...locomotiveEntries(), ...wagonEntries()];
}
