import { panelFrame, tenderPanel } from './prussian-panel';
import { compactTender, deckShift } from './p32-tender';
import { S1 as g, P32, type SingleLeadingGear } from '../shared/s1-geometry';
import { point, transform } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { G3 as c, g3Part } from './g3-spec';
import { sidePrism } from './g3-shapes';
import { axles } from './g3-wheels';
import { turned } from './s9-hatches';

const { water: w, tankTop } = g;
const rear = -6.59;
const bend = -4.8;
const front = -1.95;
const floor = 1.24;
export const waterHinge = point(w.x - 0.25, 0, w.z - 0.04);
export const waterHingeFor = (gear: SingleLeadingGear) =>
  point(gear.water.x - 0.25, 0, gear.water.z - 0.04);
function oval(z: number, inset = 0) {
  return Array.from({ length: 28 }, (_, i) => {
    const a = (2 * Math.PI * i) / 28;
    return point(
      w.x + (0.25 - inset) * Math.cos(a),
      (0.54 - inset) * Math.sin(a),
      z,
    );
  });
}

function rim(lower: ReturnType<typeof oval>, upper: ReturnType<typeof oval>) {
  return lower.map((p, i) => {
    const j = (i + 1) % lower.length;
    return surface([p, lower[j], upper[j], upper[i]], c.green);
  });
}

export function waterNeck() {
  const outer = oval(waterHinge.z, 0.015),
    inner = oval(waterHinge.z, 0.047);
  const base = oval(tankTop, 0.015);
  const border = base.map(({ x, y }, i) => {
    if ([3, 11, 17, 25].includes(i))
      return point(
        w.x + Math.sign(x - w.x) * 0.26,
        Math.sign(y) * 0.56,
        tankTop,
      );
    const dx = x - w.x,
      scale = 1 / Math.max(Math.abs(dx) / 0.26, Math.abs(y) / 0.56);
    return point(w.x + dx * scale, y * scale, tankTop);
  });
  return [
    ...rim(border, base),
    ...rim(base, outer),
    ...rim(outer, inner),
    ...rim(inner, oval(tankTop - 0.1, 0.047)),
  ];
}

function waterTank(bottom = floor) {
  const z = tankTop - 0.1;
  const slab = (x: number, y: number, width: number, depth: number) =>
    box(x, y, z, width, depth, 0.1, c.green);
  return [
    box(rear, -1.28, bottom, bend - rear, 2.56, z - bottom, c.green),
    slab(rear, -1.28, bend - rear, 0.72),
    slab(rear, 0.56, bend - rear, 0.72),
    slab(rear, -0.56, w.x - 0.26 - rear, 1.12),
    slab(w.x + 0.26, -0.56, bend - w.x - 0.26, 1.12),
    ...waterNeck(),
  ];
}

export function waterLid(open = 0, gear: SingleLeadingGear = g) {
  const base = oval(waterHinge.z),
    edge = oval(w.z - 0.012),
    top = oval(w.z, 0.018);
  const lid = g3Part(
    'water-lid',
    [
      surface([...base].reverse(), c.green),
      ...rim(base, edge),
      ...rim(edge, top),
      surface(top, c.green),
      box(w.x + 0.12, -0.05, w.z, 0.07, 0.1, 0.035, c.green),
    ],
    'tender',
  );
  const raised = turned(lid, waterHinge, open * Math.PI * 0.48, 'y');
  if (open > 0) raised.shapes.push(surface(oval(waterHinge.z, 0.047), c.black));
  return gear === P32 ? { ...raised, origin: deckShift } : raised;
}

export function springs(x: number, y: number, red: boolean) {
  return [
    ...[0, 1, 2].map((i) =>
      box(
        x - 0.56 + i * 0.08,
        y,
        0.82 + i * 0.045,
        1.12 - i * 0.16,
        0.1,
        0.04,
        red ? c.red : c.black,
      ),
    ),
    ...[-1, 1].map((d) =>
      box(
        x + d * 0.54 - 0.03,
        y,
        0.81,
        0.06,
        0.1,
        0.44,
        red ? c.red : c.darkRed,
      ),
    ),
  ];
}

