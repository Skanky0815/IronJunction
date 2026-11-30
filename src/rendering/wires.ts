import { Graphics } from 'pixi.js';
import type { Network, Point } from '../shared/types';
import { signalPoint } from './signals';

type WireRun = { kind: 'switch' | 'signal'; id: string; points: Point[] };

// Schematic above-ground double-wire runs. Crossings under rails are hidden
// by the track layer; these drawings do not add simulation resources.
export function wireRuns(network: Network): WireRun[] {
  return network.interlockings.flatMap((box) => {
    const targets = [
      ...box.switchIds.map((id) => {
        const sw = network.switches.find((sw) => sw.id === id)!;
        const p = network.nodes[sw.nodeId].point;
        return { kind: 'switch' as const, id, point: { x: p.x, y: p.y - 5 } };
      }),
      ...network.signals
        .filter((sig) => sig.interlockingId === box.id)
        .map((sig) => ({
          kind: 'signal' as const,
          id: sig.id,
          point: signalPoint(network, sig),
        })),
    ];
    return targets.map((target, i) => {
      const towardTracks = box.point.y > 350 ? -1 : 1;
      const laneY = box.point.y + towardTracks * (13 + i * 0.55);
      const exitX = box.point.x - 4 + i * 0.55;
      return {
        kind: target.kind,
        id: target.id,
        points: [
          { x: exitX, y: box.point.y },
          { x: exitX, y: laneY },
          { x: target.point.x, y: laneY },
          target.point,
        ],
      };
    });
  });
}

export function drawWireRuns(
  g: Graphics,
  runs: WireRun[],
  highlighted = false,
  scale = 1,
) {
  for (const run of runs) {
    for (const offset of [-0.28, 0.28]) {
      run.points.forEach((p, i) => {
        if (i === 0) g.moveTo(p.x + offset, p.y + offset);
        else g.lineTo(p.x + offset, p.y + offset);
      });
      g.stroke({
        color: highlighted ? 0xffd675 : 0x586153,
        width: highlighted ? 1 / scale : 0.2,
        alpha: highlighted ? 0.9 : 0.7,
      });
    }
    for (let i = 1; i < run.points.length; i++) {
      const a = run.points[i - 1],
        b = run.points[i],
        distance = Math.hypot(b.x - a.x, b.y - a.y);
      for (let d = 0; d < distance; d += 24) {
        const x = a.x + ((b.x - a.x) * d) / distance,
          y = a.y + ((b.y - a.y) * d) / distance;
        g.circle(x, y, highlighted ? 1.4 / scale : 0.65)
          .fill(highlighted ? 0xffe6a0 : 0x8c8f76)
          .stroke({ color: 0x505c4b, width: highlighted ? 0.5 / scale : 0.2 });
      }
    }
  }
}
