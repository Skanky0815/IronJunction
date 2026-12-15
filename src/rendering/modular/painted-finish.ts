import { facesViewer } from './assembly';
import type { Graphics } from '../scene';
import type { Face } from './mesh';

export function paintedLight(face: Face) {
  const diffuse = Math.max(0, (face.light - 0.72) / 0.28);
  if (face.material === 'coachFrostedGlass') return 0.9 + diffuse * 0.03;
  if (face.material === 'meadow') return 0.85 + diffuse * 0.45;
  if (face.material === 'trackSand') return 0.9 + diffuse * 0.2;
  if (face.material === 'foliage') return 1.1 + diffuse * 0.18;
  if (
    face.material?.startsWith('wagon') ||
    face.material === 'flower' ||
    face.material === 'quarryBallast' ||
    face.material === 'quarryChimney' ||
    face.material?.startsWith('sawmill') ||
    face.material === 'roofingFelt' ||
    face.material === 'lampGlass' ||
    face.material?.startsWith('station') ||
    face.material?.startsWith('hut') ||
    face.material?.startsWith('platform')
  )
    return 0.78 + diffuse * 0.22;
  return face.material === 'coal'
    ? 0.64 + diffuse * 0.36
    : 0.58 + diffuse * 0.42;
}

export function paintFaceRim(g: Graphics, face: Face, flat: number[]) {
  if (face.material === 'platformGravel') return;
  if (!face.outlined || facesViewer(face.normal) <= 0) return;
  const centerY = flat.filter((_, i) => i % 2).reduce((a, b) => a + b) / 4;
  g.poly(flat).stroke({ color: 0x292a25, alpha: 0.42, width: 0.025 });
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    if ((flat[i * 2 + 1] + flat[j * 2 + 1]) / 2 >= centerY) continue;
    g.moveTo(flat[i * 2], flat[i * 2 + 1])
      .lineTo(flat[j * 2], flat[j * 2 + 1])
      .stroke({ color: 0xc3bba4, alpha: 0.55, width: 0.035 });
  }
}
