import type { Vehicle } from '../../shared/types';
import { catalogEntries } from '../catalog/catalog-source';
import { groupCatalogFamilies } from '../catalog/catalog-families';
import type { CatalogEntry } from '../catalog/catalog-entries';

export type FleetGroup = 'locomotives' | 'coaches' | 'goods';
type FleetVariant = Pick<Vehicle, 'model' | 'kind'> & {
  id: string;
  label: string;
  brakeCab?: boolean;
};
export type FleetEntry = {
  id: string;
  group: FleetGroup;
  title: string;
  subtitle: string;
  variants: FleetVariant[];
};

const entries = catalogEntries();
export const fleetCounts = {
  locomotives: entries.filter((e) => e.portrait.kind === 'locomotive').length,
  wagons: entries.filter((e) => e.portrait.kind !== 'locomotive').length,
};

function variants(entry: CatalogEntry): FleetVariant[] {
  return (entry.members ?? [entry]).flatMap((member) =>
    member.variants
      ? member.variants.map((v) => ({
          ...v.portrait,
          id: v.id,
          label: entry.members ? `${member.title} · ${v.label}` : v.label,
          brakeCab: v.brakeCab,
        }))
      : [{ ...member.portrait, id: member.id, label: member.title }],
  );
}

export const fleetEntries: FleetEntry[] = groupCatalogFamilies(entries).map(
  (entry) => ({
    id: entry.id,
    group:
      entry.portrait.kind === 'locomotive'
        ? 'locomotives'
        : entry.group === 'Güter'
          ? 'goods'
          : 'coaches',
    title: entry.title,
    subtitle: entry.subtitle,
    variants: variants(entry),
  }),
);
