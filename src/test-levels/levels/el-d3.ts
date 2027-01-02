import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'el-d3',
  title: { name: 'D3 · IV. Klasse', kind: 'E.L. 1204 · Preußen 2525' },
  build: () =>
    scene(
      ['el073', 'd3'].map((key) => {
        const el = key === 'el073';
        return wagonVehicle(
          wagonClasses.find((c) => c.key === key)!,
          {
            id: key,
            number: el ? '1204' : '2525',
            owner: el ? 'E.L.' : 'K.P.E.V.',
            administration: el ? 'elsass' : 'preussen',
          },
        );
      }),
      'D3 · Ib 11',
      'elsass',
    ),
};
