import type { DistrictTrain, DistrictWagon } from '../shared/district-freight';
import type { GameState } from '../shared/types';
import { wagonVehicle } from './wagon-vehicles';
import { wagonClass, wagonClasses } from './wagon-classes';
import { OWN_FLEET } from './prices';
import { createWagonOrder, syncCargoVehicle } from './economy-wagons';
import { storeState } from './economy-state';
import { operatingRegion } from '../levels/regions';
import { distance } from '../levels/regions/network';
import { storeConfig } from './industries';
import { locomotiveClass } from './locomotive-classes';
import { locomotiveVehicle } from './locomotive-vehicle';
import { stageInbound } from './inbound-freight';
import { wearVehicles } from './engine-tick';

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

export function importEngine(t: DistrictTrain) {
  const spec = locomotiveClass(t.engine)!;
  const id = 'zuglok-' + t.number + '-' + t.calls[0].time;
  return locomotiveVehicle(spec, id, spec.number);
}

export function importOrigin(s: GameState, w: DistrictWagon) {
  const id = operatingRegion(s).distribution.stores.find(
    (id) => storeConfig(id, w.commodity, s)?.role === 'output',
  );
  if (!id) throw Error('Kein Umschlaglager für ' + w.commodity);
  return id;
}

function loadCar(s: GameState, w: DistrictWagon, source: string) {
  const v = importVehicle('dg-' + w.id, w.model, w.brakeCab);
  s.vehicles[v.id] = v;
  v.load = w.amount;
  v.cargo = w.commodity;
  storeState(s, source, w.commodity)!.produced += w.amount;
  w.vehicleId = v.id;
  return v;
}

export function receiveCar(s: GameState, w: DistrictWagon) {
  const t = s.economy.transports.find((t) => t.id === w.transport)!;
  const v = w.vehicleId ? s.vehicles[w.vehicleId] : loadCar(s, w, t.from);
  t.assigned = 0;
  const o = createWagonOrder(s, v, t, w.amount);
  if (o.operation === 'load') {
    o.phase = 'ready';
    o.remaining = 0;
  }
  syncCargoVehicle(v, o, s);
  return v.id;
}

export function offerImport(s: GameState, t: DistrictTrain) {
  const peer = t.calls.at(-2)!;
  if (t.visit || s.time < peer.time) return;
  const engine = importEngine(t);
  const id = 'dg-' + t.number + '-' + t.calls[0].time + '-0';
  s.vehicles[engine.id] = engine;
  s.vehicles[id] = importVehicle(id, van.model, van.cab === 'always');
  const cars = t.wagons.map((w) => loadCar(s, w, importOrigin(s, w)).id);
  const { c } = stageInbound(s, peer.station, [engine.id, id, ...cars], {
    number: t.number,
    due: t.calls.at(-1)!.time,
  });
  const path = t.calls.slice(0, -1).map((call) => call.station);
  wearVehicles(
    s,
    c,
    distance(operatingRegion(s), path),
    peer.time - t.calls[0].time,
  );
  t.visit = { locomotiveId: engine.id, coal: false, water: false };
}
