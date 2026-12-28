import { circularArc, line } from '../simulation/geometry';
import { CURVE_RADIUS, levelNetwork, straight, type EdgePlan } from './kit';
import type { Point } from '../shared/types';

export const VARIANT_TRACK = 'varianten';
export const TRAIN_TRACK = 'zugverband';
export const TURNED_TRACK = 'gegenrichtung';
export const CURVE_TRACK = 'bogen';
export const CURVE_RUN = 30;
const SWEEP = Math.PI / 3;
export const CURVE_ARC = CURVE_RADIUS * SWEEP;
const TRACK_SPACING = 6;

const STRAIGHTS: [string, string][] = [
  [VARIANT_TRACK, 'Gleis 1 · Variantenvergleich'],
  [TRAIN_TRACK, 'Gleis 2 · Zugverband'],
  [TURNED_TRACK, 'Gleis 3 · Gegenrichtung und Ladung'],
];

function straightPlans(length: number, nodes: Record<string, Point>) {
  return STRAIGHTS.map(([id, name], i): EdgePlan => {
    const y = i * TRACK_SPACING;
    nodes[`${id}-w`] = { x: 0, y };
    nodes[`${id}-o`] = { x: length, y };
    const segments = straight(nodes[`${id}-w`], nodes[`${id}-o`]);
    return { id, name, from: `${id}-w`, to: `${id}-o`, segments };
  });
}

function curvePlan(nodes: Record<string, Point>, arcLength: number): EdgePlan {
  const radius = arcLength / SWEEP;
  const y = -TRACK_SPACING;
  const start = { x: 0, y },
    bend = { x: CURVE_RUN, y };
  const centre = { x: CURVE_RUN, y: y - radius };
  const arc = circularArc(centre, radius, Math.PI / 2, -SWEEP);
  nodes[`${CURVE_TRACK}-w`] = start;
  nodes[`${CURVE_TRACK}-o`] = arc[arc.length - 1][3];
  return {
    id: CURVE_TRACK,
    name: 'Gleis 4 · Bogen',
    from: `${CURVE_TRACK}-w`,
    to: `${CURVE_TRACK}-o`,
    speed: 25,
    shuntOnly: true,
    segments: [line(start, bend), ...arc],
  };
}

export function wagonTracks(length: number, arcLength = CURVE_ARC) {
  const nodes: Record<string, Point> = {};
  const edges = [...straightPlans(length, nodes), curvePlan(nodes, arcLength)];
  return levelNetwork(nodes, edges);
}
