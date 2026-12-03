import type { Graphics } from 'pixi.js';
import type { GameState, Point } from '../shared/types';
import type { RouteOption } from '../simulation/detected-routes';
import { sample } from '../simulation/geometry';
import { trackBlocks } from '../simulation/blocks';
import { crossingLockReason, switchLockReason } from '../simulation/signalling';
import { occupancy } from '../simulation/track';
import { drawBlocks } from './blocks';
import { signalPoint, signalHeadPoint } from './signals';
import { curve, drawTongues } from './tracks/trackwork';
import { drawWireRuns } from './wires';
import type { wireRuns } from './wires';
import type { WorldViewProps } from './world-view-types';

export type FrameDraw = {
  g: Graphics;
  s: GameState;
  props: WorldViewProps;
  scale: number;
  element: HTMLDivElement;
  wireHighlights: Graphics;
  runs: ReturnType<typeof wireRuns>;
};

export function drawTrackOverlays(frame: FrameDraw) {
  const { g, s, props, element } = frame;
  const { selection, hoveredLever, showSignals } = props;
  const interlockingSelected = selection?.kind === 'interlocking';
  drawTongues(
    s,
    g,
    showSignals && interlockingSelected && hoveredLever?.kind === 'switch'
      ? hoveredLever.id
      : null,
  );
  drawBlockOverlays(frame, interlockingSelected);
  element.dataset.hoveredLever = hoveredLever
    ? `${hoveredLever.kind}:${hoveredLever.id}`
    : '';
  if (hoveredLever && showSignals && interlockingSelected)
    drawLeverHighlight(frame, hoveredLever);
  drawCrossingIndicators(frame);
  if (selection?.kind === 'track')
    curve(g, s.network.edges[selection.id].geometry, 15, 0xe6bc62, 0.45);
  element.dataset.hoveredRoute = props.hoveredRoute?.id ?? '';
  if (props.showRoutes && props.hoveredRoute && interlockingSelected)
    drawRoutePath(frame, props.hoveredRoute);
}

function drawBlockOverlays(
  { g, s, props, scale, element }: FrameDraw,
  interlockingSelected: boolean,
) {
  const { hoveredBlock } = props;
  if (props.showBlocks) drawBlocks(g, s, trackBlocks(s.network), scale);
  element.dataset.hoveredBlock = hoveredBlock ?? '';
  if (hoveredBlock && interlockingSelected) {
    const block = trackBlocks(s.network).find((b) => b.id === hoveredBlock);
    if (block) drawBlocks(g, s, [block], scale, true);
  }
}

function leverTargetPoint(
  s: GameState,
  lever: NonNullable<WorldViewProps['hoveredLever']>,
): Point | null {
  const target =
    lever.kind === 'signal'
      ? s.network.signals.find((sig) => sig.id === lever.id)
      : null;
  const turnout =
    lever.kind === 'switch'
      ? s.network.switches.find((sw) => sw.id === lever.id)
      : null;
  if (target) {
    if (target.kind === 'ground') return signalHeadPoint(s.network, target);
    const p = signalPoint(s.network, target);
    return { x: p.x, y: p.y - (target.kind === 'semaphore' ? 4 : 3) };
  }
  if (!turnout) return null;
  const point = s.network.nodes[turnout.nodeId].point;
  return { x: point.x, y: point.y - 5 };
}

function drawLeverHighlight(
  { g, s, scale, wireHighlights, runs }: FrameDraw,
  lever: NonNullable<WorldViewProps['hoveredLever']>,
) {
  drawWireRuns(
    wireHighlights,
    runs.filter((r) => r.kind === lever.kind && r.id === lever.id),
    true,
    scale,
  );
  const point = leverTargetPoint(s, lever);
  if (!point) return;
  const radius = Math.max(6, 13 / scale);
  g.circle(point.x, point.y, radius)
    .fill({ color: 0xffe6a0, alpha: 0.23 })
    .stroke({ color: 0xffec9e, width: 2 / scale });
  g.circle(point.x, point.y, radius + 3 / scale).stroke({
    color: 0x5c482a,
    width: 1 / scale,
    alpha: 0.7,
  });
}

function drawCrossingIndicators({ g, s, props }: FrameDraw) {
  for (const c of s.network.crossings) {
    const locked = !!crossingLockReason(s, c.id),
      selected =
        props.selection?.kind === 'crossing' && props.selection.id === c.id;
    g.circle(c.point.x, c.point.y - 12, 3.8)
      .fill(0xf4f0dc)
      .stroke({
        color: selected ? 0xd2a443 : locked ? 0xb78a45 : 0x546d58,
        width: 0.7,
      });
    g.moveTo(c.point.x - 1.6, c.point.y - 13.6)
      .lineTo(c.point.x + 1.6, c.point.y - 10.4)
      .moveTo(c.point.x - 1.6, c.point.y - 10.4)
      .lineTo(c.point.x + 1.6, c.point.y - 13.6)
      .stroke({ color: 0x67785d, width: 0.5 });
    if (locked || selected)
      g.circle(c.point.x, c.point.y, 6).stroke({ color: 0xe9c575, width: 0.6 });
  }
}

