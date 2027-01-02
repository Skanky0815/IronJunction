import { elAb3, elAb3Keys } from '../../shared/coach-templates';
import { wagonClasses } from '../../simulation/wagon-classes';
import { wagonVehicle } from '../../simulation/wagon-vehicles';
import type { TestLevel } from '../kit';
import { scene } from './wue08';
export const level: TestLevel = {
  id: 'el-ab3',
  title: { name: 'E.L. · AB3', kind: '887 · 913' },
  build: () =>
    scene(
      elAb3Keys.map((key) =>
        wagonVehicle(
          wagonClasses.find((c) => c.key === key)!,
          {
            id: key,
            number: elAb3[key].number,
            owner: 'E.L.',
            administration: 'elsass',
          },
        ),
      ),
      'Gastell · 1898 und 1899',
      'elsass',
    ),
};
