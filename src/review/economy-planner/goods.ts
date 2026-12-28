import { stationLevels } from '../../levels/catalog';
import type { Commodity } from '../../shared/types';
import { workVariant } from '../../shared/work-wagon-variants';
import { FREIGHT_TARIFF } from '../../simulation/prices';
import {
  cargoWagonClasses,
  type WagonClass,
} from '../../simulation/wagon-classes';
import type { Draft } from './model';

export const COMMODITIES = Object.keys(FREIGHT_TARIFF) as Commodity[];
const known = new Set<string>(COMMODITIES);
export function isCommodity(id: unknown): id is Commodity {
  return typeof id === 'string' && known.has(id);
}

const EPSILON = 1e-6;

export function wagonCount(tonnes: number, payload: number) {
  return Math.ceil(tonnes / payload - EPSILON);
}

export type WagonOption = { key: string; name: string; payload: number };
export type Release = 'regular' | 'preview' | 'planned';

export const RELEASE_NAMES: Record<Release, string> = {
  regular: 'spielbar',
  preview: 'nur Vorschau',
  planned: 'noch nicht spielbar',
};

const PIECES: Partial<Record<Commodity, { name: string; tonnes: number }>> = {
  Vieh: { name: 'Tiere', tonnes: 0.1 },
  Pferde: { name: 'Pferde', tonnes: 0.5 },
  Maschinen: { name: 'Maschinen', tonnes: 2 },
  'Größere Fahrzeuge': { name: 'Fahrzeuge', tonnes: 3 },
};

function wagonName(c: WagonClass) {
  const work = workVariant(c.key);
  if (work) return `X · ${work.name}`;
  const cab = c.cab === 'always' ? 'mit Bremserhaus' : '';
  return [c.mark, c.pattern, cab].filter(Boolean).join(' ');
}

const options = new Map(
  COMMODITIES.map((id) => [
    id,
    cargoWagonClasses.flatMap((c): WagonOption[] => {
      const spec = c.goods?.find((g) => g.commodity === id);
      if (!spec) return [];
      return [{ key: c.key, name: wagonName(c), payload: spec.amount }];
    }),
  ]),
);

export function wagonOptions(id: Commodity) {
  return options.get(id) ?? [];
}

export function wagonFor(draft: Draft, id: Commodity): WagonOption | null {
  const list = wagonOptions(id);
  return list.find((w) => w.key === draft.wagons[id]) ?? list[0] ?? null;
}

export function wagonCarries(key: string, id: Commodity) {
  return wagonOptions(id).some((w) => w.key === key);
}

const stores = stationLevels.flatMap((level) =>
  level.sites.flatMap((site) =>
    site.stores.map((store) => ({
      commodity: store.commodity,
      live:
        store.initial > 0 ||
        store.target > 0 ||
        site.recipes.some((r) =>
          [...r.inputs, ...r.outputs].some(
            (f) => f.commodity === store.commodity,
          ),
        ),
    })),
  ),
);

export function releaseOf(id: Commodity): Release {
  const entries = stores.filter((s) => s.commodity === id);
  if (entries.some((s) => s.live)) return 'regular';
  return entries.length ? 'preview' : 'planned';
}

export function pieces(id: Commodity, tonnes: number) {
  const piece = PIECES[id];
  if (!piece || tonnes <= 0) return null;
  return `≈ ${Math.round(tonnes / piece.tonnes)} ${piece.name}`;
}

export function wagonPace(amount: number, payload: number) {
  const days = Math.round(payload / amount);
  if (days > 1) return `≈ 1 Wagen alle ${days} Tage`;
  return `≈ ${wagonCount(amount, payload)} Wagen/Tag`;
}
