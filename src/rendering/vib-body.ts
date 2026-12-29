import { trim } from './vic-body';
import { frontDeck } from './vib-anchors';
import { VIB as g } from '../shared/vib-geometry';
import { point as p } from './modular/assembly';
import { box, surface, tube } from './platform-primitives';
import { CAB_GLASS_ALPHA } from './p8-cab-front';
import { frameRed, black, part, olive, sides, railGuards } from './vic-gear';
const x = -5.04;
function archFaces(arc: ReturnType<typeof p>[]) {
  return arc.slice(1).flatMap((b, i) => {
    const a = arc[i];
    return [0, 0.09].map((d) =>
      surface(
        [
          { ...a, x: x + d },
          { ...b, x: x + d },
          p(x + d, b.y, 3.76),
          p(x + d, a.y, 3.76),
        ],
        olive,
      ),
    );
  });
}
function windowBay(y: number) {
  const arc = Array.from({ length: 9 }, (_, i) => {
    const a = (i * Math.PI) / 8;
    return p(x, y + 0.24 * Math.cos(a), 3.39 + 0.24 * Math.sin(a));
  });
  const pane = [p(x, y + 0.24, 2.91), ...arc, p(x, y - 0.24, 2.91)];
  return [
    ...sides.map((s) =>
      box(x, y + s * 0.365 - 0.125, 2.91, 0.09, 0.25, 0.85, olive),
    ),
    ...archFaces(arc),
    ...pane
      .slice(1)
      .map((b, i) =>
        surface(
          [pane[i], b, { ...b, x: x + 0.09 }, { ...pane[i], x: x + 0.09 }],
          black,
        ),
      ),
    {
      ...surface(
        pane.map((v) => ({ ...v, x: x + 0.04 })),
        0x78918f,
      ),
      alpha: CAB_GLASS_ALPHA,
    },
  ];
}
export function rearWall() {
  return part('rear-wall', [
    box(x, -1.47, 1.47, 0.09, 2.94, 1.44, olive),
    ...[-0.98, 0, 0.98].flatMap(windowBay),
  ]);
}
export function deck(beam: number) {
  return [
    box(-5.51, -1.49, g.deck - 0.09, 9.53, 2.98, 0.09, black),
    box(-beam, -0.61, 1.46, beam + 4.02, 1.22, 0.19, black),
    box(4.02, -1.43, frontDeck - 0.07, beam - 3.97, 2.86, 0.07, black),
    ...sides.flatMap((s) => [
      box(3.96, s * 1.41 - 0.025, 1.46, 0.12, 0.05, 0.106, black),
      tube(p(5.18, s * 1.34, 1.46), p(5.18, s * 1.34, 2.14), 0.018, 0x535152),
      box(3.13, s * 1.14 - 0.42, 1.52, 0.88, 0.84, 0.05, black),
    ]),
  ];
}
export function bunker() {
  return part('bunker', [
    box(-5.5, -1.47, g.deck, 0.93, 2.94, 1.14, olive),
    box(-5.52, -1.49, 2.76, 0.95, 2.98, 0.033, black),
    ...sides.flatMap((s) => [
      box(-5.5, s * 1.48 - 0.02, g.deck, 1.85, 0.04, 1.14, olive),
      box(-5.5, s * 1.48 - 0.036, 2.76, 1.85, 0.072, 0.036, black),
      ...trim(1.505 * s, [
        [-5.41, 1.73],
        [-3.73, 1.73],
        [-3.73, 2.68],
        [-5.41, 2.68],
      ]),
      ...[2.21, 2.67].map((z) =>
        box(-5.67, s * 0.79 - 0.21, z, 0.17, 0.42, 0.04, black),
      ),
    ]),
  ]);
}
function roundedEnd(s: number) {
  const arc = Array.from({ length: 7 }, (_, i) => {
    const a = (i * Math.PI) / 12;
    return p(
      3.05 + 0.22 * Math.sin(a),
      s * (1.26 + 0.22 * Math.cos(a)),
      g.deck,
    );
  });
  const top = arc.map((q) => ({ ...q, z: 2.882 }));
  return [
    box(3.05, s * 0.94 - 0.32, g.deck, 0.22, 0.64, 1.2, olive),
    box(3.05, s * 0.94 - 0.32, 2.85, 0.22, 0.64, 0.032, black),
    ...arc
      .slice(1)
      .map((b, i) => surface([arc[i], b, top[i + 1], top[i]], olive)),
    surface([p(3.05, s * 1.26, 2.882), ...top], black),
  ];
}
export function tank(s: number) {
  const y = s * 1.05 - 0.43;
  return part('tank:' + s, [
    box(-2.36, s * 1.44 - 0.04, g.deck, 0.68, 0.08, 0.08, olive),
    box(-1.68, y, g.deck, 4.73, 0.86, 1.2, olive),
    box(-1.68, y, 2.85, 4.73, 0.86, 0.032, black),
    ...trim(1.485 * s, [
      [-1.59, 1.73],
      [2.98, 1.73],
      [2.98, 2.77],
      [-1.59, 2.77],
    ]),
    ...roundedEnd(s),
    tube(p(-2.51, s * 1.458, 2.995), p(3.05, s * 1.458, 2.995), 0.021, black),
    ...[-1.64, 0.15, 1.94, 3.05].map((u) =>
      tube(p(u, s * 1.458, 2.87), p(u, s * 1.458, 3), 0.019, black),
    ),
    box(-1.69, s * 1.49 - 0.02, g.deck, 0.042, 0.04, 1.21, black),
  ]);
}

function rearCase(s: number) {
  const y = 1.43 * s;
  return part('rear-box:' + s, [
    box(-5.17, 1.175 * s - 0.255, 0.54, 1.19, 0.51, 1.02, frameRed),
    box(-5.17, y - 0.033, 0.54, 1.19, 0.066, 0.048, black),
    box(-5.17, y - 0.026, 1.095, 1.19, 0.052, 0.025, black),
    ...[-5.15, -4.025].map((x) =>
      box(x, y - 0.028, 0.58, 0.041, 0.056, 0.97, frameRed),
    ),
    ...[-5.06, -4.31].map((x) =>
      box(x, y - 0.042, 1.084, 0.18, 0.084, 0.043, 0x535152),
    ),
    box(-4.65, y - 0.043, 0.953, 0.15, 0.086, 0.029, black),
  ]);
}
function stepBracket(x: number, s: number) {
  const at = (y: number, z: number) => p(x, s * y, z);
  return [
    tube(at(1.46, 1.57), at(1.53, 1.18), 0.023, black),
    tube(at(1.53, 1.18), at(1.53, 0.39), 0.023, black),
    tube(at(1.53, 0.39), at(1.32, 0.39), 0.023, black),
  ];
}
export function rearParts(s: number) {
  const { x, y, z } = g.step;
  return [
    rearCase(s),
    part('steps:' + s, [
      ...railGuards(s, -4.91, 4.82),
      ...[x - 0.275, x + 0.275].flatMap((u) => stepBracket(u, s)),
      ...[-0.39, 0, 0.39].flatMap((d) => [
        box(x - 0.37, y * s - 0.135, z + d - 0.045, 0.74, 0.27, 0.045, black),
        box(
          x - 0.37,
          1.615 * s - 0.012,
          z + d - 0.045,
          0.74,
          0.024,
          0.044,
          0x62625d,
        ),
      ]),
    ]),
  ];
}
