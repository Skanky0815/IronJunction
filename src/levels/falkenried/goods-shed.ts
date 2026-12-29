import { shedZone } from './loading';
import type { Network, Point } from '../../shared/types';
import { circularArc, composite, line } from '../../simulation/geometry';
import {
  HARP_DX,
  HARP_DY,
  HARP_INNER_X,
  HARP_INNER_Y,
  HARP_RADIUS,
  HARP_SPLIT,
  HARP_THETA,
  MIRROR_X,
  harpEntry,
  mirrorEast,
} from './harp';

export const GOODS_SHED_TRACK = {
  tipX: 845,
  y: 327,
  endX: 590,
  zone: shedZone,
};
export const FREE_RAMP_TRACK = { splitX: 854, endX: 913 };
const SIDING_SPEED = 25 / 3.6;

function goodsLead(tip: Point) {
  const { y } = GOODS_SHED_TRACK,
    rise = { x: tip.x - HARP_DX, y: tip.y - HARP_DY },
    run = (tip.y - y - 2 * HARP_DY) / Math.tan(HARP_THETA),
    level = { x: rise.x - run - HARP_DX, y };
  const geometry = composite([
    ...circularArc(
      { x: tip.x, y: tip.y - HARP_RADIUS },
      HARP_RADIUS,
      Math.PI / 2,
      HARP_THETA,
    ),
    line(rise, { x: level.x + HARP_DX, y: y + HARP_DY }),
    ...circularArc(
      { x: level.x, y: y + HARP_RADIUS },
      HARP_RADIUS,
      -Math.PI / 2 + HARP_THETA,
      -HARP_THETA,
    ),
  ]);
  return { junction: level, geometry };
}

function addSiding(
  n: Network,
  id: string,
  name: string,
  from: string,
  endX: number,
) {
  const start = n.nodes[from].point,
    end = { x: endX, y: start.y },
    node = `${id}End`;
  n.nodes[node] = { id: node, point: end };
  n.edges[id] = {
    id,
    name,
    from,
    to: node,
    speedLimit: SIDING_SPEED,
    geometry: composite([line(start, end)]),
  };
}

function addGoodsSidings(n: Network, tip: Point) {
  const { junction, geometry } = goodsLead(tip);
  n.nodes.goodsJunction = { id: 'goodsJunction', point: junction };
  n.edges.goodsLead = {
    id: 'goodsLead',
    name: 'Zufahrt · Güterschuppen',
    from: 'g4East',
    to: 'goodsJunction',
    speedLimit: SIDING_SPEED,
    geometry,
  };
  const { splitX, endX } = FREE_RAMP_TRACK;
  addSiding(
    n,
    'goodsShed',
    'Ladegleis · Güterschuppen',
    'goodsJunction',
    GOODS_SHED_TRACK.endX,
  );
  addSiding(n, 'townCoal', 'Ladegleis · Ladestraße', 'goodsJunction', splitX);
  addSiding(n, 'freeRamp', 'Ladegleis · Freiladerampe', 'townCoalEnd', endX);
}

export function addGoodsShedTracks(n: Network) {
  const { entry, level } = harpEntry(HARP_INNER_X, HARP_INNER_Y, HARP_SPLIT),
    tip = { x: GOODS_SHED_TRACK.tipX, y: level.y },
    east = { x: MIRROR_X - level.x, y: level.y },
    speedLimit = 40 / 3.6;
  n.nodes.g4East = { id: 'g4East', point: tip };
  n.edges.g4.to = 'g4East';
  n.edges.g4.geometry = composite([...entry, line(level, tip)]);
  n.edges.g4o = {
    id: 'g4o',
    name: 'Gleis 5 · Ostkopf',
    from: 'g4East',
    to: 'c',
    speedLimit,
    geometry: composite([line(tip, east), ...mirrorEast(entry)]),
  };
  addGoodsSidings(n, tip);
}
