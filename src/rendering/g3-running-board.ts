import { point } from './modular/assembly';
import { box, surface } from './platform-primitives';
import { G3, g3Part } from './g3-spec';
import { sidePrism } from './g3-shapes';

const INNER = 0.66;
const OUTER = 0.92;
const EDGE = 1.35;
const SPLASHER = 0.82;
const THICK = 0.04;

export function g3RunningBoard(xs = G3.axles, edgeHeight = 0.14) {
  return [
    g3Part(
      'running-board',
      [-1, 1].flatMap((s) => boards(s, xs, edgeHeight)),
    ),
    g3Part(
      'splashers',
      [-1, 1].flatMap((s) => xs.flatMap((x) => splasher(x, s))),
    ),
    g3Part('front-platform', frontPlatform(edgeHeight)),
  ];
}

const chord = () => Math.sqrt(SPLASHER ** 2 - (G3.deckZ - G3.radius) ** 2);

function boards(s: number, xs: number[], edgeHeight: number) {
  const from = G3.joint,
    to = G3.smokeboxFront,
    z = G3.deckZ - THICK,
    strip = (a: number, b: number, y0: number, y1: number) =>
      topBlack(box(a, s > 0 ? y0 : -y1, z, b - a, y1 - y0, THICK, G3.red));
  const gaps = xs.map((x) => [x - chord(), x + chord()]).flat();
  const stops = [from, ...gaps, to];
  return [
    strip(from, to, 0.5, INNER),
    strip(from, to, OUTER, EDGE),
    ...Array.from({ length: stops.length / 2 }, (_, i) =>
      strip(stops[i * 2], stops[i * 2 + 1], INNER, OUTER),
    ),
    box(
      from,
      s * EDGE - 0.02,
      G3.deckZ - edgeHeight,
      to - from,
      0.04,
      edgeHeight,
      G3.red,
    ),
  ];
}

function splasherCurve(x: number): [number, number][] {
  const steps = 12,
    zc = G3.radius,
    start = Math.asin((G3.deckZ - zc) / SPLASHER);
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = start + ((Math.PI - 2 * start) * i) / steps;
    return [x + SPLASHER * Math.cos(a), zc + SPLASHER * Math.sin(a)];
  });
}
function splasher(x: number, s: number) {
  const curve = splasherCurve(x);
  const a = s * (INNER + 0.03),
    b = s * (OUTER - 0.03);
  const outline = s > 0 ? [...curve].reverse() : curve;
  return [
    ...sidePrism(outline, s * INNER, s * (INNER + 0.03), G3.green),
    ...sidePrism(outline, s * (OUTER - 0.03), s * OUTER, G3.green),
    ...curve.slice(1).map(([px, pz], i) => {
      const [qx, qz] = curve[i];
      return surface(
        [
          point(qx, Math.max(a, b), qz),
          point(px, Math.max(a, b), pz),
          point(px, Math.min(a, b), pz),
          point(qx, Math.min(a, b), qz),
        ],
        G3.green,
      );
    }),
  ];
}

function frontPlatform(edgeHeight: number) {
  const from = G3.smokeboxFront,
    to = G3.front - 0.08;
  return [
    topBlack(
      box(from, -EDGE, G3.deckZ - THICK, to - from, EDGE * 2, THICK, G3.red),
    ),
    ...[-1, 1].map((s) =>
      box(
        from,
        s * EDGE - 0.02,
        G3.deckZ - edgeHeight,
        to - from,
        0.04,
        edgeHeight,
        G3.red,
      ),
    ),
  ];
}

const topBlack = (shape: ReturnType<typeof box>) => ({
  ...shape,
  faceStyles: { zMax: { color: G3.black } },
});
