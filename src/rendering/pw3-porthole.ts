import { surface, tube } from './platform-primitives';
import { point } from './modular/assembly';
import { PW3, pw3Part } from './pw3-spec';
import { glazed, WAGON_GLASS } from './wagon-glass';

const CENTER = { y: -0.8, z: 3.64 },
  RADIUS = 0.22;
export const PW3_PORTHOLE_OPENING = {
  from: CENTER.y - RADIUS,
  to: CENTER.y + RADIUS,
  bottom: CENTER.z - RADIUS,
  top: CENTER.z + RADIUS,
};

export function portholeCorners(x: number) {
  return [0, 1, 2, 3].map((q) => {
    const arc = Array.from({ length: 9 }, (_, i) => {
      const a = ((q + i / 8) * Math.PI) / 2;
      return point(
        x,
        CENTER.y + Math.cos(a) * RADIUS,
        CENTER.z + Math.sin(a) * RADIUS,
      );
    });
    const corner = point(
      x,
      CENTER.y + (q === 0 || q === 3 ? RADIUS : -RADIUS),
      CENTER.z + (q < 2 ? RADIUS : -RADIUS),
    );
    return surface([corner, ...arc].reverse(), PW3.paint, 'coachPaint');
  });
}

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
      glazed(
        surface(
          [...circle].reverse().map((p) => point(0.005, p.y, p.z)),
          WAGON_GLASS,
        ),
      ),
      ...circle.map((p, i) =>
        tube(p, circle[(i + 1) % circle.length], 0.021, 0x66694e),
      ),
      reflection(),
    ],
    point(-PW3.end - 0.1, CENTER.y, CENTER.z),
  );
}
function reflection() {
  const strip = surface(
    [
      point(-0.002, -0.13, 0.03),
      point(-0.002, -0.13, 0.13),
      point(-0.002, -0.07, 0.17),
      point(-0.002, -0.04, 0.07),
    ],
    0xb9cbd0,
  );
  return { ...strip, alpha: 0.35 };
}
