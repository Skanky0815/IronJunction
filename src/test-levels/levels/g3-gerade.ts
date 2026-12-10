import { levelNetwork, levelState, parked, straight } from '../kit';
import type { TestLevel } from '../kit';
import { g3Locomotive } from '../kit-g3';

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
  const locomotive = g3Locomotive();
  const head = (LENGTH + locomotive.length) / 2;
  return levelState(
    track(),
    [locomotive],
    [parked('g3', [locomotive.id], 'strecke', head, 'G 3 auf gerader Strecke')],
  );
}

export const level: TestLevel = {
  id: 'g3-gerade',
  title: { name: 'Testebene', kind: 'G 3 auf gerader Strecke' },
  build,
};
