import { COAL, rectangularHeap } from './bulk-surface';
import { point, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';

const steel = 0x434b47;
const beam = (a: ReturnType<typeof point>, b: ReturnType<typeof point>) =>
  tube(a, b, 0.105, steel, 'iron');

export function coalHeap(share = 1) {
  if (share <= 0) return [];
  const top = (u: number, v: number) => {
    const ridge = Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
    const crest = 1 - Math.pow(1 - ridge, 1.65);
    return point(
      -16.9 + 33.8 * u,
      -16.9 + 12.8 * v,
      0.18 + (1.18 + 3.8 * crest) * share,
    );
  };
  return rectangularHeap(COAL, 4.8, 1.9, top, 0.18);
}

function stockade() {
  const shapes: Part['shapes'] = [
    box(-17, -17, 0, 34, 13, 0.18, 0x353330, 'stone'),
  ];
  for (const x of [-17, 17]) {
    shapes.push(box(x - 0.1, -17, 0.18, 0.2, 13, 1.7, 0x765741, 'timber'));
    for (let y = -17; y <= -4; y += 3.25)
      shapes.push(box(x - 0.17, y - 0.12, 0, 0.34, 0.24, 2.1, steel, 'iron'));
  }
  for (const y of [-17, -4]) {
    shapes.push(box(-17, y - 0.1, 0.18, 34, 0.2, 1.7, 0x695343, 'timber'));
    for (let x = -15; x <= 15; x += 3)
      shapes.push(box(x - 0.13, y - 0.16, 0, 0.26, 0.32, 2.1, steel, 'iron'));
  }
  return shapes;
}

function bridge(x: number) {
  const shapes: Part['shapes'] = [
    box(x - 0.15, -19, 12, 0.3, 29, 1, steel, 'iron'),
    box(x - 0.13, -19, 14.7, 0.26, 29, 0.23, steel, 'iron'),
  ];
  for (const y of [-18.5, 9.55]) {
    shapes.push(
      box(x - 0.52, y - 0.52, 0, 1.04, 1.04, 0.85, 0x948879, 'stone'),
      box(x - 0.23, y - 0.23, 0.85, 0.46, 0.46, 11.15, steel, 'iron'),
    );
    shapes.push(beam(point(x, y, 8.8), point(x, y + (y < 0 ? 3 : -3), 12)));
  }
  for (let i = 0; i < 15; i++) {
    const y = -19 + i * 1.93;
    shapes.push(
      beam(
        point(x, y, i % 2 ? 14.8 : 13),
        point(x, y + 1.9, i % 2 ? 13 : 14.8),
      ),
    );
  }
  return shapes;
}

function hopper(y: number) {
  const rim = (s: number, z: number) => [
    point(-s, y - s, z),
    point(s, y - s, z),
    point(s, y + s, z),
    point(-s, y + s, z),
  ];
  const top = rim(2, 9.9),
    bottom = rim(0.56, 7.25);
  const shapes: Part['shapes'] = [
    surface(top, 0x252627, 'coal'),
    box(-0.56, y - 0.56, 6.8, 1.12, 1.12, 0.46, steel, 'iron'),
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    shapes.push(
      surface([top[i], top[j], bottom[j], bottom[i]], 0x785442, 'iron'),
      beam(top[i], bottom[i]),
      beam(top[i], top[j]),
    );
  }
  return shapes;
}

export function coalLoading(share = 1): Part[] {
  const shapes: Part['shapes'] = [
    ...stockade(),
    ...coalHeap(share),
    ...bridge(-2),
    ...bridge(2),
    ...hopper(0),
    ...hopper(6),
  ];
  for (const y of [-18.5, 9.55]) {
    shapes.push(box(-2, y - 0.2, 11.5, 4, 0.4, 0.5, steel, 'iron'));
    for (const x of [-2, 2])
      shapes.push(beam(point(x, y, 7.8), point(-x, y, 11.5)));
  }
  for (const y of [-2, 2, 4, 8])
    for (const x of [-2, 2])
      shapes.push(beam(point(x, y, 9.9), point(x, y, 12)));
  return [{ id: 'coal-loading', origin: point(), shapes }];
}