function legRange(
  route: RouteOption,
  i: number,
  startDistance: number,
  length: number,
) {
  const leg = route.path[i];
  const start = i === 0 ? startDistance : leg.direction === 1 ? 0 : length;
  const end =
    i === route.path.length - 1
      ? route.distance
      : leg.direction === 1
        ? length
        : 0;
  return { low: Math.min(start, end), high: Math.max(start, end) };
}

function drawRoutePath({ g, s, scale }: FrameDraw, route: RouteOption) {
  const signal = s.network.signals.find((sig) => sig.id === route.signalId)!;
  for (let i = 0; i < route.path.length; i++) {
    const geometry = s.network.edges[route.path[i].edgeId].geometry;
    const { low, high } = legRange(
      route,
      i,
      signal.position.distance,
      geometry.length,
    );
    const first = sample(geometry, low);
    g.moveTo(first.x, first.y);
    for (let d = low + 2; d < high; d += 2) {
      const p = sample(geometry, d);
      g.lineTo(p.x, p.y);
    }
    const last = sample(geometry, high);
    g.lineTo(last.x, last.y).stroke({
      color: 0xe9c575,
      width: 3 / scale,
      alpha: 0.9,
    });
  }
}

export function drawInterlockingFrame({ g, s, props }: FrameDraw) {
  const { selection } = props;
  if (!props.showSelectionFrames || selection?.kind !== 'interlocking')
    return 0;
  const box = s.network.interlockings.find((b) => b.id === selection.id);
  if (!box) return 0;
  g.roundRect(box.point.x - 23, box.point.y - 25, 46, 42, 4).stroke({
    color: 0xffdb7d,
    width: 2,
  });
  return 1;
}

export function drawOccupancyDebug({ g, s }: FrameDraw) {
  for (const o of occupancy(s)) {
    const edge = s.network.edges[o.edgeId];
    for (let d = o.low; d < o.high; d += 2) {
      const p = sample(edge.geometry, d);
      g.circle(p.x, p.y, 5).fill({ color: 0x52d5bf, alpha: 0.4 });
    }
  }
}

export function drawSwitchIndicators({ g, s }: Pick<FrameDraw, 'g' | 's'>) {
  for (const sw of s.network.switches) {
    const node = s.network.nodes[sw.nodeId].point,
      p = { x: node.x, y: node.y - 5 };
    const reversed = sw.active === sw.branches[1],
      dir = s.network.turnouts.find((t) => t.switchId === sw.id)!.side;
    g.moveTo(p.x, p.y + 1.5)
      .lineTo(p.x, p.y + 3)
      .stroke({ color: 0x5c6e55, width: 0.3 });
    g.roundRect(p.x - 1.6, p.y - 1.6, 3.2, 3.2, 0.2)
      .fill(0x2d4233)
      .stroke({ color: 0x899277, width: 0.15 });
    if (reversed)
      g.moveTo(p.x - 1, p.y - dir * 0.7)
        .lineTo(p.x + 1, p.y + dir * 0.7)
        .moveTo(p.x - 0.15, p.y + dir * 0.7)
        .lineTo(p.x + 1, p.y + dir * 0.7)
        .lineTo(p.x + 1, p.y - dir * 0.3)
        .stroke({ color: 0xf7f0d7, width: 0.35 });
    else g.rect(p.x - 0.35, p.y - 1, 0.7, 2).fill(0xf7f0d7);
    g.circle(p.x + 1.9, p.y, 0.3).fill(0xf7f0d7);
    if (sw.hand) drawHandLever(g, p, reversed);
    if (switchLockReason(s, sw.id))
      g.circle(p.x + 2, p.y + 2, 0.5).fill(0xc29d52);
  }
}

function drawHandLever(
  g: Graphics,
  p: { x: number; y: number },
  reversed: boolean,
) {
  const end = p.x + (reversed ? 4.1 : 2.8);
  g.moveTo(p.x + 3.4, p.y + 1.8)
    .lineTo(end, p.y + 0.1)
    .stroke({ color: 0x333b32, width: 0.12 });
  g.circle(end, p.y + 0.1, 0.28).fill(0xc9c5b3);
  g.moveTo(p.x + 2.8, p.y + 1.8)
    .lineTo(p.x + 4.1, p.y + 1.8)
    .stroke({ color: 0x696b5d, width: 0.18 });
}
