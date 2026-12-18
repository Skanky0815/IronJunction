import { arcOffset, trace } from './westhafen-curves';
import type { EdgePlan } from '../simulation/level-kit';
import type { Pose, Step } from './westhafen-curves';
import type { Point } from '../shared/types';

export type LadderSpec = {
  prefix: string;
  name: string;
  speed: number;
  radius: number;
  startNode: string;
  start: Pose;
  lead: Step[];
  trackHeading: number;
  tracks: { y: number; node: string }[];
};

export type LadderSwitch = [node: string, stem: string, a: string, b: string];

export type Ladder = {
  nodes: Record<string, Point>;
  edges: EdgePlan[];
  switches: LadderSwitch[];
  firstEdge: string;
};

function angleBetween(to: number, from: number) {
  return Math.atan2(Math.sin(to - from), Math.cos(to - from));
}

function diagonalOf(spec: LadderSpec) {
  const diagonal = trace(spec.start, spec.lead).end;
  const turn = angleBetween(spec.trackHeading, diagonal.heading);
  const offset = arcOffset(turn, spec.radius, diagonal.heading);
  const along = (y: number) =>
    (y - offset.y - diagonal.point.y) / Math.sin(diagonal.heading);
  return { turn, along };
}

export function ladder(spec: LadderSpec): Ladder {
  const { turn, along } = diagonalOf(spec);
  const result: Ladder = {
    nodes: {},
    edges: [],
    switches: [],
    firstEdge: `${spec.prefix}d1`,
  };
  let pose = spec.start,
    from = spec.startNode,
    done = 0;
  spec.tracks.forEach((track, i) => {
    const last = i === spec.tracks.length - 1;
    const id = `${spec.prefix}d${i + 1}`;
    const piece = trace(pose, [
      ...(i ? [] : spec.lead),
      ['line', along(track.y) - done],
      ...(last ? [['arc', turn, spec.radius] as Step] : []),
    ]);
    const node = last ? track.node : `${spec.prefix}n${i + 1}`;
    result.nodes[node] = piece.end.point;
    result.edges.push(ladderEdge(spec, id, from, node, piece.segments));
    if (!last) addBranch(spec, result, piece.end, node, track, turn, i);
    if (!last) result.switches.push(switchAt(spec, node, id, i));
    [pose, from, done] = [piece.end, node, along(track.y)];
  });
  return result;
}

function ladderEdge(
  spec: LadderSpec,
  id: string,
  from: string,
  to: string,
  segments: EdgePlan['segments'],
): EdgePlan {
  return { id, name: spec.name, from, to, speed: spec.speed, segments };
}

function addBranch(
  spec: LadderSpec,
  result: Ladder,
  pose: Pose,
  node: string,
  track: { node: string },
  turn: number,
  i: number,
) {
  const branch = trace(pose, [['arc', turn, spec.radius]]);
  result.nodes[track.node] = branch.end.point;
  result.edges.push(
    ladderEdge(
      spec,
      `${spec.prefix}b${i + 1}`,
      node,
      track.node,
      branch.segments,
    ),
  );
}

function switchAt(
  spec: LadderSpec,
  node: string,
  incoming: string,
  i: number,
): LadderSwitch {
  return [node, incoming, `${spec.prefix}d${i + 2}`, `${spec.prefix}b${i + 1}`];
}
