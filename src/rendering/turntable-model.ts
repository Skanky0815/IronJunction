import { point, placeAssembly } from './modular/assembly';
import { surface, box, tube } from './platform-primitives';
import type { Part } from './modular/assembly';
import { ModelLayer } from './model-layer';
import { paintAssemblyParts } from './modular/drawing';
import type { MaterialPalette } from './coal-materials';
import { RADIUS } from '../simulation/turntable';
import { Container } from './scene';
import { gpuModelOf } from './gpu/gpu-routing';

const steel = 0x424f49;
const at = (i: number, r: number, z: number) =>
  point(r * Math.cos((i * Math.PI) / 32), r * Math.sin((i * Math.PI) / 32), z);
function pit(radius: number) {
  const shapes: Part['shapes'] = [];
  const rail = radius - 1;
  for (let i = 0; i < 64; i++) {
    const a = at(i, radius, 0.28),
      b = at(i + 1, radius, 0.28);
    shapes.push(
      surface(
        [point(0, 0, 0.06), at(i, radius, 0.06), at(i + 1, radius, 0.06)],
        0x403d37,
        'stone',
      ),
      surface(
        [at(i, radius, 0.06), a, b, at(i + 1, radius, 0.06)],
        0x805645,
        'brick',
      ),
      surface(
        [a, at(i, radius + 0.56, 0.28), at(i + 1, radius + 0.56, 0.28), b],
        i % 2 ? 0xa99d84 : 0xbeb195,
        'stone',
      ),
      tube(at(i, rail, 0.12), at(i + 1, rail, 0.12), 0.065, steel, 'iron'),
    );
  }
  return shapes;
}

function deck(radius: number) {
  const half = radius - 0.18;
  const shapes: Part['shapes'] = [
    box(-half, -1.69, 0.28, 2 * half, 3.38, 0.1, 0x897260, 'timber'),
  ];
  for (const side of [-1, 1]) {
    const rail = radius - 0.02,
      beam = radius - 0.2,
      y = side * 1.6;
    shapes.push(
      box(
        -rail,
        side * 0.7175 - 0.034,
        0.38,
        2 * rail,
        0.068,
        0.12,
        0xa7a699,
        'iron',
      ),
      box(-beam, y - 0.07, 0.15, 2 * beam, 0.14, 0.56, steel, 'iron'),
      ...railing(radius - 0.5, y),
    );
  }
  return shapes;
}
function railing(half: number, y: number) {
  const shapes: Part['shapes'] = [];
  for (const z of [1.43, 1.04])
    shapes.push(
      tube(
        point(-half, y, z),
        point(half, y, z),
        z === 1.04 ? 0.026 : 0.036,
        steel,
        'iron',
      ),
    );
  const posts = Math.max(1, Math.round(half));
  for (let i = 0; i <= posts; i++) {
    const x = -half + (i * 2 * half) / posts;
    shapes.push(
      tube(point(x, y, 0.4), point(x, y, 1.43), 0.039, steel, 'iron'),
      box(x - 0.065, y - 0.115, 0.2, 0.13, 0.23, 0.55, 0x515e55, 'iron'),
    );
  }
  return shapes;
}

function booth() {
  const shapes: Part['shapes'] = [
    box(6, 1.5, 0.29, 2.4, 1.7, 0.16, steel, 'iron'),
    box(6.1, 1.6, 0.45, 2.2, 1.5, 0.95, 0x786344, 'timber'),
    box(6.1, 1.6, 1.4, 2.2, 1.5, 1.15, 0x739194, 'coachFrostedGlass'),
    box(5.96, 1.48, 2.55, 2.48, 1.75, 0.16, 0x393e3d, 'iron'),
  ];
  for (const x of [6.1, 7.16, 8.22])
    for (const y of [1.57, 3.04])
      shapes.push(box(x, y, 1.35, 0.09, 0.09, 1.25, steel, 'iron'));
  return shapes;
}

export function createTurntable(
  materials: MaterialPalette,
  angle = 0,
  radius = RADIUS,
) {
  const root = new Container({ label: 'Bw · Drehscheibe' });
  const layers = [pit(radius), [...deck(radius), ...booth()]].map(
    (shapes, i) => {
      const layer = new ModelLayer();
      const parts = [
        { id: 'turntable-' + i, origin: point(), yaw: i ? angle : 0, shapes },
      ];
      paintAssemblyParts(
        layer,
        placeAssembly({ id: 'turntable', parts }, {}),
        true,
        materials,
        true,
        false,
      );
      root.addChild(layer);
      return layer;
    },
  );
  return {
    root,
    rotate: (yaw: number) => gpuModelOf(layers[1])?.place(0, 0, yaw),
  };
}
