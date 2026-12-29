import { commodityName } from '../shared/commodity-name';
import { isCoalBunker } from './coal-bunkers';
import { defectCost } from './locomotive-damage';
import { MAINTENANCE, maintenanceDue } from './maintenance';
import type {
  CargoOrder,
  Consist,
  GameState,
  ServiceKind,
  TimetableEntry,
  Vehicle,
} from '../shared/types';
import { book } from './ledger';
import { industry } from './industries';
import { supplyCapacity } from './locomotive-classes';
import {
  COAL_PRICE,
  FREIGHT_TARIFF,
  LATE_FACTOR,
  REPAIR_RATE,
  TRAIN_FEE,
  WATER_PRICE,
  ownVehicle,
} from './prices';
import { LATE_THRESHOLD, arrivalDelay, departureDelay } from './timetable';

function tonnes(amount: number) {
  return `${amount.toLocaleString('de-DE', { maximumFractionDigits: 1 })} t`;
}

function route(s: GameState, o: CargoOrder) {
  return `${industry(o.from, s).name} → ${industry(o.to, s).name}`;
}

export function settleDelivery(s: GameState, o: CargoOrder, amount: number) {
  if (o.commodity === 'Kohle' && isCoalBunker(s, o.to)) return;
  const v = s.vehicles[o.vehicleId];
  book(
    s,
    'Fracht',
    amount * FREIGHT_TARIFF[o.commodity],
    `${tonnes(amount)} ${commodityName(o.commodity)} ${route(s, o)} · ${v.number}`,
    o.settled ? `fracht:${o.id}:${s.ledger.nextId}` : `fracht:${o.id}`,
  );
}

export function settleUnloaded(s: GameState, o: CargoOrder) {
  const unloaded = o.amount - s.vehicles[o.vehicleId].load;
  const due = unloaded - (o.settled ?? 0);
  if (due <= 1e-6) return;
  settleDelivery(s, o, due);
  o.settled = unloaded;
}

export function chargeCoalPurchase(s: GameState, o: CargoOrder) {
  if (o.commodity !== 'Kohle' || !isCoalBunker(s, o.to)) return;
  book(
    s,
    'Kohle',
    -o.amount * COAL_PRICE.pit,
    `Kohle ab Zeche ${industry(o.from, s).name}: ${tonnes(o.amount)} für ${industry(o.to, s).name}`,
    `zeche:${o.id}`,
  );
}

export function repairCost(v: Vehicle) {
  return (100 - v.condition) * v.purchaseCost * REPAIR_RATE + defectCost(v);
}

function serviceCost(s: GameState, c: Consist, kind: ServiceKind) {
  const id = c.vehicleIds.find((id) => s.vehicles[id].kind === 'locomotive');
  const v = id ? s.vehicles[id] : null;
  if (!v || !ownVehicle(v) || v.loan) return null;
  if (kind === 'water') {
    const litres = supplyCapacity(v).water - v.water;
    return { v, amount: (litres / 1000) * WATER_PRICE, what: 'Wasser' };
  }
  if (kind === 'repair') {
    const repair = repairCost(v);
    if (!maintenanceDue(v)) return { v, amount: repair, what: 'Reparatur' };
    const amount = repair + v.purchaseCost * MAINTENANCE.rate;
    return { v, amount, what: 'Wartung und Reparatur' };
  }
  return null;
}

export function chargeService(s: GameState, c: Consist, kind: ServiceKind) {
  const cost = serviceCost(s, c, kind);
  if (!cost) return;
  const category = kind === 'water' ? 'Wasser' : 'Reparatur';
  book(s, category, -cost.amount, `${cost.what} · ${cost.v.number}`);
}

export function trainLate(entry: TimetableEntry) {
  const at = entry.departure ?? entry.arrival ?? entry.stamped ?? 0;
  return [arrivalDelay(entry, at), departureDelay(entry, at)].some(
    (d) => d !== null && d > LATE_THRESHOLD,
  );
}

export function trainFee(entry: TimetableEntry) {
  return TRAIN_FEE[entry.service] * (trainLate(entry) ? LATE_FACTOR : 1);
}

export function settleTrain(s: GameState, entry: TimetableEntry) {
  const late = trainLate(entry) ? ' · verspätet' : '';
  book(
    s,
    'Zugleistung',
    trainFee(entry),
    `${entry.category} ${entry.number}${late}`,
    `zug:${entry.service}:${entry.number}:${entry.stamped}`,
  );
}
