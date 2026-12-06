import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import { curvedSiding, falkenriedFleet, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';
const OTMMK_MODEL = 'Otmmk · Hochbordwagen mit Seitenklappen';
function wagon(i: number) {
  const high = i % 4 === 3,
    cab = high || i % 4 === 0;
  const c = wagonClasses.find((c) => c.key === (high ? 'otmmk' : 'ommk'))!;
  const v = wagonVehicle(
    c,
    {
      id: `ommk-${i + 1}`,
      number: high ? `Kattowitz ${33231 + i}` : `Essen ${349782 + i}`,
      owner: 'Testebene',
    },
    { brakeCab: cab, livery: 'standard', weathering: 0 },
  );
  if (high) {
    v.model = OTMMK_MODEL;
    v.length = 9.1;
  }
  v.facing = i % 2 ? -1 : 1;
  if (i % 3 === 1) {
    v.load = v.capacity;
    v.cargo = 'Kohle';
  }
  return v;
}
function build() {
  const locomotive = falkenriedFleet()['lok-01'];
  const vehicles = [
    locomotive,
    ...Array.from({ length: 20 }, (_, i) => wagon(i)),
  ];
  return levelState(curvedSiding(160, Math.PI / 3), vehicles, [
    parked(
      'ommk-zug',
      vehicles.map((v) => v.id),
      'bogen',
      260,
      'Ommk und Otmmk · Gerade in den Bogen',
    ),
  ]);
}
export const level: TestLevel = {
  id: 'ommk-kurve',
  title: { name: 'Testebene', kind: 'Ommk / Otmmk · 20 Wagen im Bogen' },
  build,
};
