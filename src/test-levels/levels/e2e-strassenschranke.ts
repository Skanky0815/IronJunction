import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from '../kit';
import type { TestLevel } from '../kit';

function build() {
  const a = { x: 1100, y: 350 },
    b = { x: 1220, y: 350 };
  const network = levelNetwork({ a, b }, [
    {
      id: 'querung',
      name: 'Straßenübergang',
      from: 'a',
      to: 'b',
      segments: straight(a, b),
    },
  ]);
  return levelState(
    network,
    [falkenriedFleet()['lok-01']],
    [parked('c1', ['lok-01'], 'querung', 65, 'Straßenübergang belegt')],
  );
}

export const level: TestLevel = {
  id: 'e2e-strassenschranke',
  title: { name: 'Testebene', kind: 'T 3 im Block des Straßenübergangs' },
  build,
};
