import { point as p, type Part, type Vec3 } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { frontScreen, vestibuleLeaf } from './pr-local';
import { foldedBridge } from './local-gangway';
const black = 0x202322,
  iron = 0x393e3b,
  ends = [-1, 1];
const part = (id: string, shapes: Part['shapes'], origin = p()): Part => ({
  id: 'local:' + id,
  parent: 'local',
  shapes,
  origin,
});
export function entryGate(
  e: number,
  s: number,
  h: number,
  beam: number,
  enclosed = false,
) {
  const at = (t: number, z: number) => p(-e * t * (beam - 0.035 - h), 0, z);
  return part(
    'gate:' + e + ':' + s,
    enclosed
      ? vestibuleLeaf(e, s)
      : [
          tube(at(0, 2.13), at(1, 2.13), 0.022, black),
          tube(at(0, 1.29), at(1, 1.29), 0.02, black),
          ...[0.17, 0.34, 0.5, 0.66, 0.83].map((u) =>
            tube(at(u, 1.29), at(u, 2.13), 0.015, black),
          ),
        ],
    p(e * (beam - 0.035), s * 1.295),
  );
}
function gate(e: number, s: number, half: number, beam: number, top: number) {
  const x = e * (beam - 0.035),
    y = s * 1.295;
  const at = (u: number, z: number) =>
    p(e * (half + u * (beam - half - 0.035)), y, z);
  return [
    tube(p(x, y, 1.17), p(x, y, top), 0.029, black),
    tube(p(x, y, top - 0.375), at(0.49, top), 0.021, iron),
    ...steps(e, s, half, beam, at),
  ];
}
function steps(
  e: number,
  s: number,
  half: number,
  beam: number,
  at: (u: number, z: number) => Vec3,
) {
  const x = e * (beam - 0.035);
  return [0, 1].flatMap((i) => [
    box(
      Math.min(e * half, x),
      s * (1.39 + i * 0.18) - 0.117,
      0.85 - i * 0.34,
      beam - half,
      0.234,
      0.054,
      iron,
    ),
    ...[0.08, 0.91].map((t) =>
      tube(
        at(t, 1.16),
        p(at(t, 1).x, s * (1.39 + i * 0.18), 0.86 - i * 0.34),
        0.023,
        black,
      ),
    ),
  ]);
}
function rail(e: number, s: number, half: number, beam: number, top: number) {
  const x = e * (beam - 0.035);
  return [
    box(x - 0.022, s * 0.84 - 0.445, 1.21, 0.044, 0.89, 0.87, iron),
    ...[0.54, 0.74, 0.94, 1.14].map((y) =>
      box(
        x + e * 0.026 - 0.008,
        s * y - 0.058,
        1.31,
        0.016,
        0.116,
        0.68,
        black,
      ),
    ),
    tube(p(x, s * 0.39, 1.18), p(x, s * 0.39, 2.18), 0.026, black),
    tube(p(x, s * 0.39, 2.1), p(x, s * 1.31, 2.1), 0.024, black),
    ...gate(e, s, half, beam, top),
  ];
}
export function platform(
  e: number,
  half: number,
  beam: number,
  enclosed = false,
  top = 3.265,
) {
  const x = e * (beam - 0.035);
  return [
    part(
      'deck:' + e,
      enclosed
        ? [
            ...frontScreen(e, beam),
            ...ends.flatMap((s) =>
              steps(e, s, half, beam, (u, z) =>
                p(e * (half + u * (beam - half - 0.035)), s * 1.295, z),
              ),
            ),
          ]
        : ends.flatMap((s) => rail(e, s, half, beam, top)),
    ),
    part('bridge:' + e, foldedBridge(), p(x)),
  ];
}
