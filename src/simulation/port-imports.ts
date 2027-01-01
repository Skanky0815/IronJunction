import { receivingYard } from './port-yard';
import type { DistrictTrain, DistrictWagon } from '../shared/district-freight';
import type { GameState } from '../shared/types';
import { wagonVehicle } from './wagon-vehicles';
import { wagonClass, wagonClasses } from './wagon-classes';
import { OWN_FLEET } from './prices';
import { parked } from './level-kit';
import { occupancy } from './track';
import { emit } from './engine-events';
import { createWagonOrder, syncCargoVehicle } from './economy-wagons';
import { storeState } from './economy-state';
import { updateTransports } from './economy-transport';

const van = wagonClasses.find((c) => c.key === 'pwg')!;
export function importVehicle(id: string, model: string, brakeCab: boolean) {
  const spec = wagonClass(model)!;
  const [, number, time, index] = id.split('-');
  const serial =
    Number(number) * 100 +
    Number(index) +
    Math.floor(Number(time) / 86400) * 2000;
  return wagonVehicle(
    spec,
    { id, number: spec.mark + ' ' + serial, owner: OWN_FLEET },
    { brakeCab, livery: 'standard', weathering: 0 },
  );
}
export function receiveCar(s: GameState, w: DistrictWagon) {
  const v = importVehicle('dg-' + w.id, w.model, w.brakeCab);
  s.vehicles[v.id] = v;
  const t = s.economy.transports.find((t) => t.id === w.transport)!;
  t.assigned = 0;
  const o = createWagonOrder(s, v, t, w.amount);
  if (o.operation === 'load') {
    o.phase = 'ready';
    o.remaining = 0;
  }
  v.load = w.amount;
  storeState(s, t.from, w.commodity)!.produced += w.amount;
  syncCargoVehicle(v, o, s);
  w.vehicleId = v.id;
  return v.id;
}
function freeTrack(s: GameState, t: DistrictTrain) {
  const occupied = occupancy(s);
  const blocked = [
    ...s.reservations,
    ...s.preparedRoutes.map((p) => p.reservation),
  ];
  return receivingYard(s).preferred.find(
    (id) =>
      s.network.edges[id].geometry.length > t.length + 60 &&
      !occupied.some((p) => p.edgeId === id) &&
      !blocked.some((r) => r.sections.some((p) => p.edgeId === id)),
  );
}
export function receiveTrain(s: GameState, t: DistrictTrain) {
  const cars = t.wagons.filter((w) => w.transport && !w.vehicleId);
  if (!cars.length) return;
  const track = freeTrack(s, t);
  if (!track) return;
  const ids = cars.map((w) => receiveCar(s, w));
  const id = 'dg-' + t.number + '-' + t.calls[0].time + '-0';
  if (!s.vehicles[id]) {
    s.vehicles[id] = importVehicle(id, van.model, van.cab === 'always');
    ids.unshift(id);
  }
  s.consists.push(
    parked(
      'eingang-' + ids[0],
      ids,
      track,
      t.length + 35,
      'Dg ' + t.number + ' · zur Verteilung',
    ),
  );
  updateTransports(s);
  emit(
    s,
    `Dg ${t.number} auf ${track.toUpperCase()} · ${cars.length} Wagen für die Übergaben.`,
    'success',
  );
}
