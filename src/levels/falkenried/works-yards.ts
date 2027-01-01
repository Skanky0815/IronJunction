import { plantedEdges } from '../planted-edges';
import { countryLane } from '../country-lanes';
import { Layout } from '../scenery';
import type { Network } from '../../shared/types';

function dryingYard(plan: Layout) {
  plan.model('shelter', { x: 1556, y: 138 }, Math.PI, 'apron');
  for (const x of [1539, 1546, 1565, 1572]) {
    plan.model('boards', { x, y: 139.1 }, 0, 1.133);
    plan.model('boards', { x, y: 136.9 }, 0, 1.133);
  }
  for (const x of [1538, 1545, 1566, 1573]) {
    plan.model('boards', { x, y: 146 }, 0, 'apron');
    plan.model('boards', { x, y: 148.6 }, 0, 'apron');
  }
  plan.model('dray', { x: 1554, y: 147 }, 0.12, 'apron');
  plan.model('casks', { x: 1581, y: 151 }, 0, 'apron');
  plan.model('cargo', { x: 1583, y: 153 }, 0, 'apron');
  plan.model('wharfLamp', { x: 1531, y: 148 }, 0, 'apron');
  plan.model('wharfLamp', { x: 1580, y: 140 }, Math.PI, 'apron');
}

function millStores(plan: Layout) {
  plan.pave({ x: 1540, y: 207 }, 37, 18);
  plan.house('barn', { x: 1547, y: 220 }, Math.PI, 0.038, false);
  plan.house('shed', { x: 1556, y: 222 }, Math.PI, 0.038, false);
  for (const x of [1564, 1572]) {
    for (const y of [216, 219, 222]) plan.model('boards', { x, y }, 0, 0.038);
  }
  plan.model('dray', { x: 1551, y: 214 }, 0.06, 0.038);
  plan.model('casks', { x: 1558, y: 221 }, 0, 0.038);
  plan.house('pump', { x: 1538, y: 215 }, 0, 0.012, false);
  plan.house('bench', { x: 1535, y: 218 }, 0, 0.012, false);
  for (let x = 1541; x < 1577; x += 2)
    plan.house('fence', { x, y: 225 }, 0, 0.012, false);
  plan.lamps([
    { x: 1539, y: 208 },
    { x: 1578, y: 214 },
    { x: 1500, y: 220 },
  ]);
}

function quarryStores(plan: Layout) {
  plan.pave({ x: 1680, y: 485 }, 33, 22);
  plan.pave({ x: 1713, y: 493 }, 19, 14);
  plan.house('smithy', { x: 1688, y: 491 }, 0, 0.038, false);
  plan.model('parcelDock', { x: 1720, y: 497 }, Math.PI, 0.038);
  for (const x of [1712, 1715, 1723, 1727]) {
    plan.model('cargo', { x, y: 497 }, 0, 0.838);
  }
  plan.model('casks', { x: 1725, y: 495.4 }, 0, 0.838);
  plan.house('shed', { x: 1704, y: 488 }, 0, 0.038, false);
  plan.house('shed', { x: 1707, y: 488 }, 0, 0.038, false);
  plan.model('dray', { x: 1716, y: 504 }, 0.15, 0.038);
  plan.model('casks', { x: 1697, y: 489 }, 0, 0.038);
  plan.model('cargo', { x: 1701, y: 491 }, 0.1, 0.038);
  plan.model('cargo', { x: 1705, y: 492 }, Math.PI, 0.038);
  plan.model('boards', { x: 1685, y: 505 }, 0, 0.038);
  plan.model('boards', { x: 1685, y: 502 }, 0, 0.038);
  plan.house('pump', { x: 1678, y: 505 }, 0, 0.012, false);
  plan.house('bench', { x: 1674, y: 504 }, 0, 0.012, false);
  for (let x = 1681; x < 1713; x += 2)
    plan.house('fence', { x, y: 484 }, 0, 0.012, false);
  plan.lamps([
    { x: 1679, y: 494 },
    { x: 1711, y: 509 },
    { x: 1733, y: 501 },
  ]);
}

export function worksSites(network: Network) {
  const plan = new Layout(network);
  plan.pave({ x: 1518, y: 155.8 }, 77.5, 17.5, 0.017);
  plan.pave({ x: 1679.5, y: 521 }, 62, 15, 0.017);
  dryingYard(plan);
  millStores(plan);
  quarryStores(plan);
  return plan.items;
}

export const worksDrives = [
  ...countryLane(
    4.5,
    [1497, 218],
    [1515, 215],
    [1540, 211],
    [1575, 211],
    [1594, 207],
    [1610, 196],
    [1611, 188],
  ),
  ...countryLane(2, [1535, 212], [1536, 218]),
  ...countryLane(
    2.6,
    [1576, 211],
    [1593, 222],
    [1615, 225],
    [1634, 219],
    [1658, 196],
    [1682, 186],
    [1714, 185],
  ),
  ...countryLane(4.8, [1695, 521], [1695, 499], [1701, 496]),
  ...countryLane(
    3.2,
    [1682, 498],
    [1670, 500],
    [1668, 510],
    [1679, 517],
    [1695, 516],
    [1726, 516],
    [1739, 510],
    [1738, 500],
    [1730, 503],
  ),
  ...countryLane(2, [1670, 500], [1675, 506], [1679, 506]),
];

const copses = [
  [1492, 234, 7],
  [1517, 224, 5],
  [1530, 228, 6],
  [1564, 232, 6],
  [1586, 220, 4],
  [1610, 212, 5],
  [1634, 204, 9],
  [1652, 176, 6],
  [1630, 147, 7],
  [1617, 124, 5],
  [1647, 485, 9],
  [1654, 511, 6],
  [1670, 480, 8],
  [1701, 475, 7],
  [1723, 485, 4],
  [1754, 498, 8],
  [1756, 519, 6],
  [1791, 515, 5],
  [1645, 522, 5],
];
const borders = [
  [1515, 221, 1530, 219],
  [1540, 227, 1577, 227],
  [1584, 203, 1595, 201],
  [1677, 482, 1711, 482],
  [1717, 509, 1730, 509],
  [1663, 493, 1661, 511],
  [1736, 521, 1777, 525],
];
export const worksTrees = plantedEdges(copses, borders);
