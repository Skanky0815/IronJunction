import { point, type Part } from './modular/assembly';
import { box, tube } from './platform-primitives';

const metal = 0x505751;
function side(x: number) {
  const shapes: Part['shapes'] = [];
  for (const z of [5.98, 7.36])
    shapes.push(box(x - 0.08, 5, z, 0.16, 31, 0.18, metal, 'iron'));
  for (let i = 0; i < 20; i++) {
    const y = 5 + i * 1.55;
    shapes.push(
      tube(
        point(x, y, i % 2 ? 7.4 : 6.1),
        point(x, y + 1.55, i % 2 ? 6.1 : 7.4),
        0.065,
        metal,
        'iron',
      ),
    );
  }
  for (const y of [15, 25]) {
    shapes.push(
      box(x - 0.16, y - 0.16, 0, 0.32, 0.32, 6.1, metal, 'iron'),
      box(x - 0.45, y - 0.45, 0, 0.9, 0.9, 0.6, 0x948879, 'stone'),
    );
    for (const sign of [-1, 1])
      shapes.push(
        tube(point(x, y, 4.1), point(x, y + sign * 2, 6), 0.105, metal, 'iron'),
      );
  }
  return shapes;
}

export function conveyor(): Part[] {
  const shapes: Part['shapes'] = [
    ...side(-1.22),
    ...side(1.22),
    box(-1, 5, 6.3, 2, 31, 0.17, 0x323532, 'iron'),
    box(-0.78, 6, 6.47, 1.56, 30, 0.19, 0x303632, 'coal'),
    box(-1.6, 34.4, 5.55, 3.2, 1.6, 2.2, 0x514334, 'timber'),
    box(-1.8, 34.2, 7.75, 3.6, 1.8, 0.18, metal, 'iron'),
  ];
  for (let y = 5; y < 35; y += 2)
    shapes.push(
      tube(point(-1.3, y, 6.21), point(1.3, y, 6.21), 0.13, 0x755a41, 'iron'),
    );
  return [{ id: 'conveyor', origin: point(), shapes }];
}

export function beltLoads(): Part[] {
  const shapes: Part['shapes'] = [];
  for (let i = 0; i < 14; i++) {
    const y = 6 + i * 2;
    shapes.push(box(-0.95, y, 6.51, 1.9, 0.12, 0.23, 0x927c62, 'iron'));
    for (let j = 0; j < 3; j++)
      shapes.push(
        box(
          -0.68 + j * 0.46,
          y + 0.13 + j * 0.16,
          6.64,
          0.42,
          0.9 - j * 0.16,
          0.16 + j * 0.05,
          0x363938,
          'coal',
        ),
      );
  }
  return [{ id: 'moving-coal', origin: point(), shapes }];
}