function bearingSets(
  g: SingleLeadingGear,
  y: number,
  red: boolean,
  open: boolean,
) {
  const s = Math.sign(y);
  return g.tenderAxles.flatMap((x) => [
    ...(open
      ? [-1, 1].flatMap((d) => [
          box(x + d * 0.18 - 0.035, y - 0.055, 0.42, 0.07, 0.11, 0.68, c.red),
          box(
            x + d * 0.61 - 0.03,
            y - s * 0.11 - 0.06,
            0.9,
            0.06,
            0.12,
            0.3,
            c.red,
          ),
        ])
      : []),
    box(x - 0.18, y - 0.11, 0.36, 0.36, 0.22, 0.44, c.red),
    box(x - 0.115, y + s * 0.14 - 0.05, 0.4, 0.23, 0.1, 0.22, c.red),
    ...springs(x, y + s * 0.09 - 0.05, red),
  ]);
}
function tenderSide(
  s: number,
  g: SingleLeadingGear,
  red: boolean,
  open: boolean,
) {
  const dx = g === P32 ? -0.16 : 0;
  const y = s * 1.08,
    bottom = open ? 1.06 : g === P32 ? 0.94 : 0.78;
  return [
    box(
      g.rear,
      y - 0.045,
      bottom,
      g.tenderFront - g.rear - 0.05,
      0.09,
      floor - bottom,
      c.red,
    ),
    ...bearingSets(g, y, red, open),
    ...(open && g === P32 ? tenderBraces(s, g) : []),
    ...[0.52, 0.88, 1.22].map((z) =>
      box(-1.78 + dx, s * 1.36 - 0.16, z - 0.05, 0.48, 0.32, 0.05, c.red),
    ),
    ...[-1.76, -1.36].map((x) =>
      box(x + dx, s * 1.36 - 0.025, 0.47, 0.04, 0.05, 0.75, c.red),
    ),
  ];
}

function tenderBraces(s: number, g: SingleLeadingGear) {
  const at = (x: number, z: number) => point(x, s * 1.155, z);
  return g.tenderAxles.flatMap((x) =>
    [-1, 1].map((d) =>
      tube(at(x + d * 0.18, 0.44), at(x + d * 0.57, 1.08), 0.028, c.red),
    ),
  );
}
function frameDeck(gear: SingleLeadingGear) {
  return gear === P32
    ? []
    : [
        box(
          front,
          -1.34,
          floor - 0.06,
          g.tenderFront - front,
          2.68,
          0.06,
          c.red,
        ),
        box(g.rear, -1.28, 1.04, rear - g.rear, 2.56, 0.15, c.red),
      ];
}
export function tenderFrame(
  gear: SingleLeadingGear = g,
  redSprings = false,
  open = false,
) {
  return g3Part(
    'tender-frame',
    [
      ...axles(gear.tenderAxles, gear.tenderRadius, 1.15),
      ...[-1, 1].flatMap((s) => tenderSide(s, gear, redSprings, open)),
      ...frameDeck(gear),
      box(gear.tenderFront - 0.354, -0.13, 0.91, 0.63, 0.26, 0.12, c.black),
    ],
    'tender',
  );
}

function wall(s: number, passenger: boolean, divided: boolean) {
  const y = s * 1.31;
  return [
    ...tankWall(y, passenger),
    ...(divided ? tenderPanel : panelFrame)(
      rear + 0.1,
      front - 0.1,
      s * 1.345,
      1.38,
      2.36,
    ),
  ];
}

function heap() {
  const row = (x: number, z: number, h: number) => [
    point(x, -1.28, z),
    point(x, 0, h),
    point(x, 1.28, z),
  ];
  const rows = [
    row(bend, tankTop - 0.04, tankTop),
    row(g.coal.x, 2.6, g.coal.z),
    row(-3.2, 2.54, 2.76),
    row(-2.08, 2.48, 2.5),
  ];
  return rows.slice(1).flatMap((b, i) =>
    [0, 1].map((j) => ({
      ...surface([rows[i][j], b[j], b[j + 1], rows[i][j + 1]], c.black),
      material: 'coal' as const,
    })),
  );
}

