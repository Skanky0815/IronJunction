import { Graphics } from '../rendering/scene';
import { sample } from '../simulation/geometry';
import { emptyNetwork } from '../simulation/network-kit';
import { buildTracks } from '../levels/falkenried/network';
import { OMK } from '../rendering/omk-geometry';
import type { LabAsset } from './asset-lab-state';

const network = emptyNetwork();
buildTracks(network);
const curve = network.edges.sawLead.geometry;
export const omkCurveSetup = () =>
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('setup') === 'omk-kurve20';
const wagonDistance = (index: number) => 90 - index * OMK.length;
export function curveStudyPose(distance: number) {
  const p =
    distance < 0
      ? { x: 1250 + distance, y: 350, angle: 0 }
      : sample(curve, distance);
  return { x: p.x - 1252.75, y: p.y - 335, angle: p.angle };
}
export function omkCurveDefaults(): LabAsset[] {
  const loads = ['', 'Coal', 'Gravel', 'Beets', 'Timber'];
  return Array.from({ length: 20 }, (_, i) => {
    const p = curveStudyPose(wagonDistance(i));
    return {
      id: `W${String(i + 1).padStart(2, '0')}`,
      kind: `omk-model:${i % 2 ? 'platform' : 'cab'}${loads[i % loads.length]}`,
      x: p.x,
      y: p.y,
      angle: p.angle + (i % 4 >= 2 ? Math.PI : 0),
    };
  });
}
export function omkCurveTrack(
  asset: LabAsset,
  at?: number,
  length = OMK.length,
) {
  const g = new Graphics(),
    center = at ?? wagonDistance(Number(asset.id.slice(1)) - 1);
  const p = (d: number, y: number) => trackPoint(asset, d, y);
  for (let d = center - length / 2; d < center + length / 2; d += 0.65) {
    const a = p(d, -1.15),
      b = p(d, 1.15);
    g.moveTo(a.x, a.y)
      .lineTo(b.x, b.y)
      .stroke({ color: 0x918871, width: 0.16 });
  }
  for (const y of [-0.7175, 0.7175]) {
    const a = p(center - length / 2, y);
    g.moveTo(a.x, a.y);
    for (let i = 1; i <= 20; i++) {
      const b = p(center - length / 2 + (i * length) / 20, y);
      g.lineTo(b.x, b.y);
    }
    g.stroke({ color: 0x596153, width: 0.065 });
  }
  return g;
}

function trackPoint(asset: LabAsset, distance: number, y: number) {
  const q = curveStudyPose(distance);
  return {
    x: q.x - Math.sin(q.angle) * y - asset.x,
    y: q.y + Math.cos(q.angle) * y - asset.y,
  };
}
