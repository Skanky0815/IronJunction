import type { StreetPlan, AccessPlan } from '../road-structures';
import {
  circularArc,
  composite,
  line,
  sample,
} from '../../simulation/geometry';

import { pavedLane, type Road, type Roads } from '../roads';
import { WESTHAFEN_ACCESS, streetLevel } from './landmarks';
import { streetStrips } from './port-road';
import { fieldPaths } from './fields';
const turn = Math.PI / 2;
const point = (x: number, y: number) => ({ x, y });
const { x, y, width, spacing } = WESTHAFEN_ACCESS;
export const paving = { before: 8, after: 11 };
export const approach = composite([
  ...circularArc(point(-46, -33.5), 14, Math.PI, -turn),
  line(point(-46, -19.5), point(-7, -19.5)),
  ...circularArc(point(-7, -spacing - paving.before), 7, -turn, turn),
]);
const lane = { x: -507, y: 32, length: 334, width, top: 0.055 };
export const exit = composite([
  ...circularArc(point(-21, paving.after), 21, 0, turn),
  line(point(-21, 32), point(lane.x + lane.length, lane.y)),
]);

const streetAxis = composite([
  line(point(-87, -52), point(-22, -52)),
  ...circularArc(point(-22, -30), 22, -turn, turn),
  line(point(0, -30), point(0, 17.5)),
  ...circularArc(point(-17, 17.5), 17, 0, turn),
  line(point(-17, 34.5), point(-87, 34.5)),
]);
const fork = streetAxis.length - 70 - 17 * turn;

export const street: StreetPlan = {
  axis: streetAxis,
  width,
  height: 0.041,
  sidewalkHeight: 0.075,
  grade: streetLevel,
  sidewalks: [
    { side: -1, width: 0.75, end: fork },
    { side: -1, width: 0.75, start: fork + 12 },
    { side: 1, width: 0.75 },
  ],
  lamps: [
    point(3.12, -13),
    point(-44, -55.03),
    point(3.12, 13),
    point(-44, 37.53),
  ],
};

export const access: AccessPlan = {
  streets: [
    {
      axis: approach,
      width,
      height: 0.055,
      sidewalks: [
        { side: -1, width: 0.75 },
        { side: 1, width: 0.75, start: 11 },
      ],
    },
    {
      axis: exit,
      width,
      height: 0.055,
      sidewalks: [
        { side: -1, width: 0.75 },
        { side: 1, width: 0.75 },
      ],
    },
  ],
  lanes: [lane],
  crossing: { width, spacing, paving },
};
function axis({ axis: g, width }: StreetPlan): Road {
  const count = Math.ceil(g.length / 1.5);
  const points = Array.from({ length: count + 1 }, (_, i) => {
    const p = sample(g, (g.length * i) / count);
    return { x: x + p.x, y: y + p.y };
  });
  return { points, width, modelled: true };
}
function accessRoutes(): Road[] {
  return [
    axis(access.streets[0]),
    {
      points: [
        { x, y: y - spacing - paving.before },
        { x, y: y + paving.after },
      ],
      width,
      modelled: true,
      crossings: [{ segment: 0, tracks: ['g1o', 'gnel'], paving }],
    },
    axis(access.streets[1]),
    {
      points: [
        { x: x + lane.x, y: y + lane.y },
        { x: x + lane.x + lane.length, y: y + lane.y },
      ],
      width,
      modelled: true,
    },
  ];
}
export const roads: Roads = (n) => {
  const routes = accessRoutes();
  if (n.quay) {
    const start = n.quay.start;
    for (const [a, b, w, h] of streetStrips(start.x + 102, start.y - 177))
      routes.push(pavedLane([a, b, a + w, b, a + w, b + h, a, b + h]));
    for (const path of fieldPaths(start))
      routes.push({ ...path, modelled: true });
  }
  return { routes };
};
