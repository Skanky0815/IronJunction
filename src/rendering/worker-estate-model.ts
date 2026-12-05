import { estateMesh } from './worker-estate-mesh';
import { point } from './modular/assembly';
import type { Part } from './modular/assembly';
import { ESTATE as H } from './worker-estate-layout';
import { estateShell } from './worker-estate-shell';
import { estateRoof } from './worker-estate-roof';
import { estateDormers } from './worker-estate-dormers';
import { workerGarden } from './worker-garden-model';

export function workerEstateParts(gardens: boolean): Part[] {
  return estateMesh([
    {
      id: 'house',
      origin: point(),
      shapes: [],
      anchors: {
        west: point(-H.width / 2),
        east: point(H.width / 2),
        ridge: point(0, 0, H.eave + H.rise),
      },
    },
    ...estateShell(),
    ...estateRoof(),
    ...estateDormers(),
  ]).concat(gardens ? estateGardens() : []);
}
function estateGardens() {
  return [-H.width / 4, H.width / 4].flatMap((x, i) =>
    workerGarden(
      `garden:${i}`,
      x,
      -H.depth / 2,
      H.width / 2,
      x < 0 ? -0.4 : 0.4,
    )
      .filter((p) => i === 0 || !p.id.endsWith(':fence:east'))
      .map((p) => (p.id === `garden:${i}` ? { ...p, yaw: Math.PI } : p)),
  );
}
