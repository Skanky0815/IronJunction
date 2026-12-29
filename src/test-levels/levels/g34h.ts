import { BAY55 } from '../../shared/bay55-geometry';
import { G34H } from '../../shared/g34h-geometry';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { applyCommand } from '../../simulation/engine';
function car(key: string, i: number) {
  return wagonVehicle(
    wagonClasses.find((w) => w.key === key)!,
    { id: key + '-' + i, number: String(24517 + i), owner: 'BAYERN' },
  );
}
export function g34hLevel(facing: 1 | -1): TestLevel {
  const freight = facing === 1;
  const kind = freight ? 'Güterzug' : 'Übergabe';
  return {
    id: freight ? 'bay-g34h' : 'bay-g34h-uebergabe',
    title: { name: 'Testebene', kind: 'G 3/4 H · ' + kind },
    build: () => build(facing, kind),
  };
}
export function bay55Level(facing: 1 | -1): TestLevel {
  const kind = facing === 1 ? 'Güterzug vor der Rampe' : 'Tender voraus';
  return {
    id: facing === 1 ? 'bay-g55' : 'bay-g55-rueckwaerts',
    title: { name: 'Testebene', kind: 'G 5/5 · ' + kind },
    build: () => build(facing, kind, true),
  };
}
function track(ramp: boolean) {
  const network = curvedSiding(90, Math.PI / 4, 180);
  const g = network.edges.bogen.geometry;
  if (ramp)
    g.profile = [
      [0, 0],
      [129, 0],
      [g.length, (g.length - 129) * 0.01],
    ];
  return network;
}
function build(facing: 1 | -1, kind: string, ramp = false) {
  const freight = ramp || facing === 1;
  const spec = locomotiveClass(ramp ? BAY55.model : G34H.model)!;
  const loco = locomotiveVehicle(
    spec,
    ramp ? 'bay55-5801' : 'g34h-7055',
    spec.number,
  );
  loco.facing = facing;
  const cars = (freight ? ['g', 'omk', 'g', 'omk', 'g'] : ['g', 'omk']).map(
    car,
  );
  const vehicles = [loco, ...cars];
  const train = parked(
    ramp ? 'bay55' : 'g34h',
    vehicles.map((v) => v.id),
    'bogen',
    127,
    kind,
  );
  const state = levelState(track(ramp), vehicles, [train]);
  applyCommand(state, {
    type: 'driveTo',
    consistId: train.id,
    edgeId: 'bogen',
    distance: 201,
  });
  state.paused = true;
  return state;
}
