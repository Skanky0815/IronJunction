import { supplierIds, type Railway } from '../../shared/railways';
import type { Commodity } from '../../shared/types';
import type { Analysis, FlowResult } from './analysis';
import { wagonFor } from './goods';
import { portName, rounded, type Draft, type Region, type Site } from './model';
import { TOWN_SIZES, TOWNS, type TownSize } from '../../shared/towns';

export const TRAIN_WAGONS = 20;
export const FULL_TRAIN = 10;

export type Trade = {
  from: Railway;
  to: Railway;
  commodity: Commodity;
  tonnes: number;
  wagons: number;
};
export type Rest = { name: string; commodity: Commodity; tonnes: number };
export type Country = {
  railway: Railway;
  regions: Region[];
  towns: string;
  exports: Trade[];
  imports: Trade[];
  spare: Rest[];
  missing: Rest[];
};

function owners({ network }: Analysis) {
  return new Map(network.stations.map((s) => [s.id, s.administration]));
}

function merge(trades: Trade[], key: (trade: Trade) => string) {
  const merged = new Map<string, Trade>();
  for (const trade of trades) {
    const known = merged.get(key(trade));
    merged.set(key(trade), {
      ...trade,
      tonnes: rounded(trade.tonnes + (known?.tonnes ?? 0)),
      wagons: rounded(trade.wagons + (known?.wagons ?? 0)),
    });
  }
  return [...merged.values()].sort((a, b) => b.wagons - a.wagons);
}

export function tradesOf(draft: Draft, analysis: Analysis): Trade[] {
  const owner = owners(analysis);
  const trade = (f: FlowResult): Trade[] => {
    const from = owner.get(f.from.station);
    const to = owner.get(f.to.station);
    if (!from || !to || from === to || f.assigned <= 0) return [];
    const { commodity, assigned: tonnes } = f;
    const payload = wagonFor(draft, commodity)?.payload;
    const wagons = payload ? tonnes / payload : 0;
    return [{ from, to, commodity, tonnes, wagons }];
  };
  return merge(
    analysis.flows.flatMap(trade),
    (t) => `${t.from}:${t.to}:${t.commodity}`,
  );
}

function restsOf(analysis: Analysis, railway: Railway, direction: string) {
  const owner = owners(analysis);
  const open = new Map<string, Rest>();
  for (const { site, port, open: tonnes, direction: side } of analysis.ports) {
    if (side !== direction || tonnes <= 0) continue;
    if (owner.get(site.station) !== railway) continue;
    const name = portName(port);
    const sum = rounded(tonnes + (open.get(name)?.tonnes ?? 0));
    open.set(name, { name, commodity: port.commodity, tonnes: sum });
  }
  return [...open.values()].sort((a, b) => b.tonnes - a.tonnes);
}

const PLURALS: Record<TownSize, string> = {
  grossstadt: 'Großstädte',
  provinz: 'Provinzhauptstädte',
  kreisstadt: 'Kreisstädte',
  stadt: 'Städte',
  dorf: 'Dörfer',
};

function townList(sites: Site[]) {
  return TOWN_SIZES.flatMap((size) => {
    const count = sites.filter((s) => s.town === size).length;
    if (!count) return [];
    return [`${count} ${count > 1 ? PLURALS[size] : TOWNS[size].name}`];
  }).join(', ');
}

export function countriesOf(draft: Draft, analysis: Analysis): Country[] {
  const owner = owners(analysis);
  const trades = tradesOf(draft, analysis);
  const byGood = (side: 'from' | 'to', railway: Railway) =>
    merge(
      trades.filter((t) => t[side] === railway),
      (t) => t.commodity,
    );
  const countries = supplierIds.map((railway) => ({
    railway,
    regions: (draft.regions ?? []).filter((r) => owner.get(r.hub) === railway),
    towns: townList(
      draft.sites.filter((s) => owner.get(s.station) === railway),
    ),
    exports: byGood('from', railway),
    imports: byGood('to', railway),
    spare: restsOf(analysis, railway, 'outputs'),
    missing: restsOf(analysis, railway, 'inputs'),
  }));
  const used = new Set(analysis.network.stations.map((s) => s.administration));
  return countries.filter((c) => used.has(c.railway));
}

export function trainRhythm(wagons: number) {
  if (wagons >= FULL_TRAIN) return `${Math.ceil(wagons / TRAIN_WAGONS)} je Tag`;
  const days = Math.ceil(FULL_TRAIN / wagons);
  return days > 10 ? 'einzelne Wagen' : `alle ${days} Tage`;
}
