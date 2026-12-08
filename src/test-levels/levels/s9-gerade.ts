import { levelNetwork, levelState, parked, straight } from '../kit';
import type { TestLevel } from '../kit';
import { s9Locomotive } from '../kit-s9';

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
  const locomotive = s9Locomotive();
  const head = (LENGTH + locomotive.length) / 2;
  return levelState(
    track(),
    [locomotive],
    [parked('s9', [locomotive.id], 'strecke', head, 'S 9 auf gerader Strecke')],
  );
}

export const level: TestLevel = {
  id: 's9-gerade',
  title: { name: 'Testebene', kind: 'S 9 auf gerader Strecke' },
  build,
};
