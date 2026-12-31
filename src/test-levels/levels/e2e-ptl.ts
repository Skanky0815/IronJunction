import { pacificLevel } from './xviiih';
import { bay55Level, g34hLevel } from './g34h';
import { DII } from '../../shared/dii-geometry';
import { gt44DriveLevel, gt44Level } from './gt44';
import { itvLevels } from './itv';
import { localCars } from '../../shared/bay-local-spec';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { wagonClasses } from '../../simulation/wagon-classes';
import { curvedSiding, levelState, parked, type TestLevel } from '../kit';
import { locomotiveClass } from '../../simulation/locomotive-classes';
import { locomotiveVehicle } from '../../simulation/locomotive-vehicle';
import { applyCommand } from '../../simulation/engine';
import { SERVICE_DURATION } from '../../simulation/service';
import { atOutdoorStand } from './e2e-bw-wartung';

function glaskasten(id = 'ptl-4529') {
  const spec = locomotiveClass('Bayerische PtL 2/2')!;
  return locomotiveVehicle(spec, id, spec.number);
}
function build() {
  const loco = glaskasten();
  const spec = wagonClasses.find((c) => c.key === 'c3')!;
  const cars = [1, 2].map((n) =>
    wagonVehicle(spec, {
      id: 'c3-' + n,
      number: 'C3 ' + (10410 + n),
      owner: 'K.P.E.V.',
    }),
  );
  const vehicles = [loco, ...cars];
  const train = parked(
    'ptl',
    vehicles.map((v) => v.id),
    'bogen',
    78,
    'Lokalbahn · Glaskasten',
  );
  const state = levelState(curvedSiding(90, Math.PI / 4), vehicles, [train]);
  state.paused = true;
  return state;
}
export const level: TestLevel = {
  id: 'e2e-ptl',
  title: { name: 'Testebene', kind: 'PtL 2/2 · Lokalbahn mit zwei C3' },
  build,
};

function solo(end: 1 | -1) {
  const loco = glaskasten();
  const train = parked('ptl', [loco.id], 'bogen', 78, 'Rangierfahrt');
  train.shunterEnd = end;
  train.shunterSide = end;
  const state = levelState(curvedSiding(90, Math.PI / 4), [loco], [train]);
  state.paused = true;
  return state;
}
function cleaning() {
  const s = atOutdoorStand('workshop'),
    c = s.consists[0];
  const id = c.vehicleIds[0];
  s.vehicles[id] = { ...glaskasten(id), smokeboxKg: 2.5 };
  applyCommand(s, { type: 'service', kind: 'smokebox', consistId: c.id });
  if (c.service) c.service.remaining = SERVICE_DURATION.smokebox - 4.5;
  return s;
}
function localTrain(loco = glaskasten()) {
  const coaches = Object.entries(localCars).map(([id, c]) => ({
    ...wagonVehicle(
      wagonClasses.find((w) => w.key === id)!,
      {
        id,
        number: c.number,
        owner: 'K.Bay.Sts.B.',
        administration: 'bayern',
      },
    ),
    capacity: c.seats,
    load: Math.ceil(c.seats * 0.55),
    cargo: 'Reisende',
    facing: 1 as const,
  }));
  const vehicles = [loco, ...coaches];
  const train = parked(
    loco.id.split('-')[0],
    vehicles.map((v) => v.id),
    'bogen',
    78,
    'Lokalbahn · Bayern',
  );
  const state = levelState(curvedSiding(90, Math.PI / 4), vehicles, [train]);
  state.paused = true;
  return state;
}
export function parkedBavarian(model: string, id: string, reverse = false) {
  const spec = locomotiveClass(model)!;
  const loco = locomotiveVehicle(spec, id, spec.number);
  if (reverse) loco.facing = -1;
  return localTrain(loco);
}
function diiLevel(reverse: boolean): TestLevel {
  return {
    id: reverse ? 'bay-dii-rueckwaerts' : 'bay-dii',
    title: { name: 'Testebene', kind: 'D II · Rangierverband' },
    build: () => {
      const state = parkedBavarian(DII.model, DII.id, reverse);
      applyCommand(state, {
        type: 'driveTo',
        consistId: state.consists[0].id,
        edgeId: 'bogen',
        distance: 166,
      });
      return state;
    },
  };
}
const r33Level: TestLevel = {
  id: 'bay-r33',
  title: { name: 'Testebene', kind: 'R 3/3 · Rangierverband' },
  build: () => {
    const spec = locomotiveClass('Bayerische R 3/3')!;
    return localTrain(locomotiveVehicle(spec, 'r33-4701', spec.number));
  },
};
const dxiLevel: TestLevel = {
  id: 'bay-dxi',
  title: { name: 'Testebene', kind: 'D XI · Lokalbahnzug' },
  build: () => {
    const spec = locomotiveClass('Bayerische D XI')!;
    return localTrain(locomotiveVehicle(spec, 'dxi-2021', spec.number));
  },
};
const localLevel: TestLevel = {
  id: 'bay-lokal',
  title: {
    name: 'Testebene',
    kind: 'PtL 2/2 · BCL Bay 05, CL Bay 06a und CL Bay 06b',
  },
  build: () => localTrain(),
};
const p35nLevel: TestLevel = {
  id: 'bay-p35n',
  title: { name: 'Testebene', kind: 'P 3/5 N · Personenzug' },
  build: () => {
    const state = parkedBavarian('Bayerische P 3/5 N', 'p35n-3801');
    applyCommand(state, {
      type: 'driveTo',
      consistId: state.consists[0].id,
      edgeId: 'bogen',
      distance: 166,
    });
    return state;
  },
};
const tenderLevels = (f: 1 | -1) => [
  g34hLevel(f),
  bay55Level(f),
  pacificLevel(f),
];
export function levels(): TestLevel[] {
  return [
    {
      id: 'ptl-vorn',
      title: { name: 'Testebene', kind: 'PtL 2/2 · Rangierer vorn' },
      build: () => solo(1),
    },
    {
      id: 'ptl-hinten',
      title: { name: 'Testebene', kind: 'PtL 2/2 · Rangierer hinten' },
      build: () => solo(-1),
    },
    {
      id: 'e2e-ptl-rauchkammer',
      title: { name: 'Testebene', kind: 'PtL 2/2 · Rauchkammer reinigen' },
      build: cleaning,
    },
    ...([1, -1] as const).flatMap(tenderLevels),
    p35nLevel,
    localLevel,
    gt44Level,
    gt44DriveLevel(1),
    gt44DriveLevel(-1),
    ...itvLevels(),
    diiLevel(false),
    diiLevel(true),
    r33Level,
    dxiLevel,
  ];
}
