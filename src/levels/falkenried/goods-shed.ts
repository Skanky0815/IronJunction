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

function goodsShedGeometry(tip: Point) {
  const { y, endX } = GOODS_SHED_TRACK,
    rise = { x: tip.x - HARP_DX, y: tip.y - HARP_DY },
    run = (tip.y - y - 2 * HARP_DY) / Math.tan(HARP_THETA),
    level = { x: rise.x - run - HARP_DX, y };
  return composite([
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
    line(level, { x: endX, y }),
  ]);
}

export function addGoodsShedTracks(n: Network) {
  const { entry, level } = harpEntry(HARP_INNER_X, HARP_INNER_Y, HARP_SPLIT),
    tip = { x: GOODS_SHED_TRACK.tipX, y: level.y },
    east = { x: MIRROR_X - level.x, y: level.y },
    speedLimit = 40 / 3.6;
  n.nodes.g4East = { id: 'g4East', point: tip };
  n.nodes.goodsShedEnd = {
    id: 'goodsShedEnd',
    point: { x: GOODS_SHED_TRACK.endX, y: GOODS_SHED_TRACK.y },
  };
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
  n.edges.goodsShed = {
    id: 'goodsShed',
    name: 'Ladegleis · Güterschuppen',
    from: 'g4East',
    to: 'goodsShedEnd',
    speedLimit: 25 / 3.6,
    geometry: goodsShedGeometry(tip),
  };
}
