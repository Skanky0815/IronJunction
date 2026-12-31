import type { VehicleSpec } from '../stock';

const forestCoaches = [
  ['prBCi91', 'BCi 51011'],
  ['prCi91', 'Ci 51012'],
  ['prDi91', 'Di 51013'],
] as const;

export function forestUnits(id: string): VehicleSpec[] {
  return [
    { id: id + '-lok', engine: 'Preußische T 9.3', number: 'T 9.3 · 7081' },
    {
      id: id + '-pw',
      wagon: 'prPwi99',
      number: 'Pwi 51010',
      cargo: 'Gepäck',
      load: 2,
    },
    ...forestCoaches.map(([wagon, number], i) => ({
      id: id + i,
      wagon,
      number,
      cargo: 'Reisende',
      capacity: 4,
      load: 2,
    })),
  ];
}
