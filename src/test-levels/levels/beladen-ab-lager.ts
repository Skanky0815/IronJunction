import { startStation } from '../../simulation/district';
import { applyCommand } from '../../simulation/engine';
import { planEconomy } from '../../simulation/economy';
import { storeState } from '../../simulation/economy-state';
import { updateTransports } from '../../simulation/economy-transport';
import { loadNeighbourOrder } from '../../simulation/economy-wagons';
import { loadingZone } from '../../simulation/loading-zones';
import { setPurchasePickup } from '../../simulation/purchase-pickup';
import { wagonClasses } from '../../simulation/wagon-classes';
import type { Commodity, GameState, IndustryId } from '../../shared/types';
import { parked, type TestLevel } from '../kit';

function setStock(
  s: GameState,
  id: IndustryId,
  commodity: Commodity,
  amount: number,
) {
  const store = storeState(s, id, commodity)!;
  const delta = amount - store.amount;
  store.amount = amount;
  if (delta > 0) store.produced += delta;
  else store.consumed -= delta;
}

function placeWagon(s: GameState, track: string, offset: number) {
  const { model } = wagonClasses.find((c) => c.key === 'smlru')!;
  applyCommand(s, { type: 'buyVehicle', model });
  const { id } = s.purchases.at(-1)!;
  setPurchasePickup(s, id, true);
  const c = s.consists.find((x) => x.vehicleIds.includes(id))!;
  s.transfers.parkedWagons = s.transfers.parkedWagons.filter(
    (w) => w.vehicleId !== id,
  );
  const head = loadingZone(s.network, track).high - 1 - offset;
  Object.assign(c, parked(c.id, [id], track, head, 'Abgestellt'));
  delete c.offstage;
  return s.vehicles[id];
}

function build() {
  const s = startStation('falkenried', false);
  s.time = 10 * 3600;
  s.economy.transports = s.economy.transports.filter((x) => x.assigned > 0);
  s.economy.demands = s.economy.demands.filter((d) =>
    s.economy.transports.some((x) => x.demandId === d.id),
  );
  s.economy.planAt = s.time;
  setStock(s, 'saw', 'Schnittholz', 2);
  setStock(s, 'saw', 'Rundholz', 20);
  setStock(s, 'mine', 'Schotter', 5);
  planEconomy(s);
  placeWagon(s, 'saw', 0);
  placeWagon(s, 'saw', 16);
  const logs = placeWagon(s, 'sawLogs', 0);
  const supply = s.economy.transports.find(
    (t) => t.to === 'saw' && t.commodity === 'Rundholz',
  )!;
  loadNeighbourOrder(s, logs, supply, 8);
  setStock(s, 'saw', 'Rundholz', 77);
  updateTransports(s);
  s.paused = false;
  return s;
}

export const level: TestLevel = {
  id: 'beladen-ab-lager',
  title: { name: 'Falkenried', kind: 'Beladen ab jeder Menge' },
  build,
};
