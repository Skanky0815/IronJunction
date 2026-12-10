import { point, type Vec3 } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { FIELD_GUN as G } from './field-gun-spec';

const PLATE = 0.012;
const WINDOW = { half: 0.17, low: 1.02, high: 1.34 };

const plate = (y0: number, y1: number, z0: number, z1: number) =>
  box(G.shieldX, y0, z0, PLATE, y1 - y0, z1 - z0, G.paint);

export function fieldGunShield() {
  const h = G.shieldHalf,
    w = WINDOW;
  return [
    plate(-h, -w.half, 0.78, G.shieldTop - 0.12),
    plate(w.half, h, 0.78, G.shieldTop - 0.12),
    plate(-w.half, w.half, 0.78, w.low),
    plate(-w.half, w.half, w.high, G.shieldTop - 0.12),
    plate(-0.42, 0.42, G.shieldTop - 0.12, G.shieldTop),
    plate(-0.5, 0.5, 0.36, 0.62),
    ...[-1, 1].flatMap(wing),
    ...rivets(),
  ];
}

function wing(s: number) {
  const x = G.shieldX,
    h = G.shieldHalf;
  const quad = [
    point(x, s * h, 0.82),
    point(x - 0.32, s * (h + 0.14), 0.86),
    point(x - 0.32, s * (h + 0.14), 1.6),
    point(x, s * h, G.shieldTop - 0.12),
  ];
  return [surface(quad, G.paint), surface([...quad].reverse(), G.dark)];
}

function rivets() {
  return [-0.55, -0.3, 0.3, 0.55].flatMap((y) =>
    [0.9, 1.3, 1.6].map((z) =>
      tube(
        point(G.shieldX + PLATE, y, z),
        point(G.shieldX + 0.02, y, z),
        0.012,
        G.dark,
      ),
    ),
  );
}

export function fieldGunBarrel() {
  const z = G.barrelZ;
  return [
    tube(point(G.breech + 0.2, 0, z), point(0.6, 0, z), 0.075, G.paint),
    tube(point(0.6, 0, z), point(G.muzzle - 0.06, 0, z), 0.058, G.paint),
    tube(point(G.muzzle - 0.06, 0, z), point(G.muzzle, 0, z), 0.066, G.paint),
    box(G.breech, -0.12, z - 0.12, 0.22, 0.24, 0.25, G.dark),
    box(G.breech + 0.25, -0.11, z - 0.22, 1.6, 0.22, 0.12, G.paint),
    box(-0.32, -0.22, G.axleZ + 0.02, 0.64, 0.44, z - G.axleZ - 0.16, G.paint),
    box(G.breech + 0.12, -0.26, z - 0.02, 0.18, 0.1, 0.2, G.steel),
    tube(point(-0.4, 0.22, z - 0.2), point(-0.4, 0.4, z - 0.2), 0.05, G.steel),
  ];
}

const corner = (x: number, half: number, z: number, top: number): Vec3[] => [
  point(x, -half, z),
  point(x, half, z),
  point(x, half, z + top),
  point(x, -half, z + top),
];

export function fieldGunTrail() {
  const front = corner(0.1, 0.27, G.axleZ - 0.1, 0.24),
    rear = corner(G.spade + 0.15, 0.13, 0.08, 0.2);
  return [
    ...front.map((p, i) =>
      surface([p, front[(i + 1) % 4], rear[(i + 1) % 4], rear[i]], G.paint),
    ),
    box(G.spade, -0.24, 0, 0.18, 0.48, 0.3, G.dark),
    tube(
      point(G.spade - 0.08, 0, 0.18),
      point(G.spade + 0.05, 0, 0.18),
      0.06,
      G.steel,
    ),
    tube(
      point(G.spade + 0.55, -0.24, 0.36),
      point(G.spade + 0.55, 0.24, 0.36),
      0.02,
      G.steel,
    ),
  ];
}
