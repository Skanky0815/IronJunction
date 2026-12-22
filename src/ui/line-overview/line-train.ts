import { commodityName } from '../../shared/commodity-name';
import type {
  CargoOrder,
  Consist,
  GameState,
  IndustryId,
  Vehicle,
} from '../../shared/types';
import { industry } from '../../simulation/industries';
import { trainLabel } from '../../simulation/train-numbers';
import { trainCategories } from '../../simulation/train-categories';
import { NEIGHBOURS } from '../../simulation/neighbours';
import { formationVehicles } from '../../simulation/transfer-formation-rules';
import { tonnes } from '../economy/economy-view';

const EMPTY = 1e-7;

export function recipientText(id: IndustryId, s: GameState) {
  const target = industry(id, s);
  return target.recipient ?? `für ${target.name}`;
}

export function knownVehicles(s: GameState, c: Consist | undefined) {
  if (!c?.vehicleIds.length) return null;
  const vehicles = c.vehicleIds.map((id) => s.vehicles[id]);
  return vehicles.every(Boolean) ? vehicles : null;
}

export type VehicleCard = {
  id: string;
  number: string;
  load: string | null;
  target: string | null;
  delivery: boolean;
};

function orderOf(s: GameState, v: Vehicle) {
  return v.orderId ? (s.orders.find((x) => x.id === v.orderId) ?? null) : null;
}

function deliveryTarget(s: GameState, o: CargoOrder | null, v: Vehicle) {
  if (!o || o.phase === 'collected') return null;
  if (o.operation === 'unload' && !industry(o.to, s).external)
    return industry(o.to, s).name;
  if (
    o.operation === 'load' &&
    !industry(o.from, s).external &&
    v.load <= EMPTY
  )
    return `${industry(o.from, s).name} · zum Beladen`;
  return null;
}

function loadText(v: Vehicle) {
  if (v.kind !== 'wagon' || v.capacity <= 0) return null;
  return v.load > EMPTY
    ? `${tonnes(v.load)} ${commodityName(v.cargo)}`
    : 'leer';
}

export function vehicleCards(
  s: GameState,
  vehicles: Vehicle[],
  inbound: boolean,
): VehicleCard[] {
  return formationVehicles(vehicles).map((v) => {
    const delivery = inbound ? deliveryTarget(s, orderOf(s, v), v) : null;
    return {
      id: v.id,
      number: v.number,
      load: loadText(v),
      target: delivery ?? v.destination,
      delivery: delivery !== null,
    };
  });
}

function deliveryKey(s: GameState, o: CargoOrder, v: Vehicle) {
  if (o.phase === 'collected') return null;
  if (o.operation === 'unload' && !industry(o.to, s).external)
    return `${commodityName(o.commodity)} ${recipientText(o.to, s)}`;
  if (
    o.operation === 'load' &&
    !industry(o.from, s).external &&
    v.load <= EMPTY
  )
    return `leer zum Beladen mit ${commodityName(o.commodity)} ${recipientText(o.from, s)}`;
  return null;
}

function wagonWord(count: number) {
  return count === 1 ? '1 Wagen' : `${count} Wagen`;
}

export function deliveries(s: GameState, vehicles: Vehicle[]) {
  const counts = new Map<string, number>();
  for (const v of vehicles) {
    const o = orderOf(s, v);
    const key = o ? deliveryKey(s, o, v) : null;
    if (key) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([key, n]) => `${wagonWord(n)} ${key}`);
}

export function categoryName(c: Consist | undefined) {
  return c?.train ? trainCategories[c.train.category].name : 'ohne Zugnummer';
}

export function trainTitle(c: Consist | undefined, fallback: string) {
  return trainLabel(c?.train) || fallback;
}

export function onwardDestination(vehicles: Vehicle[] | null, from: string) {
  const names = Object.values(NEIGHBOURS).map((n) => n.name);
  const found = vehicles?.find(
    (v) =>
      v.destination && v.destination !== from && names.includes(v.destination),
  );
  return found?.destination ?? null;
}
