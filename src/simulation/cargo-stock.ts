import { commodityName } from '../shared/commodity-name';
import type { CargoOrder, GameState } from '../shared/types';
import { bulkGoods } from './bulk-goods';
import { EPSILON, storeState } from './economy-state';
import { siteIndustry } from './industries';
import { fillable, openPlan } from './wagon-fill';

const tonnes = (n: number) =>
  `${n.toLocaleString('de-DE', { maximumFractionDigits: 1 })} t`;

export function storeWaitReason(s: GameState, o: CargoOrder) {
  const site = siteIndustry(o.site, s);
  const store = storeState(s, site.id, o.commodity)!;
  const config = site.stores.find((x) => x.commodity === o.commodity)!;
  if (o.operation === 'load' && store.amount <= EPSILON)
    return `Kein ${commodityName(o.commodity)} im Lager des ${site.name}s.`;
  if (o.operation === 'unload' && store.amount >= config.capacity - EPSILON)
    return `Lager für ${commodityName(o.commodity)} am ${site.name} ist voll.`;
  return null;
}

export function awaitsFullLoad(o: CargoOrder) {
  return o.operation === 'load' && bulkGoods(o.commodity) && fillable(o);
}

export function awaitsGoods(s: GameState, o: CargoOrder) {
  return (
    o.operation === 'load' &&
    fillable(o) &&
    s.vehicles[o.vehicleId].load >= o.amount - EPSILON
  );
}

export function stockWaitReason(s: GameState, o: CargoOrder) {
  if (awaitsFullLoad(o))
    return `Für die volle Wagenladung fehlen ${tonnes(openPlan(o))} ${commodityName(o.commodity)}.`;
  if (awaitsGoods(s, o))
    return `Wartet auf ${commodityName(o.commodity)}: ${siteIndustry(o.site, s).name}.`;
  return storeWaitReason(s, o);
}

export function reportableWait(s: GameState, o: CargoOrder) {
  return s.vehicles[o.vehicleId].load > EPSILON && awaitsGoods(s, o)
    ? null
    : storeWaitReason(s, o);
}
