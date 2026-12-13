import { g3Locomotive } from '../kit-g3';
import { s9Locomotive } from '../kit-s9';
import { t161Locomotive } from '../kit-t161';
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
import type { Point, Vehicle } from '../../shared/types';

const LENGTH = 560;
const SPACING = 6.6;
const SPEED_KMH = 6;
const START = 200;

function track(locomotives: Vehicle[]) {
  const nodes: Record<string, Point> = {},
    edges: EdgePlan[] = [];
  for (let i = 0; i < locomotives.length; i++) {
    const start = { x: 0, y: i * SPACING },
      end = { x: LENGTH, y: i * SPACING };
    nodes[`start${i}`] = start;
    nodes[`end${i}`] = end;
    edges.push({
      id: `gleis${i}`,
      name: `Testgleis · ${locomotives[i].model}`,
      from: `start${i}`,
      to: `end${i}`,
      speed: SPEED_KMH,
      segments: straight(start, end),
    });
  }
  return levelNetwork(nodes, edges);
}

function comparisonFleet() {
  const fleet = falkenriedFleet();
  return [
    fleet['lok-01'],
    serviceLocomotive(fleet, serviceLines.passenger),
    t161Locomotive(),
    g3Locomotive(),
    serviceLocomotive(fleet, serviceLines.freight),
    serviceLocomotive(fleet, serviceLines.express),
    s9Locomotive(),
  ];
}
function build() {
  const locomotives = comparisonFleet();
  const s = levelState(
    track(locomotives),
    locomotives,
    locomotives.map((l, i) =>
      parked(`fahrt${i}`, [l.id], `gleis${i}`, START, 'Bereit'),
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
  for (const consist of s.consists)
    if (consist.target) consist.speed = SPEED_KMH / 3.6;
  return s;
}

export const level: TestLevel = {
  id: 'e2e-triebwerke',
  title: { name: 'Testebene', kind: 'Sieben Lokomotiven in Fahrt' },
  build,
};
