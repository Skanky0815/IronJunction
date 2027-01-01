import type { Vec3 } from './modular/assembly';
import { tube } from './platform-primitives';
import { G3 as c } from './g3-spec';
import { panelContour } from './prussian-panel';

export function ruhrBand(at: (x: number) => Vec3, x: number, radius: number) {
  return [
    tube(at(x), at(x + 0.046), radius, c.black),
    tube(at(x + 0.015), at(x + 0.031), radius + 0.005, c.lining),
  ];
}

export function ruhrWheelPanel(x: number, s: number, z: number, sill = 1.335) {
  const radius = z + 0.02,
    angle = Math.asin((sill - z) / radius);
  const arc = Array.from({ length: 11 }, (_, i) => {
    const a = angle + ((Math.PI - 2 * angle) * i) / 10;
    return [x + radius * Math.cos(a), z + radius * Math.sin(a)];
  });
  return panelContour(arc, s * 0.927, 0.038);
}
