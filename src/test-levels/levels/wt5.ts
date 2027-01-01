import {
  regionalKeys,
  t3Regions,
  regionalNumber,
} from '../../shared/t3-regional';
import { prPreview } from '../../review/pr-local';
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
const alsaceLevels = (f: 1 | -1) =>
  [cityLayouts.t9el, cityLayouts.t12el, cityLayouts.t16el].map((layout) =>
    localLevel(f, layout),
  );
export const levels = () =>
  ([1, -1] as const).flatMap((f) => [
    ...['7.1', '7.2', '7.3', '8.2', '8.3', '9', '8'].map((n) =>
      localLevel(f, { model: 'Preußische G ' + n }),
    ),
    ...regionalKeys.map((key) => localLevel(f, t3Regions[key])),
    localLevel(f, cityLayouts.t4m),
    ...alsaceLevels(f),
    localLevel(f, WT5),
    localLevel(f, VIB),
    localLevel(f, cityLayouts.t91),
    localLevel(f, cityLayouts.t51o),
    localLevel(f, cityLayouts.t51),
    localLevel(f, cityLayouts.t52),
    localLevel(f, { model: 'Preußische T 3' }),
    ...(
      ['sivt', 'svt', 'xiht', 't43', 't42', 't41', 't2', 't1', 't0'] as const
    ).map((key) => localLevel(f, cityLayouts[key])),
    localLevel(f, cityLayouts.t20),
    localLevel(f, cityLayouts.t16),
    localLevel(f, cityLayouts.t15),
    localLevel(f, cityLayouts.t141),
    localLevel(f, cityLayouts.t14),
    localLevel(f, cityLayouts.t14el),
    localLevel(f, cityLayouts.t10),
    localLevel(f, cityLayouts.t8),
    localLevel(f, cityLayouts.t7),
    localLevel(f, cityLayouts.t6),
  ]);
function localLevel(facing: 1 | -1, g: { model: string }): TestLevel {
  const entry = locomotiveClass(g.model)!;
  const number =
    facing === -1
      ? (regionalNumber(entry.key, 1, 'service') ??
        cityNumber(entry.key, 1, 'service'))
      : undefined;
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
  const vehicles = [loco, ...wagonsFor(spec.key)];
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

function saxonFreight() {
  return Array.from({ length: 5 }, (_, i) =>
    wagonVehicle(
      wagonClasses.find((w) => w.key === 'sax15')!,
      {
        id: 'sax15-' + i,
        number: String(45001 + i),
        owner: 'K.Sächs.Sts.E.B.',
        administration: 'sachsen',
      },
    ),
  );
}

function wagonsFor(key: string) {
  if (key === 'sivt')
    return ['saxC95', 'saxC95'].map((key, i) =>
      wagonVehicle(
        wagonClasses.find((w) => w.key === key)!,
        {
          id: key + '-' + i,
          number: String(3121 + i),
          owner: 'K.Sächs.Sts.E.B.',
          administration: 'sachsen',
        },
      ),
    );
  if (key === 'svt') return saxonFreight().slice(0, 2);
  if (key === 'xiht') return saxonFreight();
  if (key === 't2') return [];
  if (key === 't1' || key === 't0') return [prPreview('prBCi86')];
  return coaches();
}
