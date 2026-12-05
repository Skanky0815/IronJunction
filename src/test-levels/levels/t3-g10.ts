import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from '../kit';
import type { TestLevel } from '../kit';

const LENGTH = 200;
const WAGONS = ['wagen-04', 'wagen-05', 'wagen-06'];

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

function train() {
  const fleet = falkenriedFleet();
  fleet['wagen-04'].facing = 1;
  fleet['wagen-05'].facing = 1;
  fleet['wagen-06'].facing = -1;
  return [fleet['lok-01'], ...WAGONS.map((id) => fleet[id])];
}

function build() {
  const vehicles = train();
  const length = vehicles.reduce((sum, v) => sum + v.length, 0);
  const ids = vehicles.map((v) => v.id);
  const s = levelState(track(), vehicles, [
    parked('t3', ids, 'strecke', (LENGTH + length) / 2, 'T 3 mit G10-Wagen'),
  ]);
  s.orders = s.orders.filter((o) => o.site in s.network.edges);
  return s;
}

export const level: TestLevel = {
  id: 't3-g10',
  title: { name: 'Testebene', kind: 'T 3 mit drei G10-Wagen' },
  build,
};