function rearLadder() {
  const x = rear - 0.095;
  const rungs = Array.from({ length: 5 }, (_, i) => 1.43 + 0.29 * i);
  return [
    ...[-1.2, -0.74].map((y) =>
      box(x, y - 0.02, floor, 0.04, 0.04, tankTop - floor, c.red),
    ),
    ...rungs.map((z) => box(x - 0.025, -1.22, z, 0.12, 0.5, 0.04, c.red)),
  ];
}

export const tenderHinge = (s: number, gear: SingleLeadingGear = g) =>
  point(front + 0.015 + (gear === P32 ? -0.16 : 0), s * 1.29, 1.46);

export function tenderDoors(open = 0, gear: SingleLeadingGear = g) {
  return [-1, 1].map((s) => {
    const { x, y } = tenderHinge(s, gear);
    const yaw = (s * open * Math.PI) / 2;
    const origin = transform(point(-x, -y), point(x, y), yaw);
    return { ...door(s, gear), origin, yaw };
  });
}

function door(s: number, g: SingleLeadingGear) {
  const { x, y } = tenderHinge(s, g);
  const length = g.tenderFront - x - 0.045;
  return g3Part(
    'tender-door:' + s,
    [
      box(x, y - 0.026, floor, length, 0.052, 2.36 - floor, c.green),
      ...[1.32, 2.31].map((z) =>
        box(x, y - 0.045, z, length, 0.09, 0.035, c.greenLight),
      ),
      ...[1.46, 2.16].map((z) =>
        box(x - 0.055, y - 0.06, z, 0.13, 0.12, 0.055, c.black),
      ),
      box(x + length - 0.13, y - 0.055, 2.13, 0.13, 0.11, 0.045, c.black),
    ],
    'tender',
  );
}

function tank(passenger: boolean, divided: boolean) {
  return [
    ...waterTank(),
    box(bend, -1.28, floor, front - bend, 2.56, 2.48 - floor, c.green),
    box(-2.08, -1.28, 2.48, 0.08, 2.56, passenger ? 0.15 : 0.07, c.green),
    ...[-1, 1].flatMap((s) => wall(s, passenger, divided)),
  ];
}

export function tenderBody(
  gear: SingleLeadingGear = g,
  redBrakes = false,
  level = false,
  divided = true,
) {
  const brake = g3Part(
    'tender-brakes',
    [-1, 1].flatMap((s) => brakes(s, gear, redBrakes)),
    'tender',
  );
  if (gear === P32)
    return [
      ...compactTender(divided),
      g3Part(
        'tender-water',
        waterTank(floor - deckShift.z),
        'tender',
        deckShift,
      ),
      brake,
    ];
  const passenger = level || gear !== g;
  return [
    g3Part('tender-tank', tank(passenger, divided), 'tender'),
    g3Part('tender-ladder', rearLadder(), 'tender'),
    g3Part('tender-coal', heap(), 'tender'),
    brake,
  ];
}

function tankWall(y: number, passenger: boolean) {
  const shoulder: [number, number][] = passenger
    ? [
        [front, 2.61],
        [front - 0.04, 2.69],
        [front - 0.13, tankTop],
      ]
    : [
        [front, 2.48],
        [-2.08, 2.55],
        [bend, tankTop],
      ];
  return sidePrism(
    [[rear, floor], [front, floor], ...shoulder, [rear, tankTop]],
    y + 0.03,
    y - 0.03,
    c.green,
  );
}

export function brakes(s: number, g: SingleLeadingGear, red: boolean) {
  const rod = red ? c.red : c.darkRed;
  const at = (x: number, z: number) => point(x, s * 0.97, z);
  return [
    tube(
      at(g.tenderAxles[0] - 0.484, 0.25),
      at(g.tenderAxles[g.tenderAxles.length - 1] + 0.456, 0.25),
      0.024,
      rod,
    ),
    ...g.tenderAxles.flatMap((x) =>
      [-1, 1].flatMap((d) => [
        tube(at(x + d * 0.46, 0.25), at(x + d * 0.61, 0.93), 0.022, rod),
        box(
          x + d * 0.535 - 0.04,
          s * 0.78 - 0.09,
          0.38,
          0.08,
          0.18,
          0.23,
          red ? c.red : c.black,
        ),
      ]),
    ),
  ];
}
