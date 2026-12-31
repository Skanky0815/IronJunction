import { point, type Part } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { brakeCabGlass } from './brake-cab-interior';
import { FLAT_RED as red, FLAT_BLACK as black } from './flat-wagon-spec';

export function ssmlCabWalls(extra = 0): Part['shapes'] {
  return [
    box(0.04, -0.6, 1.305, 0.065, 1.2, 1.62 + extra, red, 'coachPaint'),
    ...[-1, 1].flatMap((side) => sideFrame(side, extra)),
    box(0.615, -0.6, 1.305, 0.065, 1.2, 1.05, red, 'coachPaint'),
    box(0.615, -0.6, 2.355, 0.065, 0.23, 0.57 + extra, red, 'coachPaint'),
    box(0.615, 0, 2.355, 0.065, 0.6, 0.57 + extra, red, 'coachPaint'),
    box(0.615, -0.37, 2.85 + extra, 0.065, 0.37, 0.075, red),
    ...brakeCabGlass(point(0.647, -0.37, 2.355), 0.37, 0.495 + extra, 'x'),
    tube(point(0.32, 0, 1.32), point(0.32, 0, 2.15), 0.025, black),
  ];
}

function sideFrame(side: number, extra: number) {
  const y = side * 0.6 - 0.035;
  return [
    box(0.04, y, 1.305, 0.1, 0.07, 1.62 + extra, red, 'coachPaint'),
    box(0.6, y, 1.305, 0.08, 0.07, 1.62 + extra, red, 'coachPaint'),
    box(0.14, y, 2.89 + extra, 0.46, 0.07, 0.035, red, 'coachPaint'),
  ];
}

export function ssmlCabAccess(shapes: Part['shapes']): Part['shapes'] {
  return shapes.map((shape) => {
    if (shape.kind !== 'tube' || shape.from.x !== 0.72) return shape;
    const side = Math.sign(shape.from.y);
    return {
      ...shape,
      from: shape.from.z === 2.18 ? point(0.65, side * 0.6, 2.18) : shape.from,
      to: shape.to.z === 1.3 ? point(0.72, side * 1.18, 1.28) : shape.to,
    };
  });
}

export function ssmlBrakeCover(): Part['shapes'] {
  const ring = Array.from({ length: 9 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 8;
    return point(0.665 + Math.cos(angle) * 0.24, Math.sin(angle) * 0.3, 1.94);
  });
  const top = ring.map((p) => point(p.x, p.y, 2.32));
  return [
    surface([...ring].reverse(), red, 'coachPaint'),
    surface(top, red, 'coachPaint'),
    ...ring.map((p, i) => {
      const next = (i + 1) % ring.length;
      return surface([p, ring[next], top[next], top[i]], red, 'coachPaint');
    }),
  ];
}
