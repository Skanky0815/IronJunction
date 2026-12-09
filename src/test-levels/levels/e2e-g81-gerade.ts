import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from '../kit';
import type { TestLevel } from '../kit';

const LENGTH = 200;

function track() {
  const start = { x: 0, y: 0 },
    end = { x: LENGTH, y: 0 };
  return levelNetwork({ start, end }, [
    {
      id: 'strecke',
      name: 'Testgleis · Gerade',
      from: 'start',
      to: 'end',
      segments: straight(start, end),
    },
  ]);
}

function build() {
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.freight);
  const head = (LENGTH + locomotive.length) / 2;
  return levelState(
    track(),
    [locomotive],
    [
      parked(
        'g81',
        [locomotive.id],
        'strecke',
        head,
        'G8.1 auf gerader Strecke',
      ),
    ],
  );
}

export const level: TestLevel = {
  id: 'e2e-g81-gerade',
  title: { name: 'Testebene', kind: 'G 8.1 auf gerader Strecke' },
  build,
};
