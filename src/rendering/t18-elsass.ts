import { point as p, type Part } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { LOCO_PAINT as c } from './loco-paint';
import { drive, line, sides, part } from './t18-gear';

function tankEnd(s: number, z: number, h: number, lip: number) {
  const rim = [
    p(1.73, s * (0.76 - lip), z),
    p(1.93 + lip, s * (0.76 - lip), z),
  ];
  for (let i = 0; i <= 5; i++) {
    const a = (i * Math.PI) / 10;
    rim.push(
      p(
        1.73 + (0.2 + lip) * Math.cos(a),
        s * (1.28 + (0.2 + lip) * Math.sin(a)),
        z,
      ),
    );
  }
  if (s < 0) rim.reverse();
  const top = rim.map((v) => p(v.x, v.y, z + h));
  return [
    ...rim
      .slice(1)
      .map((b, i) => surface([rim[i], b, top[i + 1], top[i]], c.green)),
    surface([...rim].reverse(), c.green),
    ...(lip ? [surface(top, c.green)] : []),
  ];
}

function tank(s: number) {
  const y = s * 1.12;
  const rail = s * 1.425;
  return [
    box(-2.38, y - 0.36, 1.58, 4.11, 0.72, 1.05, c.green),
    box(-2.38, y - 0.377, 2.63, 4.11, 0.754, 0.05, c.green),
    ...tankEnd(s, 1.58, 1.05, 0),
    ...tankEnd(s, 2.63, 0.05, 0.017),
    ...[-2.25, -1.3, -0.36, 0.58, 1.59].map((x) =>
      tube(p(x, rail, 2.68), p(x, rail, 2.8), 0.018, c.green),
    ),
    tube(p(-2.35, rail, 2.8), p(1.59, rail, 2.8), 0.019, c.green),
    ...line(
      [
        p(0.13, s * 1.485, 2.37),
        p(0.13, s * 1.485, 2.1),
        p(0.54, s * 1.485, 2.1),
        p(0.54, s * 1.485, 2.37),
        p(0.13, s * 1.485, 2.37),
      ],
      c.greenLight,
      0.016,
    ),
  ];
}

function windowFrames(s: number) {
  const y = s * 1.49;
  return [
    ...line(
      [
        p(-3.65, y, 2.805),
        p(-3.65, y, 3.37),
        p(-3.6, y, 3.41),
        p(-3.1, y, 3.41),
        p(-3.07, y, 3.36),
        p(-3.07, y, 2.805),
        p(-3.65, y, 2.805),
      ],
      c.greenLight,
    ),
    ...line(
      [
        p(-3.01, y, 2.92),
        p(-3.01, y, 3.32),
        p(-2.51, y, 3.32),
        p(-2.51, y, 2.92),
        p(-3.01, y, 2.92),
      ],
      c.greenLight,
    ),
  ];
}

function cabSide(s: number) {
  const y = s * 1.49;
  return [
    ...windowFrames(s),
    box(-4.42, s * 1.405 - 0.035, 2.68, 0.71, 0.07, 0.087, c.green),
    tube(p(-4.38, s * 1.45, 2.61), p(-4.22, s * 1.45, 2.61), 0.022, c.black),
    tube(p(-5.65, y, 2.74), p(-4.43, y, 2.74), 0.022, c.green),
    box(-5.67, s * 1.42 - 0.03, 2.68, 0.06, 0.06, 0.72, c.green),
  ];
}

function brakes(s: number) {
  const at = (x: number, z: number) => p(x, s * 0.925, z);
  return drive.axles.flatMap((x) => [
    tube(at(x - 0.69, 1.49), at(x - 0.91, 0.65), 0.039, c.red),
    box(x - 0.94, s * 0.79 - 0.085, 0.67, 0.097, 0.17, 0.31, c.darkRed),
    tube(at(x - 0.88, 0.82), p(x - 0.88, s * 0.8, 0.82), 0.044, c.red),
  ]);
}

function cylinder(s: number) {
  const y = s * 1.14;
  return [
    tube(p(5.18, y, 0.94), p(5.87, y, 0.94), 0.045, c.black),
    tube(p(5.17, y, 0.94), p(5.32, y, 0.94), 0.078, c.black),
    tube(
      p(4.59, s * 1.48, 1.28),
      p(4.59, s * 1.515, 1.28),
      0.102,
      c.greenLight,
    ),
    tube(p(4.59, s * 1.51, 1.28), p(4.59, s * 1.53, 1.28), 0.084, c.green),
  ];
}

function front(s: number) {
  const y = s * 1.06;
  return [
    box(4.13, y - 0.29, 1.58, 0.96, 0.58, 0.24, c.black),
    box(4.14, y - 0.076, 1.82, 0.94, 0.152, 0.72, c.black),
    ...[4.18, 5.04].map((x) =>
      tube(p(x, y, 2.49), p(x, s * 0.81, 2.85), 0.072, c.black),
    ),
    ...line(
      [
        p(5.42, s * 0.86, 3.08),
        p(5.68, s * 0.86, 3.08),
        p(5.75, s * 0.93, 2.98),
        p(5.75, s * 0.96, 1.58),
      ],
      c.black,
      0.025,
    ),
    ...[5.29, 5.82].map((x) =>
      tube(p(x, s * 1.42, 1.58), p(x, s * 1.42, 2.17), 0.024, c.black),
    ),
  ];
}

function bunker(shapes: Part['shapes']) {
  return shapes
    .filter((q) => q.kind !== 'tube')
    .map((q) =>
      q.kind === 'box' && q.color === c.black ? { ...q, color: c.green } : q,
    );
}

function coalRim(shapes: Part['shapes']) {
  return shapes
    .filter((q) => q.kind !== 'tube')
    .map((q) =>
      q.kind === 'box' && q.color === c.black
        ? { ...q, from: p(-6.85, -1.48, 2.68), size: p(1.19, 2.96, 0.04) }
        : q,
    );
}

export function alsaceShapes({ id, shapes }: Part) {
  if (id === 't18:coal-rim') return coalRim(shapes);
  if (id === 't18:bunker') return bunker(shapes);
  const s = id.endsWith(':-1') ? -1 : 1;
  if (id.startsWith('t18:front-ladder:'))
    return shapes.map((q) =>
      q.kind === 'box' ? { ...q, from: { ...q.from, x: q.from.x - 0.625 } } : q,
    );
  if (id.startsWith('t18:tank:')) return part(id, tank(s)).shapes;
  if (id.startsWith('t18:rails:')) return part(id, front(s)).shapes;
  let extra: Part['shapes'] = [];
  if (id === 't18:frame') extra = sides.flatMap(brakes);
  if (id.startsWith('t18:cylinder:')) extra = cylinder(s);
  if (id.startsWith('t18:cab-wall:')) {
    shapes = shapes.map((q) =>
      q.kind === 'box' && q.from.x === -4.42 && q.from.z === 1.58
        ? {
            ...q,
            from: { ...q.from, y: s * 1.405 - 0.035 },
            size: { ...q.size, y: 0.07 },
          }
        : q,
    );
    extra = cabSide(s);
  }
  return extra.length ? [...shapes, ...part(id, extra).shapes] : shapes;
}
