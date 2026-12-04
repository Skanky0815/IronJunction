import { t3LampMount } from './t3-lamp-mount';
import { point } from './modular/assembly';
import { box, tube } from './platform-primitives';
import { T3 } from './t3-spec';

export function t3LampPosition(end: number, side: number) {
  return point(
    end > 0 ? 3.18 : T3.frameRear - 0.1,
    side * 0.98,
    end > 0 ? 1.73 : 1.95,
  );
}
export function t3Lamp(end: number, side: number) {
  const p = t3LampPosition(end, side),
    x = p.x,
    y = p.y,
    z = p.z;
  return [
    ...t3LampMount(p, end),
    box(x - 0.085, y - 0.09, z - 0.25, 0.17, 0.18, 0.085, T3.black),
    tube(point(x - 0.085, y, z), point(x + 0.085, y, z), 0.148, T3.black),
    tube(
      point(x + end * 0.088, y, z),
      point(x + end * 0.105, y, z),
      0.122,
      0x8e9585,
    ),
    tube(
      point(x + end * 0.106, y, z),
      point(x + end * 0.114, y, z),
      0.103,
      0xd7ded3,
    ),
    tube(point(x, y, z + 0.14), point(x, y, z + 0.23), 0.048, T3.black),
    ...carryHandle(x, y, z),
  ];
}
function carryHandle(x: number, y: number, z: number) {
  const p = (a: number) =>
    point(x, y + 0.077 * Math.cos(a), z + 0.23 + 0.1 * Math.sin(a));
  return Array.from({ length: 8 }, (_, i) =>
    tube(p((i * Math.PI) / 8), p(((i + 1) * Math.PI) / 8), 0.014, T3.black),
  );
}

export function t3LightPosition(end: number, side: number) {
  const p = t3LampPosition(end, side);
  return point(p.x + end * 0.114, p.y, p.z);
}
