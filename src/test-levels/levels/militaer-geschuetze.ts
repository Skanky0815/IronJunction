import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { curvedSiding, falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';

const COVERED = [2, 4];

function gunWagon(index: number) {
  const c = wagonClasses.find((c) => c.key === 'smlru')!;
  const v = wagonVehicle(
    c,
    {
      id: `geschuetz-${index}`,
      number: `Sml ${41200 + index}`,
      owner: 'Testebene',
    },
    { brakeCab: index === 1, livery: 'standard', weathering: 0 },
  );
  v.facing = index % 2 ? 1 : -1;
  v.cargo = COVERED.includes(index) ? 'Geschütz verdeckt' : 'Geschütz';
  return v;
}

function horseWagon(index: number) {
  const c = wagonClasses.find((c) => c.key === 'pfw')!;
  const v = wagonVehicle(c, {
    id: `pferdewagen-${index}`,
    number: `Gnfwl ${30870 + index}`,
    owner: 'Testebene',
  });
  v.facing = index % 2 ? 1 : -1;
  v.cargo = 'Pferde';
  v.load = 5;
  return v;
}

function build() {
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.freight);
  const vehicles = [
    locomotive,
    ...[1, 2].map(horseWagon),
    ...[1, 2, 3, 4, 5].map(gunWagon),
  ];
  return levelState(curvedSiding(160, Math.PI / 3), vehicles, [
    parked(
      'geschuetzzug',
      vehicles.map((v) => v.id),
      'bogen',
      224,
      'Pferdewagen und Feldgeschütze auf Rungenwagen',
    ),
  ]);
}

export const level: TestLevel = {
  id: 'militaer-geschuetze',
  title: { name: 'Testebene', kind: 'Pferdewagen und Feldgeschütze' },
  build,
};
