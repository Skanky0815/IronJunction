import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { falkenriedFleet, parked } from '../kit';
import { testgleisState } from './e2e-testgleis';
import type { TestLevel } from '../kit';

function build() {
  const s = testgleisState();
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.freight);
  s.vehicles[locomotive.id] = locomotive;
  s.consists.push({
    ...parked('g81', [locomotive.id], 'gleis3', 120, 'Übergabe wartet'),
    movementMode: 'train',
    train: { category: 'Üb', number: 44002 },
  });
  return s;
}

export const level: TestLevel = {
  id: 'e2e-testgleis-zug',
  title: { name: 'Testgleis', kind: 'G 8.1 als Übergabe auf Gleis 3' },
  build,
};
