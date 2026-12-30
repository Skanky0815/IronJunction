import { cityNumber } from '../../shared/t11-geometry';
import { cityLayouts } from '../../rendering/t11-layout';
import { VIB } from '../../shared/vib-geometry';
import { WT5 } from '../../shared/wt5-geometry';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { applyCommand } from '../../simulation/engine';
export const levels = () =>
  ([1, -1] as const).flatMap((f) => [
    tankLevel(f, WT5),
    tankLevel(f, VIB),
    tankLevel(f, cityLayouts.t91),
    tankLevel(f, cityLayouts.t51o),
    tankLevel(f, cityLayouts.t51),
    tankLevel(f, cityLayouts.t52),
    tankLevel(f, cityLayouts.t20),
    tankLevel(f, cityLayouts.t16),
    tankLevel(f, cityLayouts.t15),
    tankLevel(f, cityLayouts.t141),
    tankLevel(f, cityLayouts.t14),
    tankLevel(f, cityLayouts.t14el),
    tankLevel(f, cityLayouts.t10),
    tankLevel(f, cityLayouts.t8),
    tankLevel(f, cityLayouts.t7),
    tankLevel(f, cityLayouts.t6),
  ]);
function tankLevel(facing: 1 | -1, g: { model: string }): TestLevel {
  const entry = locomotiveClass(g.model)!;
  const number =
    facing === -1 ? cityNumber(entry.key, 1, 'service') : undefined;
  const spec = number ? { ...entry, number } : entry;
  return {
    id: spec.key + (facing === 1 ? '' : '-rueckwaerts'),
    title: { name: 'Testebene', kind: spec.number },
    build: () => build(facing, spec),
  };
}
function coaches() {
  return ['c3', 'bc3'].map((key, i) =>
    wagonVehicle(
      wagonClasses.find((w) => w.key === key)!,
      { id: key + '-' + i, number: String(4020 + i), owner: 'K.P.E.V.' },
    ),
  );
}
function build(
  facing: 1 | -1,
  spec: NonNullable<ReturnType<typeof locomotiveClass>>,
) {
  const id =
    spec.key === 't91'
      ? 't91-test'
      : spec.key + '-' + spec.number.split(' · ')[1];
  const loco = locomotiveVehicle(spec, id, spec.number);
  loco.facing = facing;
  const vehicles = [loco, ...coaches()];
  const train = parked(
    spec.key,
    vehicles.map((v) => v.id),
    'bogen',
    127,
    spec.number,
  );
  const state = levelState(curvedSiding(90, Math.PI / 4, 180), vehicles, [
    train,
  ]);
  applyCommand(state, {
    type: 'driveTo',
    consistId: train.id,
    edgeId: 'bogen',
    distance: 201,
  });
  state.paused = true;
  return state;
}
