import { locomotiveEntries, type CatalogEntry } from './catalog-entries';
import { wagonEntries } from './wagon-entries';

export function catalogEntries(
  showcase?: Parameters<typeof wagonEntries>[0],
): CatalogEntry[] {
  return [...locomotiveEntries(), ...wagonEntries(showcase)];
}
