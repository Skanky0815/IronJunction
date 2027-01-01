import { T11 } from './t11-spec';
import { point as p } from './modular/assembly';
import { box, tube, surface } from './platform-primitives';
import { LOCO_PAINT as c } from './loco-paint';
import { tubeSides } from './modular/mesh';
import { part, T161 } from './t161-gear';
const { black, green } = c;
const { boilerZ } = T161;
const smokeRadius = 0.88,
  smokeFront = 5.12;
function boilerBody() {
  return part('boiler', [
    tube(p(-2.6, 0, boilerZ), p(3.82, 0, boilerZ), 0.81, green),

    tube(p(-0.85, 0, boilerZ + 1.05), p(1.03, 0, boilerZ + 1.05), 0.234, green),
    ...[-0.65, 0.83].map((x) =>
      box(x, -0.13, boilerZ + 0.69, 0.09, 0.26, 0.23, green),
    ),
  ]);
}
export function boiler(lamp: ReturnType<typeof part>['shapes'] = []) {
  return [
    boilerBody(),
    steamDome(),
    part(
      'safety-valve',
      [tube(p(T161.valve.x, 0, boilerZ + 0.71), T161.valve, 0.061, black)],
      { 'steam:valve': T161.valve },
    ),
    ...T161.sand.map((inlet) => {
      const { x } = inlet;
      return part(
        'sand:' + x,
        [
          box(x - 0.3, -0.36, inlet.z - 0.38, 0.6, 0.72, 0.32, green),
          tube(p(x, 0, inlet.z - 0.065), p(x, 0, inlet.z - 0.06), 0.21, black),
          tube(
            p(x - 0.085, -0.25, inlet.z - 0.06),
            p(x + 0.085, -0.25, inlet.z - 0.06),
            0.028,
            green,
          ),
        ],
        { 'sand:fill': inlet },
      );
    }),
    smokebox(),
    smokeboxDoor(lamp),
  ];
}
function smokebox() {
  return part(
    'smokebox',
    [
      tube(p(3.82, 0, boilerZ), p(smokeFront, 0, boilerZ), smokeRadius, black),
      tube(p(smokeFront, 0, boilerZ), p(5.19, 0, boilerZ), 0.9, black),
      tube(p(5.19, 0, boilerZ), p(5.195, 0, boilerZ), 0.7, 0x080808),
      ...chimney(),
    ],
    {
      'smoke:chimney': T161.chimney,
      'smokebox:hinge': T161.doorHinge,
    },
  );
}
export function smokeboxDoor(lamp: ReturnType<typeof part>['shapes'] = []) {
  return part(
    'smokebox-door',
    [
      ...lamp,
      tube(p(5.196, 0, boilerZ), p(5.28, 0, boilerZ), 0.772, black),
      tube(p(5.28, 0, boilerZ), p(5.41, 0, boilerZ), 0.045, black),
      tube(p(5.41, -0.14, boilerZ), p(5.41, 0.14, boilerZ), 0.02, T11.steel),
      ...[-0.33, 0.33].map((z) =>
        tube(
          p(T161.doorHinge.x, T161.doorHinge.y, boilerZ + z),
          p(5.29, -0.34, boilerZ + z),
          0.037,
          black,
        ),
      ),
      ...Array.from({ length: 12 }, (_, i) => {
        const a = (i * Math.PI) / 6,
          y = 0.75 * Math.cos(a),
          z = boilerZ + 0.75 * Math.sin(a);
        return tube(p(5.24, y, z), p(5.32, y, z), 0.018, T11.steel);
      }),
    ],
    { hinge: T161.doorHinge },
  );
}
export function steamDome() {
  const ring = (radius: number, z: number) =>
    Array.from({ length: 20 }, (_, i) => {
      const a = (i * Math.PI) / 10;
      return p(1.71 + radius * Math.cos(a), radius * Math.sin(a), z);
    });
  const rings = [
    ring(0.405, boilerZ + 0.62),
    ...Array.from({ length: 7 }, (_, i) => {
      const a = (i * Math.PI) / 12;
      return ring(
        0.065 + 0.34 * Math.cos(a),
        boilerZ + 1.095 + 0.215 * Math.sin(a),
      );
    }),
  ];
  const shell = rings.slice(1).flatMap((upper, k) =>
    upper.map((v, i) => {
      const lower = rings[k],
        j = (i + 1) % upper.length;
      return surface([lower[i], lower[j], upper[j], v], green);
    }),
  );
  return part('steam-dome', [
    ...shell,
    surface(rings[rings.length - 1], green),
  ]);
}

function chimney() {
  return [
    tube(p(4.56, 0, boilerZ + 0.74), p(4.56, 0, boilerZ + 1.63), 0.239, black),
    tube(p(4.56, 0, boilerZ + 1.61), T161.chimney, 0.274, black),
    tube(p(4.56, 0, boilerZ + 0.74), p(4.56, 0, boilerZ + 0.97), 0.31, black),
    tube(p(3.98, 0, boilerZ + 0.75), p(3.98, 0, boilerZ + 1.13), 0.121, black),
  ];
}

function saddleArc(rear: number) {
  const step = (2 * Math.PI) / tubeSides(smokeRadius);
  return Array.from({ length: 11 }, (_, i) => {
    const a = (i - 5) * step;
    return p(
      rear,
      smokeRadius * Math.sin(a),
      boilerZ - smokeRadius * Math.cos(a),
    );
  });
}
export function smokeboxSaddle() {
  const arc = saddleArc(4.12),
    floor = 1.33;
  const front = (v: (typeof arc)[number]) => ({ ...v, x: smokeFront });
  const base = (v: (typeof arc)[number]) => ({ ...v, z: floor });
  const panels = arc.slice(1).flatMap((b, i) => {
    const a = arc[i],
      face = [base(a), base(b), b, a];
    return [surface(face.map(front), black), surface(face.reverse(), black)];
  });
  const side = (v: (typeof arc)[number]) => [
    base(v),
    front(base(v)),
    front(v),
    v,
  ];
  return [
    ...panels,
    surface(side(arc[0]), black),
    surface(side(arc[arc.length - 1]).reverse(), black),
  ];
}
