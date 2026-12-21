import { applyCommand } from '../../simulation/engine';
import {
  falkenriedFleet,
  levelNetwork,
  levelState,
  parked,
  straight,
} from '../kit';
import type { TestLevel } from '../kit';

const LENGTH = 120;
const START = 50;
const TRAVEL = 30;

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
  const t3 = falkenriedFleet()['lok-01'];
  const s = levelState(
    track(),
    [t3],
    [parked('anfahrt', [t3.id], 'strecke', START, 'Bereit')],
  );
  applyCommand(s, {
    type: 'driveTo',
    consistId: 'anfahrt',
    edgeId: 'strecke',
    distance: START + TRAVEL,
  });
  s.paused = true;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-anfahrt',
  title: { name: 'Testebene', kind: 'T 3 fährt an und hält' },
  build,
};
