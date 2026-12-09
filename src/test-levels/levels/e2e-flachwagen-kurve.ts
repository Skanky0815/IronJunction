import { applyCommand } from '../../simulation/engine';
import {
  FLAT_WAGON_VARIANTS,
  type FlatWagonVariant,
} from '../../shared/flat-wagon-variants';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import {
  curvedSiding,
  falkenriedFleet,
  levelState,
  parked,
  type TestLevel,
} from '../kit';
const TYPES: FlatWagonVariant[] = ['iid5', 'iid5-cab', 'a11'];
function wagon(i: number) {
  const variant = TYPES[i % 3],
    cab = variant === 'iid5-cab';
  const v = wagonVehicle(
    wagonClasses.find(
      (c) => c.key === (variant === 'a11' ? 'sml' : cab ? 'smlprcab' : 'smlpr'),
    )!,
    {
      id: 'flachwagen-' + i,
      number: 'Coeln ' + (34711 + i),
      owner: 'Testebene',
    },
    { brakeCab: cab, livery: 'standard', weathering: 0 },
  );
  v.model = FLAT_WAGON_VARIANTS[variant].model;
  v.length = FLAT_WAGON_VARIANTS[variant].length;
  v.facing = i % 2 ? -1 : 1;
  v.load = i % 4 === 0 ? 0 : v.capacity;
  v.cargo = variant !== 'a11' && i % 2 ? 'Rundholz' : 'Schnittholz';
  return v;
}
function build() {
  const vehicles = [
    falkenriedFleet()['lok-01'],
    ...Array.from({ length: 12 }, (_, i) => wagon(i)),
  ];
  const s = levelState(curvedSiding(130, Math.PI / 3), vehicles, [
    parked(
      'flachwagen-zug',
      vehicles.map((v) => v.id),
      'bogen',
      210,
      'II d 5 und A11 · Gerade in den Bogen',
    ),
  ]);
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'flachwagen-zug',
    edgeId: 'bogen',
    distance: 255,
  });
  return s;
}
export const level: TestLevel = {
  id: 'e2e-flachwagen-kurve',
  title: {
    name: 'Testebene',
    kind: 'II d 5 und A11 · zwölf Wagen mit und ohne Ladung',
  },
  build,
};
