import type {
  Consist,
  GameState,
  TransferTrip,
  Vehicle,
} from '../shared/types';
import { coalCraneSites } from './coal-sites';
import { emit } from './engine-events';
import { book } from './ledger';
import { localName } from './level-services';
import { repairStands } from './level-depot';
import { driveOffstage } from './line-supplies';
import { mend } from './locomotive-damage';
import {
  bufferCost,
  defectOf,
  wearsOut,
  working,
} from './locomotive-condition';
import { supplyCapacity } from './locomotive-classes';
import { completeMaintenance } from './maintenance';
import { stationById } from './neighbour-stock';
import { COAL_PRICE, WATER_PRICE } from './prices';
import { sendInbound } from './rescue';
import { smokeboxSpans } from './service-spans';
import { repairCost } from './settlement';
import { slagPitSpans } from './slag-pit';
import { parkRemainder } from './transfer-return';
import { waterCraneSites } from './water-cranes';

export const NEIGHBOUR_REPAIR = 1800;

function fillWater(s: GameState, v: Vehicle) {
  const litres = supplyCapacity(v).water - v.water;
  if (litres <= 0) return;
  v.water += litres;
  const text = `Wasser beim Nachbarn · ${v.number}`;
  book(s, 'Wasser', (-litres / 1000) * WATER_PRICE, text);
}

function fillCoal(s: GameState, v: Vehicle) {
  const kg = supplyCapacity(v).fuel - v.fuel;
  if (kg <= 0) return;
  v.fuel += kg;
  const text = `Kohle beim Nachbarn · ${v.number}`;
  book(s, 'Kohle', (-kg / 1000) * COAL_PRICE.pit, text);
}

function mendBuffers(s: GameState, v: Vehicle) {
  const text = `Puffer beim Nachbarn · ${v.number}`;
  book(s, 'Reparatur', -bufferCost(v), text);
  delete v.trouble!.buffers;
}

function serve(s: GameState, v: Vehicle) {
  if (!waterCraneSites(s.network).length) fillWater(s, v);
  if (!coalCraneSites(s.network).length) fillCoal(s, v);
  if (v.trouble?.buffers && !repairStands(s.network).length) mendBuffers(s, v);
  if (!slagPitSpans(s.network).length) v.slagKg = 0;
  if (!smokeboxSpans(s.network).length) v.smokeboxKg = 0;
}

export function serveAtNeighbour(s: GameState, consistId: string) {
  const c = s.consists.find((x) => x.id === consistId);
  if (!c?.offstage) return;
  for (const id of c.vehicleIds) {
    const v = s.vehicles[id];
    if (wearsOut(v) && working(v)) serve(s, v);
  }
}

function repair(s: GameState, v: Vehicle) {
  const cost = repairCost(v);
  book(s, 'Reparatur', -cost, `Reparatur beim Nachbarn · ${v.number}`);
  mend(v);
  completeMaintenance(v);
  serve(s, v);
}

function sendHome(s: GameState, trip: TransferTrip, v: Vehicle) {
  const broken = !!defectOf(v);
  if (broken) repair(s, v);
  const { c, run } = sendInbound(
    s,
    v,
    trip.neighbourId,
    broken ? NEIGHBOUR_REPAIR : 0,
  );
  driveOffstage(s, c, run, 'nach ' + localName(s));
  if (!broken) return;
  const name = stationById(s.network, trip.neighbourId)!.name;
  emit(s, `${v.number} wird in ${name} repariert und kommt danach zurück.`);
}

export function releaseLocomotives(
  s: GameState,
  trip: TransferTrip,
  c: Consist,
) {
  const lead = s.vehicles[trip.locomotiveId];
  const own = c.vehicleIds
    .map((id) => s.vehicles[id])
    .filter((v) => v !== lead && wearsOut(v) && (lead.loan || defectOf(v)));
  c.vehicleIds = c.vehicleIds.filter((id) => !own.some((v) => v.id === id));
  for (const v of own) sendHome(s, trip, v);
}

export function retireLoan(s: GameState, trip: TransferTrip, c: Consist) {
  const id = trip.locomotiveId;
  const rest = c.vehicleIds.filter((x) => x !== id);
  s.transfers.trips = s.transfers.trips.filter((t) => t !== trip);
  s.shunting = s.shunting.filter((o) => o.locomotiveId !== id);
  s.consists = s.consists.filter((x) => x !== c);
  delete s.vehicles[id];
  if (rest.length) parkRemainder(s, trip, rest);
}
