import { t3SmokeboxBase } from './t3-smokebox-base';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3SmokeboxDoor() {
  return [
    ...t3SmokeboxBase(),
    tube(point(2.94, 0, 2.12), point(3.015, 0, 2.12), 0.59, T3.black),
    tube(point(3.012, 0, 2.12), point(3.045, 0, 2.12), 0.535, T3.black),
    tube(point(3.044, 0, 2.12), point(3.08, 0, 2.12), 0.48, T3.black),
    ...doorRivets(),
    ...doorHandle(),
    ...doorHinges(),
  ];
}
function doorRivets() {
  return Array.from({ length: 20 }, (_, i) => {
    const a = (i * Math.PI) / 10;
    const y = 0.56 * Math.cos(a),
      z = 2.12 + 0.56 * Math.sin(a);
    return tube(point(3.018, y, z), point(3.035, y, z), 0.014, 0x72776a);
  });
}
function doorHandle() {
  const p = (a: number) =>
    point(3.115, 0.074 * Math.cos(a), 2.12 + 0.074 * Math.sin(a));
  return [
    ...Array.from({ length: 16 }, (_, i) =>
      tube(p((i * Math.PI) / 8), p(((i + 1) * Math.PI) / 8), 0.012, 0x808575),
    ),
    ...Array.from({ length: 3 }, (_, i) =>
      tube(point(3.115, 0, 2.12), p((i * Math.PI * 2) / 3), 0.011, 0x808575),
    ),
    tube(point(3.08, 0, 2.12), point(3.13, 0, 2.12), 0.028, T3.black),
    tube(point(3.126, 0, 2.12), point(3.126, 0.14, 2.06), 0.018, T3.black),
  ];
}
function doorHinges() {
  return [1.88, 2.35].flatMap((z) => [
    box(3.04, 0.39, z - 0.035, 0.075, 0.23, 0.07, T3.black),
    tube(
      point(3.1, 0.58, z - 0.06),
      point(3.1, 0.58, z + 0.06),
      0.029,
      0x656a5f,
    ),
  ]);
}
