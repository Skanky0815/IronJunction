import { alignTable } from './turntable';
import { startHarbourCargo } from './westhafen-cargo';
import { wagonVehicle } from './wagon-vehicles';
import { wagonClasses } from './wagon-classes';
import { westhafenNetwork } from '../test-levels/westhafen-network';
import { startWesthafenRun } from './westhafen-schedule';
import { networkState } from './world';
import { parked } from './level-kit';
import { initialFleet, passengerFleet } from './world-fleet';
import { serviceLines, serviceLocomotive } from './train-services';
import { PASSENGER_BAGGAGE } from './passenger-baggage';
import { PASSENGER_COACHES } from './passenger';
import { OWN_FLEET } from './prices';
import type { Network, Vehicle } from '../shared/types';

function platformTrain(n: Network, fleet: Record<string, Vehicle>) {
  const loco = serviceLocomotive(fleet, serviceLines.passenger);
  const coaches = passengerFleet(fleet);
  const ids = [PASSENGER_BAGGAGE, ...PASSENGER_COACHES];
  const vehicles = [loco, ...ids.map((id) => coaches[id])];
  const stop = n.stopMarkers.find((m) => m.id === 'H-P3')!;
  const head = n.edges.p3.geometry.length - stop.position.distance;
  const train = parked(
    'personenzug',
    vehicles.map((v) => v.id),
    'p3',
    head,
    'Bereit zum Umsetzen',
  );
  train.path[0].direction = -1;
  return { vehicles, train };
}

function harbourFleet(base: Record<string, Vehicle>) {
  const loco = serviceLocomotive(base, serviceLines.freight, {
    id: 'lok-01',
    model: 'Preußische T 16.1',
    number: 'T 16.1 · 8158',
  });
  return [
    loco,
    base['wagen-01'],
    base['wagen-02'],
    { ...base['wagen-04'], load: 0 },
    { ...base['wagen-05'], load: 0 },
    wagonVehicle(
      wagonClasses.find((c) => c.key === 'smlru')!,
      { id: 'hafen-sml', number: 'Sml (Ru) 60204', owner: OWN_FLEET },
    ),
    wagonVehicle(
      wagonClasses.find((c) => c.key === 'nm')!,
      { id: 'hafen-nm', number: 'Nm 60201', owner: OWN_FLEET },
    ),
  ];
}

function harbourConsists(network: Network) {
  return [
    parked('hafenlok', ['lok-01'], 'ha', 55, 'Bereit zum Rangieren'),
    parked('offene', ['wagen-01', 'wagen-02'], 'g1', 105, 'Bereit'),
    parked('fischwagen', ['hafen-nm'], 'k1', 90, 'Am Fischschuppen'),
    parked('holz', ['hafen-sml'], 'f1', 55, 'Am Holzlager'),
    parked(
      'lebensmittel',
      ['wagen-04'],
      'f2',
      network.edges.f2.geometry.length - 80,
      'Am Lebensmittelschuppen',
    ),
    parked(
      'fracht',
      ['wagen-05'],
      'l1',
      network.edges.l1.geometry.length - 75,
      'Am Frachtkai',
    ),
  ];
}
export function westhafen(fixed = true) {
  const network = westhafenNetwork();
  const base = initialFleet();
  const { vehicles, train } = platformTrain(network, base);
  const stock = [...vehicles, ...harbourFleet(base)];
  const fleet = Object.fromEntries(
    stock.map((v) => [v.id, { ...v, owner: OWN_FLEET, destination: null }]),
  );
  const state = networkState(network, fleet, [
    train,
    ...harbourConsists(network),
  ]);
  for (const line of network.lines)
    state.lineBlocks.find((b) => b.id === line.id)!.direction =
      line.running ?? 'neutral';
  state.interlockingMode = 'automatic';
  alignTable(network, 0, true);
  state.turntable = { angle: 0, target: 0 };
  state.paused = true;
  state.events[0].message =
    'Westhafen · T 11 an P3, T 16.1 auf dem Ausziehgleis im Hafen.';
  startHarbourCargo(state);
  if (fixed) startWesthafenRun(state, train);
  return state;
}
