import { point } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { P8, p8Part } from './p8-spec';
export function p8FrameStructure() {
  return [
    ...[-1, 1].map((s) => p8Part(`frame-cheek:${s}`, cheek(s))),
    p8Part('engine-axles', axleShafts(P8.axles, P8.radius)),
    p8Part('tender-axles', axleShafts(P8.tenderAxles, 0.5), 'tender'),
    p8Part('frame-crossmembers', crossmembers()),
    p8Part(
      'driving-axle-bearings',
      P8.axles.flatMap((x) => [-1, 1].flatMap((s) => bearing(x, s))),
    ),
  ];
}
function cheek(s: number) {
  const y = s * 0.57 - 0.07;
  return [
    box(P8.frameRear, y, 0.7, P8.cabFront - P8.frameRear, 0.14, 0.69, P8.red),
    box(P8.cabFront, y, 0.7, 4.65 - P8.cabFront, 0.14, 1.01, P8.red),
    ...Array.from({ length: 50 }, (_, i) =>
      frontStrip(4.65 + (i * 3.75) / 50, 4.65 + ((i + 1) * 3.75) / 50, y),
    ).flat(),
    box(8.4, y, 0.9, P8.front - 8.4, 0.14, 0.28, P8.red),
  ];
}
function lowerEdge(x: number) {
  let z = 0.72;
  for (const axle of P8.leading) {
    const dx = x - axle;
    if (Math.abs(dx) < 0.64)
      z = Math.max(z, 0.5 + Math.sqrt(0.64 ** 2 - dx ** 2));
  }
  return z;
}
function frontStrip(a: number, b: number, y: number) {
  const back = [
    point(a, y, lowerEdge(a)),
    point(b, y, lowerEdge(b)),
    point(b, y, upperEdge(b)),
    point(a, y, upperEdge(a)),
  ];
  const front = back.map((p) => ({ ...p, y: y + 0.14 }));
  return [
    surface(back, P8.red),
    surface([...front].reverse(), P8.red),
    ...back.map((p, i) =>
      surface([p, front[i], front[(i + 1) % 4], back[(i + 1) % 4]], P8.red),
    ),
  ];
}
function axleShafts(axles: number[], radius: number) {
  return axles.map((x) =>
    tube(point(x, -0.85, radius), point(x, 0.85, radius), 0.085, P8.darkRed),
  );
}
function crossmembers() {
  return [-1.6, 0.2, 2.45, 4.45, P8.leadingCenter, 7.85].map((x) =>
    box(x - 0.07, -0.64, x > 7.8 ? 0.98 : 1.44, 0.14, 1.28, 0.12, P8.red),
  );
}
function bearing(x: number, s: number) {
  return [
    box(x - 0.18, s * 0.58 - 0.095, 0.68, 0.36, 0.19, 0.4, P8.darkRed),
    ...[-0.23, 0.23].map((d) =>
      box(x + d - 0.035, s * 0.58 - 0.1, 0.67, 0.07, 0.2, 0.5, P8.red),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      box(
        x - 0.49 + i * 0.045,
        s * 0.58 - 0.09,
        1.12 + i * 0.03,
        0.98 - i * 0.09,
        0.18,
        0.023,
        P8.darkRed,
      ),
    ),
    box(x - 0.055, s * 0.58 - 0.12, 1.1, 0.11, 0.24, 0.2, P8.red),
    ...[-0.5, 0.5].map((d) =>
      tube(
        point(x + d, s * 0.58, 1.18),
        point(x + d, s * 0.58, 1.57),
        0.035,
        P8.red,
      ),
    ),
  ];
}

const upperEdge = (x: number) => (x < 8.12 ? 1.71 : x < 8.37 ? 1.58 : 1.18);
