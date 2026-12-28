import { locomotiveFamily } from '../../shared/locomotive-families';
import { railways } from '../../shared/railways';
import { modelPresentation } from '../../ui/catalog/wagon-presentation';
import { beerClass, esslingenClass } from '../../simulation/beer-class';
import { offers } from '../../simulation/procurement';
import type { Vehicle } from '../../shared/types';
import { catalogEntries } from '../../ui/catalog/catalog-source';
import { groupCatalogFamilies } from '../../ui/catalog/catalog-families';
import type { CatalogEntry, Fact } from '../../ui/catalog/catalog-entries';

export type FleetGroup = 'locomotives' | 'coaches' | 'goods';
type FleetVariant = Pick<Vehicle, 'model' | 'kind'> & {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  administration?: Vehicle['administration'];
  brakeCab?: boolean;
  facts: Fact[];
  suppliers: CatalogEntry['suppliers'];
  purchasable: boolean;
};
export type FleetEntry = {
  id: string;
  group: FleetGroup;
  title: string;
  subtitle: string;
  variants: FleetVariant[];
};

const entries = catalogEntries([beerClass, esslingenClass]);
const suppliersByModel = new Map(offers().map((o) => [o.model, o.suppliers]));

function locoLabel(member: CatalogEntry) {
  const region = railways[member.suppliers[0]];
  if (member.id === 't131' || member.id === 't131p')
    return region + ' · T 13.1';
  return member.id === 't13o' || member.id === 't13'
    ? region + ' · T 13'
    : region;
}
function variants(entry: CatalogEntry): FleetVariant[] {
  return (entry.members ?? [entry]).flatMap((member) =>
    (member.variants ?? [member]).map((variant) => {
      const suppliers = suppliersByModel.get(variant.portrait.model);
      const brakeCab = 'brakeCab' in variant ? variant.brakeCab : undefined;
      const view = modelPresentation(variant.portrait.model, brakeCab);
      return {
        ...variant.portrait,
        id: variant.id,
        title: view?.title ?? member.title,
        subtitle: view?.variant ?? member.subtitle,
        label: locomotiveFamily(member.portrait.model)
          ? locoLabel(member)
          : (view?.choice ?? member.title),
        brakeCab,
        facts: variant.facts,
        suppliers: suppliers ?? member.suppliers,
        purchasable: !!suppliers,
      };
    }),
  );
}

const families: FleetEntry[] = groupCatalogFamilies(entries).map((entry) => ({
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
}));

const groupOrder: FleetGroup[] = ['locomotives', 'coaches', 'goods'];

export const fleetEntries = groupOrder.flatMap((group) =>
  families.filter((entry) => entry.group === group),
);
