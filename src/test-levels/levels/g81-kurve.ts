import { circularArc, line } from '../../simulation/geometry';
import {
  serviceLines,
  serviceLocomotive,
} from '../../simulation/train-services';
import { falkenriedFleet, levelNetwork, levelState, parked } from '../kit';
import type { TestLevel } from '../kit';
import type { Point } from '../../shared/types';

const RADIUS = 127;
const SWEEP = Math.PI / 3;
const RUN = 80;

function curveTrack() {
  const start: Point = { x: 0, y: 0 },
    bend: Point = { x: RUN, y: 0 };
  const arc = circularArc({ x: RUN, y: -RADIUS }, RADIUS, Math.PI / 2, -SWEEP);
  const exit = arc[arc.length - 1][3];
  const end: Point = {
    x: exit.x + RUN * Math.cos(-SWEEP),
    y: exit.y + RUN * Math.sin(-SWEEP),
  };
  return levelNetwork({ start, end }, [
    {
      id: 'bogen',
      name: 'Testgleis · Bogen',
      from: 'start',
      to: 'end',
      speed: 25,
      shuntOnly: true,
      segments: [line(start, bend), ...arc, line(exit, end)],
    },
  ]);
}

function build() {
  const locomotive = serviceLocomotive(falkenriedFleet(), serviceLines.freight);
  const head = RUN + (RADIUS * SWEEP) / 2 + locomotive.length / 2;
  return levelState(
    curveTrack(),
    [locomotive],
    [parked('g81', [locomotive.id], 'bogen', head, 'G8.1 im Gleisbogen')],
  );
}

export const level: TestLevel = {
  id: 'g81-kurve',
  title: { name: 'Testebene', kind: 'G 8.1 im Gleisbogen' },
  build,
};
