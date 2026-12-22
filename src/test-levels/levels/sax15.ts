import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { ITV } from '../../shared/itv-geometry';
import { applyCommand } from '../../simulation/engine';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { saxonWagon } from '../saxon-wagon';

function formation(end?: 1 | -1) {
  const loco = locomotiveVehicle(
    locomotiveClass(ITV.model)!,
    'itv-1',
    'I TV · ' + ITV.serial,
  );
  const grey = saxonWagon('sax15-1', 'boards', true);
  const brown = saxonWagon('sax15-2', 'logs');
  grey.facing = 1;
  brown.facing = -1;
  return end === 1
    ? [grey, brown, loco]
    : end === -1
      ? [brown, grey, loco]
      : [loco, escort(), ...woodAndEmpty(), grey, brown];
}

function woodAndEmpty() {
  return ['logs', 'boards', 'empty'].map((load, i) => ({
    ...saxonWagon('sax15-' + (i + 3), load, i === 1),
    number: 'Sml ' + (43103 + i),
  }));
}

function escort() {
  return wagonVehicle(
    wagonClasses.find((w) => w.key === 'pwg')!,
    { id: 'pwg-1', number: 'Pwg 4012', owner: 'K.P.E.V.' },
  );
}

function build(end?: 1 | -1) {
  const cars = formation(end);
  const train = parked(
    'sax15',
    cars.map((c) => c.id),
    'bogen',
    124,
    'Sächsische Rungenwagen',
  );
  train.movementMode = end ? 'shunt' : 'train';
  if (end) {
    train.shunterEnd = 1;
    train.shunterSide = end;
  }
  const track = curvedSiding(90, Math.PI / 4);
  if (!end) delete track.edges.bogen.shuntOnly;
  const state = levelState(track, cars, [train]);
  applyCommand(state, {
    type: 'driveTo',
    consistId: train.id,
    edgeId: 'bogen',
    distance: 243,
  });
  state.paused = true;
  return state;
}
export function levels(): TestLevel[] {
  return [
    {
      id: 'sax15',
      title: { name: 'Testebene', kind: 'I TV · Sächsische Rungenwagen' },
      build: () => build(),
    },
    {
      id: 'e2e-sax15-rangierer',
      title: { name: 'Testebene', kind: 'Rangierer am Bremserhaus' },
      build: () => build(1),
    },
    {
      id: 'e2e-sax15-tritt',
      title: { name: 'Testebene', kind: 'Rangierer am Endtritt' },
      build: () => build(-1),
    },
  ];
}
