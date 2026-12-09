import { applyCommand } from '../../simulation/engine';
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
import type { EdgePlan, TestLevel } from '../kit';
import type { Point } from '../../shared/types';

const LENGTH = 560;
const SPACING = 6;
const START = 200;

function track() {
  const nodes: Record<string, Point> = {},
    edges: EdgePlan[] = [];
  for (let i = 0; i < 4; i++) {
    const start = { x: 0, y: i * SPACING },
      end = { x: LENGTH, y: i * SPACING };
    nodes[`start${i}`] = start;
    nodes[`end${i}`] = end;
    edges.push({
      id: `gleis${i}`,
      name: `Testgleis · Gerade ${i + 1}`,
      from: `start${i}`,
      to: `end${i}`,
      speed: 60,
      segments: straight(start, end),
    });
  }
  return levelNetwork(nodes, edges);
}

function build() {
  const fleet = falkenriedFleet();
  const locomotives = [
    fleet['lok-01'],
    serviceLocomotive(fleet, serviceLines.passenger),
    serviceLocomotive(fleet, serviceLines.freight),
    serviceLocomotive(fleet, serviceLines.express),
  ];
  const s = levelState(
    track(),
    locomotives,
    locomotives.map((l, i) =>
      parked(`fahrt${i}`, [l.id], `gleis${i}`, START + l.length, 'Bereit'),
    ),
  );
  locomotives.forEach((_, i) =>
    applyCommand(s, {
      type: 'driveTo',
      consistId: `fahrt${i}`,
      edgeId: `gleis${i}`,
      distance: LENGTH - 20,
    }),
  );
  return s;
}

export const level: TestLevel = {
  id: 'e2e-triebwerke',
  title: { name: 'Testebene', kind: 'Vier Lokomotiven in Fahrt' },
  build,
};
