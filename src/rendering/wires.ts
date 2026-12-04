import { switchLanternPlacement } from './switch-lantern-placement';
import { Graphics } from 'pixi.js';
import { interlockingWirePoint } from './interlocking-building-placement';
import type { Network, Point } from '../shared/types';
import { signalPoint } from './signals';

type WireRun = { kind: 'switch' | 'signal'; id: string; points: Point[] };
type WireTarget = { kind: WireRun['kind']; id: string; point: Point };
type Interlocking = Network['interlockings'][number];

export function wireRuns(network: Network): WireRun[] {
  return network.interlockings.flatMap((box) => {
    const outlet = interlockingWirePoint(box);
    const source = outlet ?? box.point;
    const targets = wireTargets(network, box);
    const spacing = Math.min(0.12, 1.4 / Math.max(1, targets.length - 1));
    return targets.map((target, i) => {
      const towardTracks = source.y > 350 ? -1 : 1;
      const laneY =
        source.y +
        towardTracks *
          ((outlet ? 1.4 : 4.6) + (i / Math.max(1, targets.length - 1)) * 0.5);
      const exitX = source.x + (i - (targets.length - 1) / 2) * spacing;
      return {
        kind: target.kind,
        id: target.id,
        points: [
          { x: exitX, y: source.y },
          { x: exitX, y: laneY },
          { x: target.point.x, y: laneY },
          target.point,
        ],
      };
    });
  });
}

function wireTargets(network: Network, box: Interlocking): WireTarget[] {
  return [
    ...box.switchIds.map((id) => {
      const sw = network.switches.find((sw) => sw.id === id)!;
      return {
        kind: 'switch' as const,
        id,
        point: switchLanternPlacement(network, sw).ground,
      };
    }),
    ...network.signals
      .filter((sig) => sig.interlockingId === box.id)
      .map((sig) => ({
        kind: 'signal' as const,
        id: sig.id,
        point: signalPoint(network, sig),
      })),
  ];
}

export function drawWireRuns(
  g: Graphics,
  runs: WireRun[],
  highlighted = false,
  scale = 1,
) {
  for (const run of runs) {
    for (const offset of [-0.06, 0.06]) {
      run.points.forEach((p, i) => {
        if (i === 0) g.moveTo(p.x + offset, p.y + offset);
        else g.lineTo(p.x + offset, p.y + offset);
      });
      g.stroke({
        color: highlighted ? 0xffd675 : 0x586153,
        width: highlighted ? 0.45 / scale : 0.055,
        alpha: highlighted ? 0.9 : 0.7,
      });
    }
    for (let i = 1; i < run.points.length; i++)
      drawWirePosts(g, run.points[i - 1], run.points[i], highlighted, scale);
  }
}

function drawWirePosts(
  g: Graphics,
  a: Point,
  b: Point,
  highlighted: boolean,
  scale: number,
) {
  const distance = Math.hypot(b.x - a.x, b.y - a.y);
  for (let d = 0; d < distance; d += 24) {
    const x = a.x + ((b.x - a.x) * d) / distance,
      y = a.y + ((b.y - a.y) * d) / distance;
    g.circle(x, y, highlighted ? 0.5 / scale : 0.16)
      .fill(highlighted ? 0xffe6a0 : 0x8c8f76)
      .stroke({
        color: 0x505c4b,
        width: highlighted ? 0.18 / scale : 0.06,
      });
  }
}
