import { surface, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW3, pw3Part } from './pw3-spec';

export function pw3Porthole() {
  const circle = Array.from({ length: 32 }, (_, i) =>
    point(
      0,
      Math.cos((i * Math.PI) / 16) * 0.22,
      Math.sin((i * Math.PI) / 16) * 0.22,
    ),
  );
  return pw3Part(
    'end-porthole',
    [
      surface(
        [...circle].reverse().map((p) => point(0.005, p.y, p.z)),
        0x728c92,
      ),
      ...circle.map((p, i) =>
        tube(p, circle[(i + 1) % circle.length], 0.021, 0x66694e),
      ),
      reflection(),
    ],
    point(-PW3.end - 0.1, -0.8, 3.64),
  );
}
function reflection() {
  return surface(
    [
      point(-0.002, -0.13, 0.03),
      point(-0.002, -0.13, 0.13),
      point(-0.002, -0.07, 0.17),
      point(-0.002, -0.04, 0.07),
    ],
    0xb9cbd0,
  );
}
